import { expect, it } from 'vitest';
import {
  buildStarMemInjectionPrompts, collectStarMemVectorDocs, createEmptyStarMemArchive, reconcileStarMemWithChatFloor,
  takeStarMemSnapshot, type StarMemCharacterMemory,
} from '../../core/starmem';
import { coveredRecall } from './outgoingCoverage';

const body = '两位值班员共同签收了装有观测记录的密封袋。';
const memory = (floor: number, detail: string): StarMemCharacterMemory =>
  ({ id: String(floor), floor, summary: detail, detail });
function scene() {
  const a = createEmptyStarMemArchive('demo', '甲方');
  a.lastRecordedFloor = 3;
  a.stage.present = ['甲方','乙方'];
  a.timeline.push({id:'event', floor:2, present:[...a.stage.present], time:'', location:'', summary:body, cause:'', effect:''});
  for (const name of a.stage.present) {
    a.characters[name] = {name, identity:'', currentMood:'正在值班', attitudeToUser:'', unresolvedMind:'明日交接',
      relations:{}, recentAnswered:[], updatedFloor:2, memories:[memory(2,body)]};
  }
  return a;
}
const opts = {config:{enableStaticEpoch:false, maxMemoriesPerChar:5}, userName:'玩家', mainCharName:'甲方', latestUserInput:''};
const build = buildStarMemInjectionPrompts;

it('同一关联事件只写一次，完整保留亲历归属和不同知情', () => {
  const a = scene();
  a.knowing.push({id:'a',floor:2,holder:'甲方',certainty:'确知',fact:'封口已更换',source:'亲眼看到'},
    {id:'b',floor:2,holder:'乙方',certainty:'误解',fact:'封口未更换',source:'听说'});
  const p = build(a,opts);
  expect(p.statePrompt.split(body)).toHaveLength(2);
  expect(p.statePrompt).toContain('甲方 [确知]：封口已更换');
  expect(p.statePrompt).toContain('乙方 [误解]：封口未更换');
  expect(p.allInjectedDocKeys).toEqual(expect.arrayContaining(['tl:event','mem:甲方:2','mem:乙方:2']));
  a.timeline[0]!.summary = '完成交接';
  expect(build(a,opts).statePrompt.split(body)).toHaveLength(2);
  a.timeline.push({...a.timeline[0]!, id:'other'});
  expect(build(a,opts).statePrompt.split(body)).toHaveLength(3);
});

it('同楼不同视角、锁定和置顶记忆独立保留', () => {
  const a = scene();
  a.characters['乙方']!.memories[0]!.detail = '误以为里面是值班表';
  expect(build(a,opts).statePrompt).toContain('误以为里面是值班表');
  a.characters['甲方']!.memories[0]!.pinned = true;
  a.characters['乙方']!.memories = [{...memory(2,body),locked:true}];
  expect(build(a,opts).statePrompt.split(body)).toHaveLength(4);
});

it('点名回溯调出早期亲历，前缀不随输入变化，待同步副本不带回旧分支', () => {
  const a = scene();
  const rec = a.characters['乙方']!;
  rec.aliases = ['副班长'];
  rec.memories.unshift(memory(1,'金属钥匙放进绿色保险柜'));
  const before = build(a,opts);
  takeStarMemSnapshot(a,4);
  rec.memories.push(memory(4,'另一条分支的回答'));
  a.lastRecordedFloor = 4;
  const copy = structuredClone(a);
  reconcileStarMemWithChatFloor(copy,3);
  const p = build(copy,{...opts,latestUserInput:'副班长还记得金属钥匙和绿色保险柜吗？'});
  expect(p.statePrompt).toBe(before.statePrompt);
  expect(p.recallPrompt).toContain('金属钥匙放进绿色保险柜');
  expect(p.dynamicPrompt).not.toContain('另一条分支');
  expect(a.lastRecordedFloor).toBe(4);
});

it('全局预算优先保留手动项和状态，超长整条跳过，零不限', () => {
  const a = scene();
  const long = '远处的灯塔'.repeat(500);
  a.characters['甲方']!.memories = [{...memory(1,'保留签名'),locked:true},memory(2,long)];
  a.characters['乙方']!.memories = [memory(2,'短条交接记录')];
  const p = build(a,{...opts,config:{...opts.config,maxDynamicTokens:800,maxInjectionTokens:700}});
  expect(Math.max(p.dynamicTokens,p.stateTokens+p.recallTokens)).toBeLessThanOrEqual(700);
  for (const t of ['保留签名','短条交接记录','正在值班','明日交接']) expect(p.statePrompt).toContain(t);
  expect(p.dynamicPrompt).not.toContain('远处的灯塔');
  expect(p.allInjectedDocKeys).not.toContain('mem:甲方:2');
  expect(build(a,{...opts,config:{...opts.config,maxDynamicTokens:0,maxInjectionTokens:0}}).statePrompt).toContain(long);
});

it('最近楼也要核对最终正文，隐藏、被裁、换回复、重复和角色不符时不压缩', () => {
  const a = scene();
  const raw = [{docKey:'raw:2:0',kind:'raw' as const,owner:'甲方',floor:2,hash:1,text:'[#2 甲方] '+body,presentAtTime:['甲方']}];
  const request = {...opts, latestChatFloor:4, semanticScores:new Map([['raw:2:0',1]]),
    semanticDocs:raw,currentRawDocs:raw};
  const p = build(a,request);
  expect(p.recallPrompt).toContain(body);
  const history = [{},{},{mes:body,name:'甲方'}];
  const message = {role:'assistant', content:body};
  const slot = {role:'system',content:p.recallPrompt};
  const result = coveredRecall(p,history,[message,slot])!;
  expect(result.content).toContain('见该楼正文');
  expect(result.recallTokens).toBeLessThan(p.recallTokens);
  expect(result.dynamicPrompt).toContain(p.statePrompt.split('<近期事件脉络>')[1]!.split('</近期事件脉络>')[0]);
  expect(coveredRecall(p,history,[message,{...slot,content:p.dynamicPrompt}])?.content).toBe(result.dynamicPrompt);
  for (const messages of [[slot],[message,message,slot],[{...message,role:'user'},slot],
    [{...message,content:body.slice(1)},slot],[{...message,content:'新回复'},slot]]) {
    expect(coveredRecall(p,history,messages)).toBeUndefined();
  }
  expect(coveredRecall(p,[...history,{mes:body}],[message,slot])).toBeUndefined();
  const hidden = build(a,{...request, hiddenFloors:new Set([2])});
  expect(hidden.recallPrompt).toContain(body);
  expect(coveredRecall(hidden,history,[message,slot])).toBeUndefined();
});

it('跨人物召回同一旧事只写一次，点名回顾保持原话，指定楼不改变前缀', () => {
  const a = scene();
  for (const c of Object.values(a.characters)) c.memories.push(memory(3,'交班结束'),memory(4,'准备下班'));
  a.lastRecordedFloor = 4;
  const request = {...opts,latestUserInput:'两位值班员还记得观测记录的密封袋吗？'};
  const p = build(a,request);
  expect(p.recallPrompt.split(body)).toHaveLength(2);
  expect(p.recallPrompt).toContain('乙方亲历');
  expect(p.coverage).toBeUndefined();
  const limited = {...opts,config:{...opts.config,maxInjectionTokens:400}};
  expect(build(a,limited).statePrompt).toBe(build(a,{...limited,quote:{floor:2,text:body}}).statePrompt);
});

it('超大语义记录不挤掉下一条，发送键只计被选中的整条', () => {
  const a = createEmptyStarMemArchive('demo','甲方');
  a.lastRecordedFloor = 100;
  a.threads = ['观测'.repeat(600),'短条补充记录'].map((title,i) => ({
    id:String(i),title,status:'done',startedFloor:i+1,updatedFloor:i+1,progress:'',
  }));
  const docs = collectStarMemVectorDocs(a);
  const p = build(a,{...opts,config:{...opts.config,maxDynamicTokens:500},
    semanticDocs:docs, semanticScores:new Map([['th:0',1],['th:1',0.9]])});
  expect(p.semanticInjectedKeys).toEqual(['th:1']);
  expect(p.dynamicPrompt).not.toContain('观测');
  expect(p.dynamicPrompt).toContain('短条补充记录');
  expect(p.trimmedByBudget).toBe(true);
});
