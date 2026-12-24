import { expect, it } from 'vitest';
import {
  buildStarMemInjectionPrompts, collectStarMemVectorDocs, createEmptyStarMemArchive, createDefaultStarMemConfig,
  rebuildStarMemFrozenBlock, reconcileStarMemWithChatFloor, takeStarMemSnapshot,
} from './starmem';

const config = createDefaultStarMemConfig();
const opts = {config, userName:'玩家', mainCharName:'甲方', latestUserInput:''};
const build = buildStarMemInjectionPrompts;

function scene() {
  const a = createEmptyStarMemArchive('demo', '甲方');
  a.stage.present = ['甲方','乙方'];
  a.lastRecordedFloor = a.stage.updatedFloor = 16;
  for (const name of a.stage.present) {
    a.characters[name] = {name, identity:'观察员', currentMood:'正在值班', attitudeToUser:'信任',
      unresolvedMind:'明早交接', relations:{丙方:'联合签字人'}, recentAnswered:['灯塔轮班表已确认'], updatedFloor:16,
      memories:[
        {id:'old',floor:4,summary:'密封信箱',detail:name+'曾检查蓝色信箱的锁芯'},
        {id:'recent',floor:12,summary:'橡皮艇',detail:name+'曾修补橡皮艇'},
      ]};
  }
  a.chapters.push({id:'c',fromFloor:1,toFloor:2,title:'启航',timeSpan:'初春',summary:'从南岸登船'});
  for (const floor of [4,12,16]) a.timeline.push({
    id:String(floor),floor,summary:'检修记录'+floor,location:'码头',time:'午后',
    present:['甲方','乙方'],cause:'仪表故障'+floor,effect:'已校准'+floor,
  });
  a.frozenThroughFloor = 4;
  rebuildStarMemFrozenBlock(a);
  return a;
}

it('多人日常保留现状和挂念，旧事、关系和已答话题按需展开，允许零召回', () => {
  const a = scene();
  const before = structuredClone(a);
  const daily = build(a,{...opts,latestUserInput:'嗯嗯，早安'});
  expect(daily.recallTokens).toBe(0);
  for (const t of ['甲方','乙方','正在值班','明早交接','信任']) expect(daily.statePrompt).toContain(t);
  expect(daily.statePrompt).not.toMatch(/橡皮艇|蓝色信箱|联合签字人|灯塔轮班表/);
  const query = build(a,{...opts,latestUserInput:'甲方第4楼做了什么？灯塔轮班表呢？'});
  expect(query.recallPrompt).toContain('甲方曾检查蓝色信箱的锁芯');
  expect(query.recallPrompt).toContain('联合签字人');
  expect(query.recallPrompt).toContain('灯塔轮班表已确认');
  expect(query.statePrompt).toBe(daily.statePrompt);
  expect(query.staticPrompt).toBe(daily.staticPrompt);
  expect(a).toEqual(before);
});

it('因果和楼号常驻，索引不冒充已发全文，空索引也能按楼和章名恢复', () => {
  const a = scene();
  const daily = build(a,opts);
  expect(daily.staticPrompt).toContain('#1~#2 《启航》');
  expect(daily.staticPrompt).not.toContain('从南岸登船');
  expect(daily.staticPrompt).toContain('#4 仪表故障4 → 已校准4');
  expect(daily.statePrompt).toContain('#12 仪表故障12 → 已校准12');
  expect(daily.statePrompt).toContain('检修记录16');
  expect(daily.allInjectedDocKeys).toEqual(['tl:16']);
  const p = build(a,{...opts,config:{...config,algoRecallEnabled:false},semanticDocs:[],latestUserInput:'回顾启航、#4 和第12楼'});
  for (const t of ['从南岸登船','检修记录4','检修记录12']) expect(p.recallPrompt).toContain(t);
  expect(p.semanticInjectedKeys).toEqual(expect.arrayContaining(['ch:c','tl:4','tl:12']));
});

it('常规召回设为 0 时保留章节和事件正文，不靠追加召回补回', () => {
  const a = scene();
  const before = structuredClone(a);
  const p = build(a, {...opts, config: {...config, vectorRecallTopK: 0}, latestUserInput: '回顾启航、#4 和第12楼'});
  expect(p.staticPrompt).toContain('从南岸登船');
  expect(p.staticPrompt).toContain('检修记录4');
  expect(p.statePrompt).toContain('检修记录12');
  expect(p.semanticInjectedKeys ?? []).toEqual([]);
  expect(a).toEqual(before);
});

it('无结果、锁定、置顶、旧档自定义冻结内容及关闭召回均保留完整记录', () => {
  const a = scene();
  a.timeline[0]!.locked = true;
  a.timeline[1]!.effect = '';
  a.chapters[0]!.locked = true;
  a.characters['甲方']!.memories[0]!.pinned = true;
  a.characters['乙方']!.memories[1]!.locked = true;
  a.characters['乙方']!.lockedFields = ['recentAnswered','relations'];
  rebuildStarMemFrozenBlock(a);
  const p = build(a,opts);
  expect(p.staticPrompt).toBe(a.frozenStaticBlock);
  for (const t of ['检修记录12','甲方曾检查','乙方曾修补','灯塔轮班表','联合签字人']) expect(p.statePrompt).toContain(t);
  a.frozenStaticBlock = '旧格式自定义段落';
  expect(build(a,opts).staticPrompt).toBe(a.frozenStaticBlock);
  const b = scene();
  const off = build(b,{...opts,config:{...config,moduleSend:{...config.moduleSend,recall:false}}});
  expect(off.staticPrompt).toBe(b.frozenStaticBlock);
  expect(off.statePrompt).toContain('检修记录12');
  expect(off.recallPrompt).toBe('');
});

it('普通长句单处重合不牵出旧事，明确话题可找回', () => {
  const a = scene();
  const casual = build(a,{...opts,latestUserInput:'走出大门，蓝色天空下的车辆正沿着宽阔公路前进，准备出发吧。'});
  expect(casual.recallPrompt).toBe('');
  const p = build(a,{...opts,latestUserInput:'我们即将离开这个地方了，蓝色信箱的锁芯究竟由谁检查过？'});
  expect(p.recallPrompt).toContain('蓝色信箱的锁芯');
});

it('待同步与严格视角下明确点楼也不能从旧候选恢复失效记录', () => {
  const a = scene();
  takeStarMemSnapshot(a,18);
  a.lastRecordedFloor = a.stage.updatedFloor = 18;
  a.timeline.push({...a.timeline[0]!,id:'18',floor:18,summary:'另一分支'});
  const copy = structuredClone(a);
  reconcileStarMemWithChatFloor(copy,17);
  const p = build(copy,{...opts,latestUserInput:'#18',semanticDocs:collectStarMemVectorDocs(a)});
  expect(p.dynamicPrompt+p.staticPrompt).not.toContain('另一分支');
  expect(a.lastRecordedFloor).toBe(18);
  copy.timeline[0]!.present = ['甲方'];
  const safe = build(copy,{...opts,latestUserInput:'第4楼',config:{...config,strictPov:true},semanticDocs:collectStarMemVectorDocs(a)});
  expect(safe.dynamicPrompt+safe.staticPrompt).not.toContain('检修记录4');
});

it('点名回查有来源的关系和旧约，离场主观判断不能借楼号旁路', () => {
  const a = scene();
  const rec = a.characters['乙方']!;
  rec.relationshipHistory = [{id:'r',from:'乙方',to:'甲方',floor:4,startFloor:4,endFloor:4,storyTime:'',
    beforeState:'警惕',afterState:'暂时相信',reason:'误读凭证',evidence:'',certainty:'误解'}];
  a.lastRecordedFloor = a.stage.updatedFloor = 100;
  a.threads.push({id:'old',status:'resolved',startedFloor:3,updatedFloor:4,title:'归还门卡',progress:'已经交还'});
  const request = {...opts,config:{...config,algoRecallEnabled:false},semanticDocs:[],latestUserInput:'乙方第4楼的关系变化和旧约'};
  const p = build(a,request);
  expect(p.recallPrompt).toContain('误读凭证');
  expect(p.recallPrompt).toContain('仅乙方视角');
  expect(p.recallPrompt).toContain('归还门卡');
  a.stage.present = ['甲方'];
  expect(build(a,request).dynamicPrompt).not.toContain('误读凭证');
});

it('多人同场只能沿用唯一事件和亲历，不替含糊的两人指代配对', () => {
  const a = scene();
  a.characters['丙方'] = {...a.characters['乙方']!,name:'丙方',relations:{},memories:[]};
  a.stage.present.push('丙方');
  a.timeline[0]!.cues = ['铜制罗盘'];
  a.timeline[1]!.cues = ['罗盘'];
  a.characters['甲方']!.memories[0]!.cues = ['落水日志'];
  const recentTurns = [{role:'assistant' as const,text:'甲方、乙方和丙方提到铜制罗盘和落水日志。'}];
  const request = {...opts,recentTurns,config:{...config,algoRecallEnabled:false}};
  const event = build(a,{...request,latestUserInput:'接着说下去。'});
  expect(event.recallPrompt).toContain('检修记录4');
  expect(event.recallPrompt).not.toContain('检修记录12');
  const memory = build(a,{...request,latestUserInput:'那时怎么处理的？'});
  expect(memory.recallPrompt).toContain('甲方曾检查蓝色信箱的锁芯');
  expect(memory.recallPrompt).not.toContain('乙方曾检查');
  const pair = build(a,{...request,latestUserInput:'他们俩现在什么关系？'});
  expect(pair.recallPrompt).not.toContain('联合签字人');
  expect(pair.statePrompt).toBe(event.statePrompt);
  expect(pair.staticPrompt).toBe(event.staticPrompt);
});

it('沿用明确的两人关系与变化原因，遇到第三人不猜，保留互动中的玩家关系', () => {
  const a = scene();
  const c = a.characters['甲方']!;
  c.aliases = ['观测员'];
  c.relations = {乙方:'共管仪表',丙方:'远方同学',玩家:'共同值班'};
  c.relationshipHistory = [{id:'r',from:'甲方',to:'乙方',floor:4,startFloor:4,endFloor:4,storyTime:'',
    beforeState:'陌生',afterState:'共管仪表',reason:'共同签收设备',evidence:'收据',certainty:'客观事实'}];
  const base = build(a,opts);
  expect(base.statePrompt).toContain('玩家（共同值班）');
  const recentTurns = [{role:'user' as const,text:'聊聊观测员和乙方。'}];
  const ask = build(a,{...opts,recentTurns,latestUserInput:'他俩相处得怎么样？'});
  expect(ask.recallPrompt).toContain('甲方 → 乙方：共管仪表');
  expect(ask.recallPrompt).not.toContain('远方同学');
  expect(ask.statePrompt).toBe(base.statePrompt);
  for (const latestUserInput of ['那两个人熟吗？','这两位处得如何？','那俩人最近好吗？']) {
    expect(build(a,{...opts,recentTurns,latestUserInput}).recallPrompt).toContain('甲方 → 乙方：共管仪表');
    const group = build(a,{...opts,latestUserInput,recentTurns:[{role:'user',text:'观测员、乙方和丙方。'}]});
    expect(group.recallPrompt).not.toMatch(/共管仪表|远方同学/);
  }
  const why = build(a,{...opts,latestUserInput:'甲方对乙方的看法为什么改变了？'});
  expect(why.recallPrompt).toContain('共同签收设备');
  expect(why.semanticInjectedKeys).toContain('rel:甲方:r');
});

it('点名和明确的前轮指代只取该人的已答事项', () => {
  const a = scene();
  a.characters['乙方']!.recentAnswered = ['北岸路线已经答过'];
  const direct = build(a,{...opts,latestUserInput:'甲方最近回答过什么？'});
  expect(direct.recallPrompt).toContain('灯塔轮班表已确认');
  const recentTurns = [{role:'user' as const,text:'想问问甲方。'}];
  const p = build(a,{...opts,recentTurns,latestUserInput:'不要重复问了。'});
  expect(p.recallPrompt).toContain('灯塔轮班表已确认');
  expect(p.recallPrompt).not.toContain('北岸路线');
});

it('明确换题后与无上文结果一致，新线索仍生效', () => {
  const a = scene();
  a.timeline[0]!.cues = ['远航罗盘'];
  a.timeline[1]!.cues = ['紧急信标'];
  const recentTurns = [{role:'user' as const,text:'远航罗盘的事还有细节吗？'}];
  const q = {...opts,latestUserInput:'换个话题，紧急信标那时候是怎么回事？'};
  const p = build(a,{...q,recentTurns});
  expect(p.recallPrompt).toBe(build(a,q).recallPrompt);
  expect(p.recallPrompt).toContain('检修记录12');
});

it('同键改写与删楼后旧高分无效，不能串回废弃事件或未授权内容', () => {
  const a = scene();
  const event = a.timeline[1]!;
  event.summary = '废弃分支的密语';
  const semanticDocs = collectStarMemVectorDocs(a);
  const request = {...opts,semanticDocs,semanticScores:new Map([['tl:12',1]]),latestUserInput:'早上好'};
  event.summary = '当前分支的记录';
  const changed = build(a,request);
  expect(changed.semanticInjectedKeys).toBeUndefined();
  expect(changed.dynamicPrompt).not.toContain('废弃分支的密语');
  a.timeline.splice(1,1);
  const rolled = build(a,request);
  expect(rolled.dynamicPrompt).not.toContain('废弃分支的密语');
  expect(rolled.allInjectedDocKeys).not.toContain('tl:12');
});

it('原文候选需要当前聊天佐证，切换 Swipe 后不继承同键的旧分数', () => {
  const a = scene();
  const docs = (text:string) => collectStarMemVectorDocs(a,{includeRaw:true,
    floors:[{floor:4,name:'甲方',isUser:false,text}]}).filter(d => d.kind==='raw');
  const semanticDocs = docs('旧回复中废弃的密码提示');
  const request = {...opts,config:{...config,vectorIndexRawText:true},semanticDocs,semanticScores:new Map([['raw:4:0',1]])};
  expect(build(a,request).recallPrompt).not.toContain('废弃的密码提示');
  expect(build(a,{...request,currentRawDocs:semanticDocs}).recallPrompt).toContain('废弃的密码提示');
  const currentRawDocs = docs('新分支改为另一个见面地点');
  const changed = build(a,{...request,currentRawDocs});
  expect(changed.recallPrompt).not.toMatch(/废弃的密码提示|另一个见面地点/);
  expect(changed.semanticInjectedKeys).toBeUndefined();
});

it('共用别称不能充当两个不同的说话人，未确认对象时只提示防复读', () => {
  const a = scene();
  a.characters['甲方']!.aliases = ['领航员'];
  a.characters['乙方']!.aliases = ['领航员'];
  a.characters['甲方']!.relations = {乙方:'临时搭档'};
  const recentTurns = [{role:'user' as const,text:'刚才见到领航员。'}];
  const request = {...opts,recentTurns,config:{...config,algoRecallEnabled:false}};
  expect(build(a,{...request,latestUserInput:'他俩是什么关系？'}).recallPrompt).not.toContain('临时搭档');
  const p = build(a,{...request,latestUserInput:'刚才答过了，不要重复问。'});
  expect(p.recallPrompt).toContain('勿重复追问');
  expect(p.recallPrompt).not.toContain('灯塔轮班表');
});
