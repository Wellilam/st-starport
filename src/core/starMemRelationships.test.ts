import { expect, it, vi } from 'vitest';
import {
  applyStarMemScribeOutput, buildStarMemInjectionPrompts as build, collectStarMemVectorDocs,
  createDefaultStarMemConfig, createEmptyStarMemArchive, normalizeStarMemArchive,
  parseKnowingHolders, reconcileStarMemWithChatFloor, type StarMemRelationshipChange,
} from './starmem';
import { editRelationshipHistory, personIndex, relationshipNames, relationshipSource } from './starMemRelationships';

const config = {...createDefaultStarMemConfig(), algoRecallEnabled:false, vectorRecallTopK:6};
const ask = {config, userName:'旅人', mainCharName:'林岚', latestUserInput:'林岚对叶青的看法为什么改变了？'};
function scene() {
  const a = createEmptyStarMemArchive('demo','林岚');
  a.stage.updatedFloor = a.lastRecordedFloor = 320;
  a.stage.present = ['林岚','叶青'];
  a.timeline = [2,77,209,310].map(floor => ({
    id:'e'+floor, floor, summary:'值班交接'+floor, present:['林岚','叶青'], time:'',location:'',cause:'',effect:'',
  }));
  for (const name of ['林岚','叶青','周平']) {
    const to = name === '林岚' ? '叶青' : '林岚';
    const history: StarMemRelationshipChange[] = a.timeline.map(({floor,id},i) => ({
      id:'rel_'+floor+'_a',from:name,to,floor,startFloor:floor,endFloor:floor,storyTime:'',
      beforeState:['陌生','试着合作','以为对方失约','解除误会'][i]!,
      afterState:['试着合作','以为对方失约','解除误会','共同值班'][i]!,
      reason:name+'记录缘由'+i,evidence:name+['递出钥匙','收起信封','看清邮戳','签下排班表'][i]!,
      relatedEventId:id, certainty:i===1 ? '误解':'客观事实',
    }));
    a.characters[name] = {name,aliases:[name==='林岚'?'小岚':'向导'],identity:'',currentMood:'',attitudeToUser:'',
      recentAnswered:[],unresolvedMind:'',updatedFloor:310,relations:{[to]:'共同值班'},memories:[],relationshipHistory:history};
  }
  return a;
}

it('沿单向证据回看数百楼，标出误解，同一条只注入一次，不改档案或缓存前缀',()=>{
  const a = scene();
  const before = structuredClone(a);
  const p = build(a,ask);
  const off = build(a,{...ask,config:{...config,relationshipRecall:false}});
  expect(p.recallPrompt).toContain('<关系回溯>');
  expect(p.recallPrompt).toContain('仅林岚视角·误解');
  expect(p.recallPrompt).toMatch(/#2 .*递出钥匙[\s\S]*#77 .*收起信封[\s\S]*#209 .*看清邮戳[\s\S]*#310 .*排班表/);
  expect(p.recallPrompt.match(/林岚递出钥匙/g)).toHaveLength(1);
  expect(p.recallPrompt).not.toMatch(/叶青递出钥匙|周平递出钥匙|原文片段核对相符/);
  expect(p.semanticInjectedKeys).toHaveLength(4);
  expect(p.statePrompt).toBe(off.statePrompt);
  expect(p.staticPrompt).toBe(off.staticPrompt);
  expect(off.recallPrompt).not.toContain('<关系回溯>');
  expect(a).toEqual(before);
});

it('双向问题在有限条数下保住双方首尾，缺环不拼成完整因果，低于两条不称为回溯',()=>{
  const a = scene();
  const query = {...ask,latestUserInput:'小岚和叶青的关系为什么会变化？'};
  const p = build(a,{...query,config:{...config,vectorRecallTopK:4}});
  expect(p.semanticInjectedKeys?.sort()).toEqual(['叶青','林岚'].flatMap(n=>['rel:'+n+':rel_2_a','rel:'+n+':rel_310_a']).sort());
  expect(p.recallPrompt).toContain('中间变化待核对');
  expect(p.recallPrompt).toContain('叶青 → 林岚');
  expect(p.recallPrompt).toContain('林岚 → 叶青');
  const one = build(a,{...query,config:{...config,vectorRecallTopK:1}});
  expect(one.recallPrompt).not.toContain('<关系回溯>');
  expect(one.semanticInjectedKeys).toHaveLength(1);
  for (const maxInjectionTokens of [30,100,300,500,800]) {
    const capped=build(a,{...query,config:{...config,maxInjectionTokens}});
    expect(capped.dynamicTokens+capped.staticTokens).toBeLessThanOrEqual(maxInjectionTokens);
    for (const key of capped.semanticInjectedKeys ?? []) {
      const [,name,id]=key.split(':');
      const row=a.characters[name!]!.relationshipHistory!.find(r=>r.id===id)!;
      expect(capped.recallPrompt).toContain(row.evidence);
    }
  }
});

it('旧档的栏目名不冒充第三个人，别称冲突、第三人、转题和普通问候都不重建',()=>{
  const a = scene();
  a.characters['林岚']!.relations['关系']='叶青：旧描述';
  a.characters['林岚']!.relations['关系变化：叶青']='旧关系';
  const source = vi.fn(()=> '楼层正文');
  const opts = {...ask,relationshipBody:source};
  for (const latestUserInput of ['天气不错。','小岚和叶青关系如何？','向导和小岚的关系如何变化？',
    '林岚和叶青的关系发生了变化。','为什么下雨？林岚和叶青相处融洽。',
    '林岚和叶青、周平的关系为何改变？','林岚与叶青第77楼关系发生了什么变化？','只说现在，别回顾林岚与叶青的关系变化。']) {
    expect(build(a,{...opts,latestUserInput}).recallPrompt).not.toContain('<关系回溯>');
  }
  expect(source).not.toHaveBeenCalled();
  const recentTurns=[{role:'user' as const,text:'小岚和叶青在码头。'}];
  expect(build(a,{...opts,recentTurns,latestUserInput:'他俩的关系是怎么变化的？'}).recallPrompt).toContain('<关系回溯>');
  expect(build(a,{...opts,latestUserInput:'林岚和叶青的关系变化是什么？'}).recallPrompt).toContain('<关系回溯>');
  expect(build(a,{...opts,recentTurns:[{role:'user',text:'林岚和叶青、周平。'}],latestUserInput:'他们的关系怎样变化？'}).recallPrompt).not.toContain('<关系回溯>');
  expect(relationshipNames(a).has('关系')).toBe(false);
});

it('只有一个在场对话人时可问你和我，多人在场不猜第二人称',()=>{
  const a=scene();
  const opts={...ask,userName:'叶青',latestUserInput:'你为什么开始信任我？'};
  expect(build(a,opts).recallPrompt).toContain('林岚递出钥匙');
  expect(build(a,opts).recallPrompt).not.toContain('叶青递出钥匙');
  a.stage.present.push('周平');
  expect(build(a,opts).recallPrompt).not.toContain('<关系回溯>');
});

it('候选池先过视角，索引里的离场推测、私密信息、孤立引用和分支未来都不补给模型',()=>{
  const a=scene();
  a.stage.present=['林岚'];
  const inputs = {...ask,latestUserInput:'林岚和叶青的关系为什么变化？'};
  const docs=collectStarMemVectorDocs(a);
  const ext={semanticDocs:docs,semanticScores:new Map(docs.map(d=>[d.docKey,1]))};
  const p=build(a,{...inputs,...ext});
  expect(p.recallPrompt).not.toContain('叶青收起信封');
  expect(p.recallPrompt).toContain('林岚收起信封');
  const history=a.characters['林岚']!.relationshipHistory!;
  history[0]!.relatedEventId='deleted';
  history[1]!.reason='私密想法';
  const cut=build(a,{...ask,latestChatFloor:230,...ext});
  expect(cut.recallPrompt).not.toMatch(/林岚递出钥匙|私密想法|林岚签下排班表|<关系回溯>/);
  expect(cut.recallPrompt).toContain('林岚看清邮戳');
  const strict=build(a,{...inputs,...ext,config:{...config,strictPov:true}});
  expect(strict.recallPrompt).not.toMatch(/叶青收起信封|私密想法|叶青递出钥匙/);
  a.stage.present.push('叶青');
  expect(build(a,{...inputs,...ext,config:{...config,strictPov:true}}).recallPrompt).not.toContain('<关系回溯>');
});

it('关闭关系、召回、总结模式或零额度时不读取来源',()=>{
  const a=scene();
  const read=vi.fn(()=>'');
  for(const changes of [{moduleSend:{...config.moduleSend,relationships:false}},{moduleSend:{...config.moduleSend,recall:false}},
      {summaryOnlyMode:true},{vectorRecallTopK:0},{relationshipRecall:false},{recordEngine:'classic-summary' as const}]){
    const p=build(a,{...ask,relationshipBody:read,config:{...config,...changes}});
    expect(p.recallPrompt).not.toContain('<关系回溯>');
  }
  expect(read).not.toHaveBeenCalled();
});

it('同批转折保留实际楼与正文指纹。改写、缺楼和未匹配的转述不能冒充已核原话',()=>{
  const a=scene();
  a.characters['林岚']!.relationshipHistory=[];
  const sourceFloors = new Map([2,77,209,310].map(floor=>[floor,{floor,name:'林岚',isUser:false,text:'交接记录'+floor+'，林岚递出钥匙。'}]));
  applyStarMemScribeOutput(a,['【角色·林岚】','关系变化：',
    '- 叶青 | 初识 -> 合作 | 同行 | #2 林岚递出钥匙 | 客观事实',
    '- 叶青 | 合作 -> 拒绝 | 有变 | #77 她收回钥匙 | 客观事实',
    '- 叶青 | 拒绝 -> 和解 | 读信 | #209 找到旧信 | 客观事实',
    '- 叶青 | 和解 -> 互助 | 重逢 | #310 举杯 | 客观事实'].join('\n'),
    {startFloor:1,floor:320,userName:'旅人',sourceFloors});
  const b=normalizeStarMemArchive(a);
  const [first]=b.characters['林岚']!.relationshipHistory!;
  expect(first).toMatchObject({floor:2,startFloor:1,endFloor:320,sourceHash:expect.any(Number)});
  const opts={...ask,relationshipBody:(f:number)=>sourceFloors.get(f)?.text};
  const p=build(b,opts);
  expect(p.recallPrompt.match(/原文片段核对相符/g)).toHaveLength(1);
  expect(p.recallPrompt).not.toContain('交接记录2，');
  sourceFloors.get(2)!.text='新分支，林岚递出钥匙。';
  sourceFloors.delete(77);
  const next=build(b,opts);
  expect(next.recallPrompt).not.toMatch(/林岚递出钥匙|她收回钥匙|原文片段核对相符/);
  expect(next.recallPrompt).toContain('找到旧信');
});

it('旧档只在批内记录 ID 和事件同时印证时纠正显示楼，不把缺失可信度提升为事实',()=>{
  const a=scene();
  const r=a.characters['林岚']!.relationshipHistory![0]!;
  r.floor=r.endFloor=4;
  Reflect.deleteProperty(r,'certainty');
  const b=normalizeStarMemArchive(a);
  const restored=b.characters['林岚']!.relationshipHistory![0]!;
  expect(restored.certainty).toBe('推测');
  const events=new Map(b.timeline.map(e=>[e.id,e]));
  expect(relationshipSource(restored,events)?.floor).toBe(2);
  expect(collectStarMemVectorDocs(b).find(d=>d.docKey==='rel:林岚:rel_2_a')?.floor).toBe(2);
  expect(relationshipSource({...restored,id:'manual'},events)).toBeUndefined();
  expect(relationshipSource({...restored,relatedEventId:'e77'},events)).toBeUndefined();
  expect(restored.floor).toBe(4);
});

it('只读人物索引按双向关系、别称、亲历和明确知情人查找，含糊称呼和摘要提及不当成在场',()=>{
  const a=scene();
  a.knowing.push({id:'k',floor:9,holder:'小岚、向导',fact:'轮班时间',certainty:'确知',source:'亲历'});
  a.timeline[0]!.present=['小岚','向导'];
  a.timeline[1]!.present=['周平'];
  a.timeline[1]!.summary='谈到林岚';
  const before=structuredClone(a);
  const index=personIndex(a,'林岚',parseKnowingHolders);
  expect(index.links.map(t=>[t.outgoing,t.from,t.to])).toEqual([[true,'林岚','叶青'],[false,'叶青','林岚'],[false,'周平','林岚']]);
  expect(index.events.map(t=>t.id)).toEqual(['e2','e209','e310']);
  expect(index.knowing.map(k=>k.id)).toEqual(['k']);
  expect(personIndex(a,'叶青',parseKnowingHolders).knowing).toHaveLength(0);
  expect(a).toEqual(before);
});

it('编辑或删除转折时只更新由客观记录派生的现状，不覆盖单独设定或分区锁',()=>{
  const a=scene();
  const rec=a.characters['林岚']!;
  editRelationshipHistory(rec, rows=>{ rows.at(-1)!.certainty='误解'; });
  expect(rec.relations['叶青']).toBe('解除误会');
  editRelationshipHistory(rec, rows=>{rows.splice(2,1);});
  expect(rec.relations['叶青']).toBe('试着合作');
  rec.relations['叶青']='另行商定';
  editRelationshipHistory(rec, rows=>{rows[0]!.afterState='不再往来';});
  expect(rec.relations['叶青']).toBe('另行商定');
  rec.relations['叶青']='不再往来';
  rec.lockedFields=['relations'];
  editRelationshipHistory(rec, rows=>{rows.length=0;});
  expect(rec.relations['叶青']).toBe('不再往来');
});

it('姓名取完整命中，正式姓名优先于别称，否定指令不带回旧史，插入时间词不颠倒方向',()=>{
  const a=scene();
  a.characters['叶青']!.aliases!.push('林岚');
  a.characters['林岚']!.aliases!.push('林小舟');
  a.characters['周平']!.aliases!.push('小舟');
  expect(relationshipNames(a).get('林岚')).toBe('林岚');
  for (const latestUserInput of ['林小舟当初为什么开始信任叶青？','林岚最初是怎么开始信任叶青的？']) {
    const p=build(a,{...ask,latestUserInput});
    expect(p.recallPrompt).toContain('林岚递出钥匙');
    expect(p.recallPrompt).not.toMatch(/叶青递出钥匙|周平递出钥匙/);
  }
  for (const latestUserInput of ['不用回顾林岚和叶青的关系演变','别梳理林岚和叶青的关系变化，只接着演','只说现在，不要再提林岚和叶青的关系变化']) {
    const p=build(a,{...ask,latestUserInput,config:{...config,algoRecallEnabled:true}});
    expect(p.recallPrompt).not.toMatch(/<关系回溯>|递出钥匙|签下排班表/);
  }
  const p=build(a,{...ask,userName:'叶青',latestUserInput:'请问你为什么开始信任我？'});
  expect(p.recallPrompt).toContain('林岚递出钥匙');
  expect(p.recallPrompt).not.toContain('叶青递出钥匙');
});

it('同楼多事按言行消歧，找不到当事人的同一件事时不按楼号随便配对',()=>{
  const a=scene();
  const rec=a.characters['林岚']!;
  rec.relationshipHistory=[];
  rec.memories=[{id:'other',floor:11,summary:'叶青',detail:'叶青读完信件'}];
  a.timeline = [
    {...a.timeline[0]!,id:'wrong',floor:9,present:['林岚'],summary:'独自离开'},
    {...a.timeline[0]!,id:'first',floor:12,summary:'交出旧船票'},
    {...a.timeline[0]!,id:'second',floor:12,summary:'当面收回钥匙'},
  ];
  const record = ['【角色·林岚】','关系变化：',
    '- 叶青 | 陌路 -> 点头之交 | 遇见 | #9 递上名片 | 客观事实',
    '- 叶青 | 点头之交 -> 疏远 | 分开 | #12 收回钥匙 | 客观事实',
    '- 叶青 | 疏远 -> 认错 | 误会 | #12 道歉 | 客观事实',
  ];
  applyStarMemScribeOutput(a, record.join('\n'), {startFloor:9,floor:12,userName:'旅人'});
  const rows=a.characters['林岚']!.relationshipHistory!;
  expect(rows.map(r=>r.relatedEventId)).toEqual([undefined,'second',undefined]);
  expect(rows.some(r=>r.relatedMemoryId)).toBe(false);
});

it('来源正文已改或含私密段落时，外部高分也不能把旧转折补回来',()=>{
  const a=scene();
  const rec=a.characters['林岚']!;
  rec.relationshipHistory=[];
  const text='她站在码头，递出钥匙。';
  applyStarMemScribeOutput(a,'【角色·林岚】\n关系变化：叶青 | 陌路 -> 搭档 | 约好 | #2 递出钥匙 | 客观事实',
    {floor:2,userName:'旅人',sourceFloors:new Map([[2,{floor:2,text,isUser:false,name:'林岚'}]])});
  const docs=collectStarMemVectorDocs(a);
  const opts={...ask,latestUserInput:'码头那把钥匙',semanticDocs:docs,
    semanticScores:new Map(docs.filter(d=>d.kind==='rel-change' && d.owner==='林岚').map(d=>[d.docKey,1]))};
  expect(build(a,{...opts,relationshipBody:()=>text}).recallPrompt).toContain('递出钥匙');
  expect(build(a,{...opts,relationshipBody:()=>'改成递出信封。'}).recallPrompt).not.toContain('递出钥匙');
  expect(build(scene(),{...ask,relationshipBody:()=>'私密内容'}).recallPrompt).not.toContain('递出钥匙');
});

it('在提取批次中间分支，保留已发生的转折并解除对未来记事的引用',()=>{
  const a=scene();
  const person=a.characters['林岚']!;
  const first=person.relationshipHistory![0]!;
  first.endFloor=8;
  first.relatedMemoryId='batch';
  person.memories.push({id:'batch',floor:8,summary:'批末交接',detail:'后来拿出新钥匙'});
  reconcileStarMemWithChatFloor(a,4);
  expect(a.characters['林岚']!.relationshipHistory).toHaveLength(1);
  expect(a.characters['林岚']!.relationshipHistory![0]).toMatchObject({floor:2,endFloor:4,relatedEventId:'e2'});
  expect(a.characters['林岚']!.relationshipHistory![0]!.relatedMemoryId).toBeUndefined();
});
