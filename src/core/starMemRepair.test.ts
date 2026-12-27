import { expect, it } from 'vitest';
import { applyMemoryChanges, reviewMemory, reviewTargets, type ReviewCheckpoint } from './starMemReview';
import { computeStarMemVectorHash, createEmptyStarMemArchive, normalizeStarMemArchive, takeStarMemSnapshot } from './starmem';
import { memoryGraph } from './starMemGraph';
import { rewindMilestones } from './starMemSchedule';
import { estimateTokens } from './text';

const request={repair:true,keyword:'',instruction:'',batchSize:0};
const history=['约好明日送支票。','两人互换钥匙，约好轮值。','不用登门了，改成银行转账。','首期已经到账，余款月底支付。']
  .map((text,i)=>({floor:i+1,text,isUser:i===2,name:i===2?'玩家':'林岚'}));
const change=(key:string,after:string,floor=3)=>({key,after,evidence:floor,quote:history[floor-1]!.text,reason:'以原话为准'});
function scenario() {
  const a=createEmptyStarMemArchive('test');
  a.stage.updatedFloor=a.lastRecordedFloor=4;
  a.stage.startDate='2026-01-01';
  a.stage.milestones=[{id:'ms_1_1',event:'登门送支票',date:'2026-01-02',dayIndex:2},{id:'other',event:'送画',date:'明天',locked:true}];
  a.threads=[{id:'p',title:'结清货款',kind:'promise',progress:'将登门',status:'active',startedFloor:1,updatedFloor:1}];
  a.characters.林岚={name:'林岚',identity:'店长',currentMood:'正等人',attitudeToUser:'信任',unresolvedMind:'等人登门',
    lockedFields:['identity'],updatedFloor:4,recentAnswered:[],relations:{叶青:'不熟'},
    memories:[{id:'old',floor:2,summary:'错误的旧快照',detail:'错记'}],
    relationshipHistory:[{id:'r',from:'林岚',to:'叶青',floor:2,startFloor:1,endFloor:2,storyTime:'',
      beforeState:'陌生',afterState:'同伴',reason:'轮值',evidence:'错记',certainty:'客观事实',relatedEventId:'lost',relatedMemoryId:'old'}]};
  a.timeline=[{id:'e',floor:2,summary:'同楼另一件事',present:['林岚'],cause:'',effect:'',location:'',time:''}];
  a.knowing=[{id:'k',floor:2,fact:'货款全部到齐',holder:'林岚',source:'听说',certainty:'确知'}];
  takeStarMemSnapshot(a,4,'整理前','dream');
  a.characters.林岚.memories=[];
  return normalizeStarMemArchive(a);
}
const schedule={...change('ms:ms_1_1','改为转账'),action:'已替代'};
const src=change('src:["林岚","r"]','',2);
const suggest=(items:unknown[],a=scenario())=>reviewMemory(a,request,history,async()=>JSON.stringify({changes:items}));

it('优先后续证据，保留首期和余款的区别，按勾选项写入，不改变楼层与旧快照',async()=>{
  const a=scenario();
  const initial=JSON.stringify(a);
  let point:ReviewCheckpoint|undefined;
  const changes=await reviewMemory(a,{...request,batchSize:2},history,async(system,input,n)=>{
    expect(input).not.toContain('错误的旧快照');
    expect(system).toContain('明确纠正');
    const data=JSON.parse(input);
    if(n===1) return JSON.stringify({changes:[change('th:p','明日登门',1)]});
    expect(data.batch[0].isUser).toBe(true);
    expect(data.draft[0].evidence).toBe(1);
    return JSON.stringify({changes:[schedule,{...change('th:p','首期到账，等余款',4),status:'active'},
      {...change('th:p','登门取消'),status:'cancelled'},change('person:["林岚","unresolvedMind"]',''),
      {...change('know:k','听说已付首期',4),certainty:'推测'}]});
  },{save:async p=>{point=structuredClone(p)}});
  expect(JSON.stringify(a)).toBe(initial);
  expect(point!.changes).toEqual(changes);
  expect(changes.find(c=>c.key==='th:p')!.after).toBe('进行中 · 首期到账，等余款');
  applyMemoryChanges(a,undefined,changes.filter(c=>c.key!=='know:k'),history);
  expect(a.knowing[0]!.certainty).toBe('确知');
  expect(a.characters.林岚!.unresolvedMind).toBe('');
  expect(a.stage.milestones.map(m=>m.id)).toEqual(['other']);
  expect(a.stage.milestoneHistory![0]).toMatchObject({action:'已替代',floor:3,condition:'改为转账'});
  expect(a.threads[0]).toMatchObject({status:'active',updatedFloor:4,progress:'首期到账，等余款'});
  expect(a.lastRecordedFloor).toBe(4);
  expect(a.snapshots).toEqual(JSON.parse(initial).snapshots);
  rewindMilestones(a.stage,3,4);
  expect(a.stage.milestones.some(m=>m.event==='登门送支票')).toBe(true);
});

it('改期和更换事项保留编号和变更前的日期，伏笔状态、知情程度与文字一起修改',async()=>{
  const a=scenario();
  const edits=await suggest([{...change('ms:ms_1_1','寄出单据'),action:'改为',date:'2026-01-08'},
    {...change('th:p','登门已取消'),status:'cancelled'},{...change('know:k','听说已付款'),certainty:'推测'}],a);
  applyMemoryChanges(a,undefined,edits,history);
  const b=normalizeStarMemArchive(a);
  expect(b.stage.milestones[0]).toMatchObject({id:'ms_1_1',date:'2026-01-08',dayIndex:8,event:'寄出单据'});
  expect(b.stage.milestoneHistory![0]!.before.date).toBe('2026-01-02');
  expect(b.threads[0]!.status).toBe('cancelled');
  expect(b.knowing[0]).toMatchObject({certainty:'推测',holder:'林岚',fact:'听说已付款'});
});

it('关系来源直接指向原文，失效引用不借用同楼其他事件，快照不是依据',async()=>{
  const a=scenario();
  const before=structuredClone(a);
  expect(memoryGraph(a).broken).toHaveLength(2);
  const edits=await suggest([src],a);
  expect(edits[0]!.after).toContain('断开原亲历');
  applyMemoryChanges(a,undefined,edits,history);
  const b=normalizeStarMemArchive(a);
  const r=b.characters.林岚!.relationshipHistory![0]!;
  expect(r.evidence).toBe('#2 '+src.quote);
  expect(r.sourceHash).toBe(computeStarMemVectorHash(history[1]!.text));
  expect(r.relatedEventId).toBeUndefined();
  expect(memoryGraph(b).broken).toEqual([]);
  expect(memoryGraph(b).links.get('tl:e')?.has('rel:林岚:r')).toBeFalsy();
  expect(b.characters.林岚!.memories).toEqual([]);
  expect(b.timeline).toEqual(before.timeline);
  expect(b.snapshots).toEqual(before.snapshots);
});

it('有效链接只在明确错连时断开，受保护的人物、关系与时间范围不能越界',async()=>{
  const a=scenario();
  const r=a.characters.林岚!.relationshipHistory![0]!;
  r.relatedEventId='e';
  expect((await suggest([src],a))[0]!.after).not.toContain('断开原事件');
  const edits=await suggest([{...src,detach:['event']}],a);
  expect(edits[0]!.after).toContain('断开原事件');
  await expect(suggest([change(src.key,'',4)],a)).rejects.toThrow('范围');
  r.locked=true;
  expect(()=>applyMemoryChanges(a,undefined,edits,history)).toThrow('锁定');
  expect(reviewTargets(a,request).map(t=>t.key)).not.toContain('person:["林岚","identity"]');
  await expect(suggest([{...schedule,key:'ms:other'}],a)).rejects.toThrow('范围');
  await expect(suggest([{...schedule,quote:'凭空编造'}],a)).rejects.toThrow('核实');
  await expect(suggest([{...schedule,key:'know:k'}],a)).rejects.toThrow('类型');
  a.stage.milestones[0]!.updatedFloor=4;
  await expect(suggest([schedule],a)).rejects.toThrow('不晚于');
});

it('撤回暂稿与空回复不改档，未核实的关系和系统楼不作为证据',async()=>{
  const a=scenario();
  const edits=await reviewMemory(a,{...request,batchSize:2},history,async(_,__,n)=>JSON.stringify({
    changes:[n===1?change('th:p','过时的决定',1):{...change('th:p','',4),withdraw:true}],
  }));
  expect(edits).toEqual([]);
  await expect(reviewMemory(a,request,history.map(f=>({...f,isSystem:f.floor===2})),
    async()=>JSON.stringify({changes:[src]}))).rejects.toThrow('核实');
  expect(()=>applyMemoryChanges(a,undefined,[],history)).not.toThrow();
  expect(memoryGraph(a).broken).toHaveLength(2);
});

it('长档按模型容量拆开原楼和条目，某组中断后从完整楼层断点按新批量续跑',async()=>{
  const a=scenario();
  const original=a.timeline[0]!;
  a.timeline=Array.from({length:35},(_,i)=>({...original,id:'e'+i,summary:'不同的往事'+i+'。'.repeat(280)}));
  const rows=history.map(f=>({...f,text:f.text+'一'.repeat(1600)}));
  const req={...request,contextTokens:6000};
  const seen=new Set<string>();
  let point:ReviewCheckpoint|undefined;
  let calls=0;
  let interruption=false;
  const run=()=>reviewMemory(a,req,rows,async(system,input,n,total)=>{
    expect(estimateTokens(system+input)).toBeLessThanOrEqual(4800);
    expect(n).toBeLessThanOrEqual(total);
    const {targets,batch}=JSON.parse(input);
    if (batch[0].floor===2 && !interruption) {interruption=true;throw new Error('手动停止')}
    for(const f of batch) {
      expect(f.text).toBe(rows[f.floor-1]!.text);
      for(const t of targets) seen.add(t.key+'@'+f.floor);
    }
    calls++;
    return '{"changes":[]}';
  },{resume:point,save:async p=>{point=structuredClone(p)}});
  await expect(run()).rejects.toThrow('手动停止');
  expect(point!.offset).toBe(1);
  req.batchSize=1;
  await run();
  expect(point!.offset).toBe(4);
  expect(calls).toBeGreaterThan(rows.length);
  expect(seen.size).toBe(reviewTargets(a,req).length*rows.length);
  await expect(reviewMemory(a,{...req,contextTokens:200},rows,async()=>{throw new Error('不应发送')})).rejects.toThrow('未截断');
});

it('摘录失实的批次单独待补，后文照常核对，补查不能复活已经撤回或替代的建议',async()=>{
  const a=scenario();
  const seen:number[]=[];
  let point:ReviewCheckpoint|undefined;
  const run=()=>reviewMemory(a,{...request,batchSize:1},history,async(_,input)=>{
    const {batch}=JSON.parse(input);
    const floor=batch[0].floor;
    seen.push(floor);
    if (seen.length===2) return JSON.stringify({changes:[{...src,quote:'虚构'}]});
    if (floor===2) return JSON.stringify({changes:[src,change('th:p','旧方案',2),change('know:k','旧猜测',2)]});
    if (floor===4) return JSON.stringify({changes:[change('th:p','尚有余款',4),{...change('know:k','',4),withdraw:true}]});
    return '{"changes":[]}';
  },{resume:point,save:async p=>{point=structuredClone(p)}});
  await expect(run()).rejects.toThrow('1 批待查');
  expect(point!.failed).toMatchObject([{start:1,end:2}]);
  expect(point!.offset).toBe(4);
  const changes=await run();
  expect(seen).toEqual([1,2,3,4,2]);
  expect(point!.failed).toEqual([]);
  expect(changes.map(c=>c.key)).toEqual(['th:p',src.key]);
  expect(changes[0]!.after).toContain('尚有余款');
});

it('私密段落、原邀约和不确定的日期不能直接改成确知或履约',async()=>{
  const a=scenario();
  a.knowing[0]!.certainty='推测';
  const privateRows=history.map(f=>({...f,text:'内心独白 '+f.text}));
  await expect(reviewMemory(a,request,privateRows,async()=>JSON.stringify({
    changes:[{...change('know:k','首期到账',4),certainty:'确知'}],
  }))).rejects.toThrow('私密');
  await expect(suggest([{...schedule,action:'改期',date:'2026-02-31',after:''}],a)).rejects.toThrow('年月日');
  await expect(suggest([{...change('ms:ms_1_1','',1),action:'已完成'}],a)).rejects.toThrow('不晚于');
  const knowledge={...change('know:k','已拿到首期',4),source:'本人收到回执',certainty:'确知'};
  applyMemoryChanges(a,undefined,await suggest([knowledge],a),history);
  expect(a.knowing[0]).toMatchObject({fact:'已拿到首期',source:'本人收到回执',certainty:'确知'});
});

it('只允许同楼相同条目去重，不可同时修改即将删除的事件或误删异楼事件',async()=>{
  const a=scenario();
  const e=a.timeline[0]!;
  e.cause='约好出门';
  a.timeline.push({...e,id:'second',floor:3});
  const removal={...change('tl:second','',2),duplicateOf:'tl:e'};
  await expect(suggest([removal],a)).rejects.toThrow('同楼');
  a.timeline[1]!.floor=2;
  const edits=await suggest([removal,change('cause:second','约好轮值',2)],a);
  expect(()=>applyMemoryChanges(a,undefined,edits,history)).toThrow('同时去重');
  expect(a.timeline).toHaveLength(2);
  applyMemoryChanges(a,undefined,edits.slice(0,1),history);
  expect(a.timeline.map(t=>t.id)).toEqual(['e']);
});
