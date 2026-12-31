import { expect, it } from 'vitest';
import {
  applyFloorStoryTimesToArchive, applyStarMemDreamOutput, applyStarMemScribeOutput, buildStarMemInjectionPrompts,
  buildStarMemScribeMessages, clearStarMemWindowForRerun, collectStarMemVectorDocs, createDefaultStarMemConfig,
  createEmptyStarMemArchive, forkStarMemArchiveForBranch, inspectStarMemDreamCandidates, normalizeStarMemArchive,
  planStarMemScribeSlices, resetUnlockedStarMemForFullRebuild, runDeterministicStarMemHygiene, takeStarMemSnapshot, type StarMemArchive,
} from './starmem';
import { continueStory, inspectMemory } from './starMemCare';
import { memoryGraph, relinkRerunSources, restoreDreamSources } from './starMemGraph';
import { milestoneReminder, milestoneTrails, promiseTrails } from './starMemSchedule';

const empty = () => createEmptyStarMemArchive('demo', '阿清');
const record = (a: StarMemArchive, floor: number, ...lines: string[]) =>
  applyStarMemScribeOutput(a, lines.join('\n'), { floor, userName: '秋禾' });
function prompt(a: StarMemArchive, latestUserInput = '接下来呢？') {
  const p = buildStarMemInjectionPrompts(a, {
    config: createDefaultStarMemConfig(), userName: '秋禾', mainCharName: '阿清', latestUserInput,
  });
  return [p.staticPrompt, p.statePrompt, p.recallPrompt].join('\n');
}
const event = (floor: number, summary: string, time = '') => ({
  id: 'ev' + floor, floor, time, summary, location: '', present: ['阿清','温岚'], cause: '启程', effect: '到达',
});

it('记录员能按原编号改期或撤销，补记和重复回包不恢复旧安排', () => {
  const a = empty();
  record(a, 2, '【舞台】', '日期：2026-01-01', '约定：交信 | 2026-01-03', '- 交货 | 2026-01-03');
  const [letter, cargo] = a.stage.milestones;
  const scribe = buildStarMemScribeMessages({
    floor: 4, userName: '秋禾', charName: '阿清', archive: a, slice: planStarMemScribeSlices([])[0]!,
  }).map(m => m.content).join('\n');
  expect(scribe).toContain('@' + letter!.id + ' | 交信');
  const edit = ['【舞台】', '约定：@' + letter!.id + ' | 撤销', '- @' + cargo!.id + ' | 2026-01-05', '- 校钟 | 2026-01-08'];
  record(a, 4, ...edit);
  record(a, 4, ...edit);
  record(a, 2, '【舞台】', '约定：交信 | 2026-01-03', '- @' + cargo!.id + ' | 2026-01-03');
  expect(normalizeStarMemArchive(a).stage.milestones).toMatchObject([
    {id: cargo!.id, date: '2026-01-05', updatedFloor: 4, dayIndex: 5}, {event: '校钟'},
  ]);
  expect(prompt(a)).not.toContain('交信');
});

it('旧知情中的明晚按记账日理解，已过短期窗口的约定仍带回结局', () => {
  const a = empty();
  record(a, 4, '【舞台】', '日期：2026-01-01', '约定：市立剧院首演 | 2026-01-02', '- 码头接船 | 2026-01-02',
    '【伏笔】', '市立剧院首演 | 进行中 | 等开幕 | 约定 | 短期');
  const [show, boat] = a.stage.milestones;
  record(a, 8, '【舞台】', '约定：@' + show!.id + ' | 已完成', '- @' + boat!.id + ' | 已完成',
    '【伏笔】', '市立剧院首演 | 已完成 | 已谢幕 | 约定 | 短期');
  record(a, 24, '【舞台】', '日期：2026-01-04', '在场：阿清');
  a.lastRecordedFloor = 24;
  a.timeline = [{...event(4, '收到两张票', '2026年1月1日 20:30'), effect: '确认明晚行程'}];
  a.knowing = [{id:'k', floor:4, holder:'阿清', certainty:'确知', source:'电话', fact:'明晚带秋禾去剧院看戏'}];
  const config = {...createDefaultStarMemConfig(), floorInterval:5, algoRecallEnabled:false};
  const run = () => buildStarMemInjectionPrompts(a, {
    config, userName:'秋禾', mainCharName:'阿清', latestUserInput:'我把杯子放好。', latestChatFloor:29,
  });
  const before = structuredClone(a);
  const p = run();
  expect(p.statePrompt).toMatch(/2026-01-01[^\n]*明晚带秋禾去剧院/);
  expect(p.statePrompt).toMatch(/2026-01-01[^\n]*确认明晚行程/);
  expect(p.statePrompt).not.toContain('市立剧院首演');
  expect(p.recallPrompt).toContain('「市立剧院首演」#8 已完成');
  expect(p.recallPrompt).not.toMatch(/码头接船|2026-01-02/);
  expect(a).toEqual(before);

  config.moduleSend.milestones = false;
  expect(run().recallPrompt).not.toContain('市立剧院首演');
  config.moduleSend.milestones = true;
  a.knowing[0]!.fact = '明晚先去码头再去剧院';
  expect(run().recallPrompt).not.toMatch(/市立剧院首演|码头接船/);
  a.knowing[0]!.fact = '明晚带秋禾去剧院看戏';
  a.knowing[0]!.floor = 2;
  expect(run().statePrompt).toMatch(/#2[^\n]*明晚带秋禾去剧院/);
  expect(run().recallPrompt).not.toContain('市立剧院首演');
  a.knowing[0]!.floor = 4;
  record(a, 26, '【舞台】', '约定：市立剧院首演 | 2026-01-12');
  expect(run().statePrompt).toContain('2026-01-12');
  expect(run().recallPrompt).not.toContain('市立剧院首演');
});

it('同楼跨日时知情只标出处，各事件仍按自己的日期解释相对时间', () => {
  const a = empty();
  record(a, 8, '【舞台】', '日期：2026-01-04', '在场：阿清');
  a.timeline = [
    {...event(4, '过桥', '2026-01-01 23:00'), effect:'明天还伞'},
    {...event(4, '抵达', '2026-01-02 01:00'), id:'late', effect:'明早回信'},
  ];
  a.knowing = [{id:'k', floor:4, holder:'阿清', certainty:'确知', source:'电话', fact:'明晚有人来访'}];
  const text = prompt(a);
  expect(text).toMatch(/#4 楼当时[^\n]*明晚有人来访/);
  expect(text).toMatch(/2026-01-01[^\n]*明天还伞/);
  expect(text).toMatch(/2026-01-02[^\n]*明早回信/);
});

it('同楼撤销再改办另一件事，重发旧指令不能改到新事项', () => {
  const a = empty();
  record(a, 7, '【舞台】', '约定：交信 | 2026-01-04');
  const old = a.stage.milestones[0]!.id;
  record(a, 7, '【舞台】', '约定：@' + old + ' | 撤销', '- 交货 | 2026-01-08');
  record(a, 7, '【舞台】', '约定：@' + old + ' | 撤销');
  expect(a.stage.milestones).toMatchObject([{event:'交货',date:'2026-01-08'}]);
});

it('同名同日的新约定可以在关闭旧编号后独立建立，重发不复制', () => {
  const a=empty();
  record(a,2,'【舞台】','约定：交接 | 2026-03-04');
  const old=a.stage.milestones[0]!.id;
  for(let i=0;i<2;i++) record(a,4,'【舞台】','约定：@'+old+' | 已取消','- 交接 | 2026-03-04');
  expect(a.stage.milestones).toHaveLength(1);
  expect(a.stage.milestones[0]?.id).not.toBe(old);
  expect(a.stage.milestoneHistory).toHaveLength(1);
  expect(prompt(a,'交接呢')).not.toContain('已取消');
});

it('重修早期改期后，再回退或删掉后一次改期，都不会还原作废的中间版本',()=>{
  const a=empty();
  record(a,2,'【舞台】','约定：取货 | 2026-01-02');
  const id=a.stage.milestones[0]!.id;
  record(a,4,'【舞台】','约定：@'+id+' | 2026-01-04');
  record(a,8,'【舞台】','地点：旧港');
  const b=normalizeStarMemArchive(a);
  clearStarMemWindowForRerun(b,4,4,new Set(['stage']));
  expect(b.stage.milestones[0]?.date).toBe('2026-01-02');
  expect(b.stage.updatedFloor).toBe(8);
  record(a,8,'【舞台】','约定：@'+id+' | 2026-01-08');
  a.lastRecordedFloor=8;
  clearStarMemWindowForRerun(a,4,4,new Set(['stage']));
  expect(a.stage.milestones[0]?.date).toBe('2026-01-08');
  expect(a.stage.milestoneHistory?.map(c=>c.before.date)).toEqual(['2026-01-02']);
  expect(forkStarMemArchiveForBranch(a,'child',6).stage.milestones[0]?.date).toBe('2026-01-02');
  const corrected=normalizeStarMemArchive(a);
  applyStarMemScribeOutput(corrected,'【舞台】\n约定：@'+id+' | 2026-01-05',
    {floor:4,userName:'秋禾',repairSchedules:true});
  expect(corrected.stage.milestones[0]?.date).toBe('2026-01-08');
  expect(forkStarMemArchiveForBranch(corrected,'fixed',6).stage.milestones[0]?.date).toBe('2026-01-05');
  expect(forkStarMemArchiveForBranch(corrected,'original',3).stage.milestones[0]?.date).toBe('2026-01-02');
  clearStarMemWindowForRerun(a,2,3,new Set(['stage']));
  expect(forkStarMemArchiveForBranch(a,'new',6).stage.milestones).toHaveLength(0);
  expect(a.stage.milestones[0]?.date).toBe('2026-01-08');
});

it('相似事项分开处理，已撤销、旧日期和旧档孤立日程不会成为当日命令', () => {
  const a = empty();
  a.stage.date = '2026-01-05';
  a.stage.updatedFloor = 9;
  a.stage.milestones = [
    {id:'ms_1_0',event:'乘船离港',date:a.stage.date},
    {id:'ms_2_0',event:'卸货',date:'2026-01-04'},
    {id:'ms_2_1',event:'运货去码头',date:a.stage.date},
    {id:'ms_5_0',event:'放风筝',date:'未定'},
    {id:'manual',event:'保留船票',date:'2026-01-01',locked:true},
  ];
  record(a, 9, '【伏笔】', '从东岸出发 | 已取消 | 另议 | 约定 | 短期', '运货去码头 | 已完成 | 到港 | 约定 | 短期');
  a.threads[0]!.startedFloor = 1;
  expect(a.stage.milestones.map(m => milestoneReminder(m,a))).toEqual(['review','past','closed','review','active']);
  expect(inspectMemory(a).filter(i => i.title === '日程待核对')).toHaveLength(2);
  expect(prompt(a)).toContain('保留船票');
  expect(prompt(a)).not.toContain('乘船离港');
  const next = continueStory(a,empty());
  expect(next.stage.milestones.map(m=>m.event)).toEqual(['保留船票']);
  expect(a.stage.milestones).toHaveLength(5);
  record(a, 10, '【舞台】', '约定：@manual | 撤销', '- @ms_2_1 | 2026-01-08',
    '【伏笔】', '运货去码头复核 | 进行中 | 等通知 | 约定 | 短期');
  expect(a.stage.milestones.at(-1)?.locked).toBe(true);
  expect(milestoneReminder(a.stage.milestones[2]!,a)).toBe('active');
  expect(a.threads).toHaveLength(3);
});

it('旧名称串起改期、替代和暂缓。原日期不回到提醒，重复记账不增添版本', () => {
  const a = empty();
  record(a, 2, '【舞台】','日期：2026-01-01','约定：东岸取货 | 2026-01-03');
  const id = a.stage.milestones[0]!.id;
  const book = (floor:number, change:string) => record(a, floor, '【舞台】','约定：@' + id + ' | ' + change);
  book(4, '2026-01-06');
  book(4, '2026-01-06');
  book(4, '2026-01-03');
  expect(a.stage.milestones[0]?.date).toBe('2026-01-06');
  book(8, '2026-01-09 | 西岸收货');
  a.lastRecordedFloor = 8;
  const b = normalizeStarMemArchive(JSON.parse(JSON.stringify(a)));
  expect(milestoneTrails(b.stage)[0]?.changes.map(c=>[c.floor,c.before.event,c.before.date])).toEqual([
    [4,'东岸取货','2026-01-03'],[8,'东岸取货','2026-01-06'],
  ]);
  const text = prompt(b,'东岸取货怎么安排？');
  expect(text).toContain('现为「西岸收货」2026-01-09');
  expect(text).toContain('#8');
  expect(text).not.toMatch(/2026-01-03|2026-01-06/);
  expect(prompt(b)).not.toMatch(/东岸取货|约定变更/);
  expect(collectStarMemVectorDocs(b).map(d=>d.text).join('')).not.toContain('东岸取货');
  book(11,'暂缓 | 等新船靠港');
  book(11,'暂缓 | 等新船靠港');
  a.lastRecordedFloor = 11;
  expect(a.stage.milestones).toHaveLength(0);
  expect(prompt(a,'东岸取货呢？')).toContain('#11 暂缓，当时记录的条件为等新船靠港');
  expect(prompt(a,'东岸取货呢？')).not.toContain('重要约定与日程');
  expect(prompt(a)).not.toContain('等新船靠港');
  expect(a.stage.milestoneHistory).toHaveLength(3);
  expect(continueStory(a,empty()).stage.milestoneHistory).toEqual([]);
  const branch = forkStarMemArchiveForBranch(a, 'child', 6);
  expect(branch.stage.milestones).toMatchObject([{id,event:'东岸取货',date:'2026-01-06'}]);
  expect(branch.stage.milestoneHistory).toHaveLength(1);
  expect(prompt(branch,'东岸取货')).not.toMatch(/西岸收货|等新船靠港/);
  clearStarMemWindowForRerun(a,11,11,new Set(['stage']));
  expect(a.stage.milestones[0]?.event).toBe('西岸收货');
  expect(a.stage.milestoneHistory).toHaveLength(2);
  resetUnlockedStarMemForFullRebuild(a);
  expect(milestoneTrails(a.stage)).toHaveLength(0);
});

it('同名、未知编号、手锁、严格视角和关闭的模块不产生越权的约定追溯', () => {
  const a = empty();
  a.stage.milestones = [{id:'x',event:'领票',date:'2026-03-02'}, {id:'y',event:'领票',date:'2026-03-03',locked:true}];
  record(a,3,'【舞台】','约定：领票 | 撤销','- @missing | 已取消','- @y | 已完成');
  expect(a.stage.milestones).toHaveLength(2);
  expect(milestoneTrails(a.stage)).toHaveLength(0);
  record(a,4,'【舞台】','约定：@x | 已替代 | 等车站回函');
  expect(prompt(a,'领票的安排？')).not.toContain('等车站回函');
  expect(prompt(a,'#4 领票的安排？')).toContain('等车站回函');
  for (const option of ['strictPov','summaryOnlyMode','milestones','recall','topK','classic']) {
    const config = createDefaultStarMemConfig();
    if (option === 'milestones' || option === 'recall') config.moduleSend[option] = false;
    if (option === 'strictPov' || option === 'summaryOnlyMode') config[option] = true;
    if (option === 'topK') config.vectorRecallTopK = 0;
    if (option === 'classic') config.recordEngine = 'classic-summary';
    const result = buildStarMemInjectionPrompts(a,{config, userName:'秋禾', mainCharName:'阿清', latestUserInput:'#4 领票的安排？'});
    expect(result.dynamicPrompt).not.toContain('等车站回函');
  }
});

it('约定伏笔按编号更新，重名时不能错改另一条，更早的补记不能覆盖新条件', () => {
  const a = empty();
  record(a,2,'【伏笔】','交货 | 进行中 | 明天 | 约定 | 阶段');
  const id = a.threads[0]!.id;
  a.threads.push({...a.threads[0]!,id:'other',progress:'下月'});
  record(a,6,'【伏笔】','@'+id+' | 进行中 | 改等回信 | 约定 | 阶段','@wrong | 已取消 | 无');
  record(a,3,'【伏笔】','@'+id+' | 已完成 | 已交付');
  record(a,7,'【伏笔】','交货 | 已完成 | 已交付');
  expect(a.threads.map(t=>t.progress)).toEqual(['改等回信','下月']);
  expect(a.threads[0]?.status).toBe('active');
});

it('旧档只从同一承诺的快照查进展，原条件不上屏，重修之前的版本不参与', () => {
  const a = empty();
  record(a,3,'【舞台】','地点：山下','【伏笔】','交还借书 | 进行中 | 本人登门送交 | 约定 | 短期');
  a.lastRecordedFloor=3;
  takeStarMemSnapshot(a,6,'记录前','record');
  record(a,6,'【舞台】','地点：门口','【伏笔】','交还借书 | 已完成 | 已通过图书馆转交 | 约定 | 短期');
  a.lastRecordedFloor=6;
  const b=normalizeStarMemArchive(a);
  const before=JSON.stringify(b);
  expect(promiseTrails(b)[0]?.previous.map(t=>t.updatedFloor)).toEqual([3]);
  const p=prompt(b,'还要登门送交吗？');
  expect(p).toContain('#3 的记录已更新。#6 已完成');
  expect(p).toContain('已通过图书馆转交');
  expect(p).not.toContain('本人登门送交');
  expect(prompt(b,'下山吗？')).not.toContain('约定变更');
  expect(JSON.stringify(b)).toBe(before);
  b.threads[0]!.id='unrelated';
  expect(promiseTrails(b)).toEqual([]);
  takeStarMemSnapshot(a,6,'重修前','repair');
  expect(promiseTrails(a)).toEqual([]);
});

it('已办约定随记录员上下文发送，沿用和重复进展都不续期或重开', () => {
  const a = empty();
  record(a, 4, '【舞台】', '约定：剧院首演 | 2026-02-02', '【伏笔】', '剧院首演 | 进行中 | 有票 | 约定 | 短期');
  record(a, 8, '【舞台】', '约定：@' + a.stage.milestones[0]!.id + ' | 已完成', '【伏笔】', '剧院首演 | 已完成 | 谢幕 | 约定 | 短期');
  const scribe = buildStarMemScribeMessages({
    floor:32, userName:'秋禾', charName:'阿清', archive:a, slice:planStarMemScribeSlices([])[0]!,
  })[1]!.content;
  expect(scribe).toContain('剧院首演');
  expect(scribe).toContain('#8 已完成');
  record(a, 32, '【伏笔】', '明晚去剧院 | 进行中 | 带两张票 | 约定 | 短期');
  const before = structuredClone(a.threads);
  const id = a.threads[1]!.id;
  record(a, 36, '【伏笔】', '@'+id+' | 进行中 | 带两张票 | 明晚去剧院 | 短期', '剧院首演 | 沿用 | 无');
  record(a, 40, '【伏笔】', '@'+id+' | 进行中 | 沿用 | 明晚去剧院 | 短期', '剧院首演 | 进行中 | 沿用 | 约定 | 短期');
  expect(a.threads).toEqual(before);
  record(a, 44, '【伏笔】', '@'+id+' | 已取消 | 玩家纠正为旧事 | 约定 | 短期');
  expect(a.threads[1]).toMatchObject({status:'cancelled', updatedFloor:44});
});

it('已过原定日期的同名约定不再从活跃伏笔、旧向量或睡眠整理滚到明晚', () => {
  const a = empty();
  record(a, 32, '【舞台】', '日期：2026-02-01', '约定：明晚去剧院 | 2026-02-02',
    '【伏笔】','明晚去剧院 | 进行中 | 带两张票 | 约定 | 短期','等待回信 | 进行中 | 邮件 | 伏笔 | 长期',
    '【角色·秋禾】','放不下：明晚去剧院；等回信');
  a.timeline.push(event(32,'收票','2026-02-01'));
  a.lastRecordedFloor = 32;
  expect(prompt(a)).toContain('明晚去剧院');
  takeStarMemSnapshot(a,36,'记录前','record');
  a.stage.date = '2026-02-03';
  a.lastRecordedFloor = a.stage.updatedFloor = 36;
  a.timeline.push(event(36,'回家','2026-02-02'));
  const t = a.threads[0]!;
  t.updatedFloor = 36;
  t.progress = '沿用|明晚去剧院|短期';
  const before = structuredClone(a);
  const result = buildStarMemInjectionPrompts(a,{config:createDefaultStarMemConfig(), userName:'秋禾', mainCharName:'阿清',
    latestUserInput:'现在做什么？', semanticDocs:collectStarMemVectorDocs(a), semanticScores:new Map([['th:'+t.id,1]])});
  expect(result.dynamicPrompt).not.toContain('明晚去剧院');
  expect(result.statePrompt).toContain('等待回信');
  const scribe = buildStarMemScribeMessages({floor:40, userName:'秋禾',charName:'阿清',archive:a,
    slice:planStarMemScribeSlices([])[0]!})[1]!.content;
  expect(scribe).not.toMatch(/<当前活跃伏笔>[^<]*明晚去剧院|关注：明晚去剧院/);
  expect(scribe).toContain('原定日期已过');
  const dream = inspectStarMemDreamCandidates(a);
  expect(dream.characterTargets.some(c=>c.unresolvedMind.includes('明晚去剧院'))).toBe(false);
  expect(a).toEqual(before);
  a.stage.milestones[0]!.date = '2026-02-05';
  expect(prompt(a)).toContain('明晚去剧院');
  a.stage.milestones[0]!.date = '2026-02-02';
  t.locked = true;
  expect(prompt(a)).toContain('明晚去剧院');
});

it('挂念沿用和解除分开处理，较早楼层和手动锁不受影响', () => {
  const a = empty();
  record(a, 3, '【角色·秋禾】', '放不下：明天取货');
  const c = a.characters['秋禾']!;
  record(a, 5, '【角色·秋禾】', '放不下：沿用');
  record(a, 2, '【角色·秋禾】', '放不下：无');
  expect(c.unresolvedMind).toBe('明天取货');
  record(a, 6, '【角色·秋禾】', '放不下：无');
  expect(c.unresolvedMind).toBe('');
  c.lockedFields = ['unresolvedMind'];
  c.unresolvedMind = '保管票据';
  record(a, 7, '【角色·秋禾】', '放不下：无');
  expect(c.unresolvedMind).toBe('保管票据');
});

it('跨日后旧场景、沿用的相对期限退出当前状态，历史和锁定项不变', () => {
  const a = empty();
  record(a, 2, '【舞台】', '日期：2026-02-01', '地点：旧码头', '在场：阿清、秋禾',
    '【角色·秋禾】', '此刻：正在收帆', '放不下：明日查货');
  a.timeline.push(event(2,'抵达','2026年2月1日 11:00'));
  a.lastRecordedFloor = 2;
  expect(prompt(a)).toContain('明日查货');
  takeStarMemSnapshot(a, 4, '记录前', 'record');
  a.stage.date = '2026-02-02';
  expect(prompt(a)).not.toMatch(/旧码头|正在收帆|明日查货/);
  a.stage.lockedFields = ['location'];
  expect(prompt(a)).toContain('旧码头');
  a.lastRecordedFloor = a.stage.updatedFloor = 4;
  a.timeline.push(event(4,'复核','2026年2月1日 23:00 ~ 2026年2月2日 01:00'));
  expect(prompt(a)).not.toContain('明日查货');
  expect(prompt(a)).not.toContain('剧情已跨日');
  expect(a.characters['秋禾']!.unresolvedMind).toBe('明日查货');
});

it('同楼跨日按中途时标分配日期，再校时保持一致', () => {
  const a = empty();
  a.timeline = [event(6,'开会','2026年2月6日 周五 13:25'),{...event(6,'归航','18:00'),id:'later'}];
  const timed = [{floor:6, storyTime:{namespace:'SJC',
    start:{date:'2026年2月1日',weekday:'周日',time:'10:00'},
    mids:[{date:'2026年2月2日',weekday:'周一',time:'13:25'}],
    end:{date:'2026年2月6日',weekday:'周五',time:'18:00'}}}];
  applyFloorStoryTimesToArchive(a,timed);
  const times = a.timeline.map(e => e.time);
  expect(times).toEqual(['2026年2月2日 周一 13:25','2026年2月6日 周五 18:00']);
  applyFloorStoryTimesToArchive(a,timed);
  expect(a.timeline.map(e => e.time)).toEqual(times);
});

it('同楼两次转折各有证据，重试不重复，缺少可信度或主观推测不能升级为当前关系', () => {
  const a = empty();
  a.timeline.push(event(2,'先拒绝合作，又递出一把钥匙'));
  const lines = ['【角色·阿清】','身份：船长','关系变化：',
    '- 温岚 | 观察 -> 公开拒绝 | 有旁人 | #2 谢绝邀请 | 客观事实',
    '- 温岚 | 公开拒绝 -> 私下相助 | 留后路 | #2 递出钥匙 | 客观事实'];
  record(a,2,...lines);
  record(a,2,...lines);
  record(a,3,'【角色·阿清】','关系变化：温岚 | 私下相助 -> 决裂 | 写信 | #3 言辞激烈');
  record(a,4,'【角色·阿清】','关系变化：温岚 | 私下相助 -> 怀疑 | 传闻 | #4 听到风声 | 推测');
  const c = a.characters['阿清']!;
  expect(c.relationshipHistory?.map(r=>[r.to,r.certainty])).toEqual([
    ['温岚','客观事实'],['温岚','客观事实'],['温岚','推测'],['温岚','推测'],
  ]);
  expect(c.relations['温岚']).toBe('私下相助');
  expect(collectStarMemVectorDocs(a).find(d=>d.kind==='rel-change' && d.floor===3)?.text).toContain('阿清的推测');
});

it('抽稀后的分支只继承分叉点前的关系，手改的关系不回推', () => {
  const a = empty();
  const changes = new Map([[2,'交好'],[9,'中断联络'],[16,'和解']]);
  for (let floor=1; floor<=36; floor++) {
    takeStarMemSnapshot(a,floor,'记录前','record');
    a.timeline.push(event(floor,'交接第'+floor+'项'));
    if (changes.has(floor)) record(a,floor,'【角色·阿清】','身份：船长','关系变化：',
      '- 温岚 | 早先 -> '+changes.get(floor)+' | 交接 | #'+floor+' 签收 | 客观事实');
    a.lastRecordedFloor = a.stage.updatedFloor = floor;
  }
  for (let cut=2;cut<36;cut++) {
    const b = forkStarMemArchiveForBranch(a,'child'+cut,cut);
    expect(b.characters['阿清']!.relations['温岚']).toBe(changes.get(cut>=16 ? 16 : cut>=9 ? 9 : 2));
  }
  expect(a.characters['阿清']!.relations['温岚']).toBe('和解');
  a.snapshots = [];
  a.characters['阿清']!.relations['温岚'] = '自定义';
  expect(forkStarMemArchiveForBranch(a,'manual',6).characters['阿清']!.relations['温岚']).toBe('自定义');
});

it('睡眠合卷和去重都保留关系来源，旧档可只补回同一来源一次', () => {
  const a = empty();
  a.timeline = Array.from({length:12},(_,i)=>event(i+1,'交接第'+(i+1)+'件'));
  record(a,2,'【角色·阿清】','身份：船长','关系变化：','- 温岚 | 陌生 -> 合作 | 签字 | #2 交接 | 客观事实');
  const c = a.characters['阿清']!;
  c.memories = [{id:'first',floor:2,detail:'昨天收到货单',summary:'交接'}, {id:'copy',floor:3,detail:'昨天收到货单',summary:'交接'}];
  const r = c.relationshipHistory![0]!;
  r.relatedMemoryId = 'first';
  a.lastRecordedFloor = a.stage.updatedFloor = 12;
  takeStarMemSnapshot(a,12,'整理前','dream');
  runDeterministicStarMemHygiene(a);
  const plan = inspectStarMemDreamCandidates(a);
  expect(plan.foldableTimelineIds.has('ev2')).toBe(false);
  expect(plan.foldableTimelineIds.has('ev1')).toBe(true);
  expect(memoryGraph(a).broken).toHaveLength(0);
  a.timeline = a.timeline.filter(e=>e.floor!==2);
  c.memories = c.memories.filter(m=>m.id!=='first');
  r.id = 'merged';
  expect(memoryGraph(a).broken).toHaveLength(2);
  const copy = normalizeStarMemArchive(a);
  expect(restoreDreamSources(copy)).toEqual({events:1,memories:1});
  expect(restoreDreamSources(copy)).toEqual({events:0,memories:0});
  expect(copy.lastRecordedFloor).toBe(12);
  expect(memoryGraph(copy).broken).toHaveLength(0);
  r.to = '另一人';
  expect(restoreDreamSources(a)).toEqual({events:0,memories:0});
});

function beforeSecondDream() {
  const a = empty();
  a.timeline = [event(2,'交接手稿')];
  record(a,2,'【角色·阿清】','身份：船长','关系变化：','- 温岚 | 陌生 -> 合作 | 签字 | #2 交接 | 客观事实');
  const c = a.characters['阿清']!;
  c.memories = [{id:'first',floor:2,summary:'交接',detail:'递出手稿'}];
  c.relationshipHistory![0]!.relatedMemoryId = 'first';
  a.lastRecordedFloor = 40;
  takeStarMemSnapshot(a,40,'第一次整理前','dream');
  a.timeline = [];
  c.memories = [];
  a.lastRecordedFloor = 80;
  return a;
}

it('第二次整理只剩关系引用，回查仍有原文的快照并且只补一次', () => {
  const a = beforeSecondDream();
  takeStarMemSnapshot(a,80,'第二次整理前','dream');
  const b = normalizeStarMemArchive(JSON.parse(JSON.stringify(a)));
  expect(memoryGraph(b).broken).toHaveLength(2);
  expect(restoreDreamSources(b)).toEqual({events:1,memories:1});
  expect(memoryGraph(b).broken).toHaveLength(0);
  expect(restoreDreamSources(b)).toEqual({events:0,memories:0});
  expect(b.lastRecordedFloor).toBe(80);
  expect(b.snapshots[1]!.state.timeline).toHaveLength(0);
});

it('事件和亲历各自选有原文的最近快照，保留较新的同编号修订', () => {
  const a = beforeSecondDream();
  a.timeline = [event(2,'修订过的交接记录')];
  takeStarMemSnapshot(a,80,'第二次整理前','dream');
  a.timeline = [];
  expect(restoreDreamSources(a)).toEqual({events:1,memories:1});
  expect(a.timeline[0]?.summary).toBe('修订过的交接记录');
  expect(a.characters['阿清']!.memories[0]?.detail).toBe('递出手稿');
});

it('两次整理之间重修过的来源不补，最近的原文已失效时也不能绕回旧版', () => {
  const a = beforeSecondDream();
  a.timeline = [event(2,'交接手稿')];
  takeStarMemSnapshot(a,60,'重修前','repair');
  a.timeline = [];
  a.characters['阿清']!.memories = [{id:'first',floor:2,summary:'签字',detail:'只签收据'}];
  takeStarMemSnapshot(a,80,'第二次整理前','dream');
  a.snapshots[2]!.supersededSources = ['mem:阿清:first'];
  a.characters['阿清']!.memories = [];
  expect(restoreDreamSources(a)).toEqual({events:0,memories:0});
  expect(memoryGraph(a).broken).toHaveLength(2);
});

it('回查较早的快照仍核对关系两端和来源编号，并保留同楼新写入的内容', () => {
  const a = beforeSecondDream();
  takeStarMemSnapshot(a,80,'第二次整理前','dream');
  a.snapshots[0]!.state.characters['阿清']!.relationshipHistory![0]!.to = '同名旁人';
  expect(restoreDreamSources(a)).toEqual({events:0,memories:0});
  a.snapshots[0]!.state.characters['阿清']!.relationshipHistory![0]!.to = '温岚';
  a.timeline = [{...event(2,'交接取消'),id:'new'}];
  a.characters['阿清']!.memories = [{id:'new',floor:2,summary:'取消',detail:'没有交接'}];
  expect(restoreDreamSources(a)).toEqual({events:0,memories:0});
});

it('部分重修的旧纪要保留原文，但重新打开后不再进入常驻、召回和向量', () => {
  const a = empty();
  a.chapters = [{id:'ch',fromFloor:1,toFloor:6,title:'交接',timeSpan:'六天',summary:'归还了船票'}];
  a.lastRecordedFloor = a.frozenThroughFloor = 6;
  clearStarMemWindowForRerun(a,6,6,new Set(['timeline']));
  a.timeline.push(event(6,'烧掉船票'));
  const b = normalizeStarMemArchive(JSON.parse(JSON.stringify(a)));
  expect(b.chapters[0]).toMatchObject({summary:'归还了船票',needsReview:true,toFloor:5});
  expect(inspectMemory(b)[0]?.title).toBe('章节纪要待核对');
  expect(prompt(b,'第6楼船票怎么处理了？')).not.toContain('归还了船票');
  expect(prompt(b,'第6楼船票怎么处理了？')).toContain('烧掉船票');
  expect(collectStarMemVectorDocs(b).some(d=>d.text.includes('归还了船票'))).toBe(false);
});

it('知情边界提示让视角跟着现场走，免去逐一交代场外人物', () => {
  const a = empty();
  a.stage.present = ['阿清'];
  a.knowing = [{id:'k',floor:1,holder:'阿清',certainty:'确知',fact:'潮位升高',source:'亲眼'}];
  const text = prompt(a);
  expect(text).toContain('镜头停在现场');
  expect(text).not.toContain('谁不知情');
});

it('跨年后的月日按当前剧情年解析，明确年份不顺延，休眠伏笔不等于已结案', () => {
  const a = empty();
  record(a,2,'【舞台】','日期：2026-12-31','约定：跨年返航 | 1月2日');
  record(a,4,'【舞台】','日期：2027-01-01','约定：核验凭证 | 1月4日','- 旧票 | 2026-01-01');
  expect(a.stage.milestones.map(m=>m.date)).toEqual(['2027-01-02','2027-01-04','2026-01-01']);
  a.threads.push({id:'t',title:'核验凭证',status:'dormant',progress:'未推进',startedFloor:4,updatedFloor:5});
  expect(prompt(a)).toContain('核验凭证');
  expect(prompt(a)).not.toContain('旧票');
});

it('只更新舞台时也记住现场日期，跨日移除相对期限但保留独立条件', () => {
  const a = empty();
  record(a,3,'【舞台】','日期：2026-03-01','地点：旧站台','【角色·秋禾】','放不下：明日出发；等通知再装货',
    '【伏笔】','交还行李 | 进行中 | 明日取件 | 约定 | 短期');
  a.lastRecordedFloor = 3;
  applyFloorStoryTimesToArchive(a,[{floor:5,storyTime:{namespace:'SJC',end:{date:'2026年3月6日',time:'12:00',weekday:'周五'}}}]);
  const text = prompt(normalizeStarMemArchive(a));
  expect(text).not.toMatch(/旧站台|明日出发/);
  expect(text).toContain('等通知再装货');
  expect(text).toContain('[#3 当时的计划]');
});

it('只重修时间线或人物时，用同楼唯一内容重绑新旧关系，改写后绝不从整理快照复活旧文', () => {
  const a = empty();
  a.timeline = [event(2,'售出手稿')];
  record(a,2,'【角色·阿清】','身份：船长','关系变化：','- 温岚 | 陌生 -> 合作 | 签字 | #2 交接 | 客观事实');
  const c = a.characters['阿清']!;
  c.memories = [{id:'old',floor:2,summary:'交接',detail:'递出手稿'}];
  c.relationshipHistory![0]!.relatedMemoryId = 'old';
  a.lastRecordedFloor = 4;
  takeStarMemSnapshot(a,4,'整理前','dream');
  const b = normalizeStarMemArchive(a);
  b.timeline[0]!.id='next';
  const person = b.characters['阿清']!;
  person.memories[0]!.id='next-memory';
  person.relationshipHistory!.push({...person.relationshipHistory![0]!,id:'next-r',relatedMemoryId:'next-memory',relatedEventId:'next'});
  relinkRerunSources(a,b,2,2);
  expect(memoryGraph(b).broken).toHaveLength(0);
  expect(b.timeline[0]!.id).toBe('ev2');
  b.timeline = [{...event(2,'保留手稿'),id:'different'}];
  person.memories = [{id:'different-memory',floor:2,summary:'保留',detail:'手稿仍在'}];
  expect(restoreDreamSources(b)).toEqual({events:0,memories:0});
  expect(prompt(b)).not.toContain('售出手稿');
});

it('剧情查证失败和成功时都不经高分原文向量补发整段旁白，其他查询仍可召回',()=>{
  const a=empty();
  a.lastRecordedFloor=a.stage.updatedFloor=12;
  a.stage.present=['阿清'];
  const docs=[{kind:'raw' as const,owner:'阿清',docKey:'raw:2:0',floor:2,hash:1,
    presentAtTime:['阿清'],text:'旧码头交接时的整段旁白'}];
  const read=(latestUserInput:string,quote?:{floor:number;text:string})=>buildStarMemInjectionPrompts(a,{
    config:{...createDefaultStarMemConfig(),directQuote:true,vectorIndexRawText:true},
    semanticDocs:docs,currentRawDocs:docs,semanticScores:new Map([['raw:2:0',1]]),semanticComplete:true,
    mainCharName:'阿清',userName:'秋禾',latestUserInput,quote,latestChatFloor:17,
  }).recallPrompt;
  expect(read('去旧码头交接')).toContain('整段旁白');
  expect(read('旧码头交接时说了什么？')).not.toContain('整段旁白');
  const proof=read('旧码头交接时说了什么？',{floor:5,text:'“请靠岸”'});
  expect(proof).toContain('请靠岸');
  expect(proof).not.toContain('整段旁白');
});

it('重修后同楼同摘要变成另一位见证人，关系重新提取也不能绑错事件',()=>{
  const a=empty();
  a.timeline=[event(2,'交接手稿')];
  const b=normalizeStarMemArchive(a);
  clearStarMemWindowForRerun(b,2,2);
  record(b,2,'【时间线】','楼层：#2','在场：阿清、阿澄','事件：交接手稿',
    '【角色·阿清】','关系变化：','- 温岚 | 陌生 -> 合作 | 签字 | #2 交接手稿 | 客观事实');
  relinkRerunSources(a,b,2,2);
  expect(b.timeline[0]?.id).not.toBe('ev2');
  expect(b.characters['阿清']!.relationshipHistory![0]!.relatedEventId).toBeUndefined();
});

it('同摘要但见证人、地点、时间、因果或对白不同，均不能继承原事件编号', () => {
  const a = empty();
  a.timeline = [event(2,'交接手稿')];
  for (const field of [{present:['阿岚']},{time:'明日'},{location:'古城'},{cause:'改道'},{effect:'离开'},{publicLine:'“回来”'}]) {
    const b = normalizeStarMemArchive(a);
    b.timeline = [{...b.timeline[0]!,id:'new',...field}];
    relinkRerunSources(a,b,2,2);
    expect(b.timeline[0]?.id).toBe('new');
  }
});

it('梦境后来源已不在档，重修确认本楼无新增时仍禁止自动复活，只影响实际重修的维度', () => {
  const a = empty();
  a.timeline = [event(2,'交接手稿')];
  record(a,2,'【角色·阿清】','身份：船长','关系变化：','- 温岚 | 陌生 -> 合作 | 签字 | #2 交接 | 客观事实');
  const c = a.characters['阿清']!;
  c.memories = [{id:'old',floor:2,summary:'签字',detail:'递出手稿'}];
  c.relationshipHistory![0]!.relatedMemoryId = 'old';
  a.lastRecordedFloor = 4;
  takeStarMemSnapshot(a,4,'整理前','dream');
  a.timeline=[];
  c.memories=[];
  takeStarMemSnapshot(a,4,'重修前','repair');
  const b=normalizeStarMemArchive(a);
  relinkRerunSources(a,b,2,2,new Set(['timeline']));
  const copy = normalizeStarMemArchive(JSON.parse(JSON.stringify(b)));
  expect(restoreDreamSources(copy)).toEqual({events:0,memories:1});
  expect(copy.timeline).toHaveLength(0);
  expect(copy.snapshots[0]?.state.timeline).toHaveLength(1);
  expect(a.snapshots[0]?.supersededSources).toBeUndefined();
  const d=normalizeStarMemArchive(a);
  relinkRerunSources(a,d,2,2);
  expect(restoreDreamSources(d)).toEqual({events:0,memories:0});
});

it('整理生成期间新增的关系引用同样受保护，整理下一轮也不能合掉证据', () => {
  const a = empty();
  a.timeline = Array.from({length:14},(_,i)=>event(i+1,'交接包裹'+(i+1)));
  a.lastRecordedFloor = 14;
  const plan = inspectStarMemDreamCandidates(a);
  expect(plan.foldableTimelineIds.has('ev2')).toBe(true);
  for (let i=2; i<=7; i++) record(a,i,'【角色·阿清】','身份：船长','关系变化：',
    '- 温岚 | 此前 -> 协作阶段'+i+' | 协作 | #'+i+' 交接 | 客观事实');
  applyStarMemDreamOutput(a,'【章节纪要】\n区间：#1-#6\n标题：运输\n纪要：完成运输。',plan);
  expect(a.timeline.some(e=>e.id==='ev2')).toBe(true);
  expect(memoryGraph(a).broken).toHaveLength(0);
  expect(inspectStarMemDreamCandidates(a).characterTargets.find(c=>c.name==='阿清')?.candidateRelationships).toBeUndefined();
});
