import { expect, it } from 'vitest';
import { createBlankCardDraft, createBlankWorldEntry, normalizeWorldEntries } from './cardModel';
import { runCardLint } from './cardLint';
import { buildTrialRunPlan } from './promptBuilder';
import { matchEntryKeywords, scanNeutralWorldbook } from './worldbookScan';

const entry = (uid: number, key: string, content: string) => ({
  ...createBlankWorldEntry(uid), comment: '条目' + uid, keys: [key], content,
});

it('日常用语独立试扫，区分直接和一轮递归，提醒可定位且不改草稿', () => {
  const draft = createBlankCardDraft('试扫');
  const direct = entry(1,'今天','浮在海上的沉钟城');
  direct.keys.push('你好');
  const linked = entry(2,'沉钟城','旧船屋');
  const deep = entry(3,'旧船屋','藏着一枚铜币');
  draft.worldbook.entries = [direct, linked, deep];
  const before = structuredClone(draft);
  const issues = runCardLint(draft);
  const hits = issues.filter(i => i.rule === 'worldbook-neutral-trigger');
  expect(hits.map(i=>i.targetItemId)).toEqual([direct.id,linked.id]);
  expect(hits[0]).toMatchObject({severity:'warning',module:'worldbook'});
  expect(hits[0]?.detail).toContain('今天天气不错。');
  expect(hits[0]?.detail).toContain('你好');
  expect(hits[1]?.detail).toContain('经「条目1」触发「沉钟城」');
  expect(issues.some(i=>i.rule==='island-greenlight' && i.targetItemId===direct.id)).toBe(false);
  expect(draft).toEqual(before);
});

it('不借常驻、开场白、禁用、空内容、零概率或其他样句凑齐匹配', () => {
  const draft = createBlankCardDraft('试扫');
  draft.greetings.firstMes = '暮色';
  draft.worldbook.entries = [
    {...entry(0,'天气','翠屏'),mode:'always'}, {...entry(1,'天气','风铃'),enabled:false},
    entry(2,'翠屏','东岸'),entry(3,'暮色','水'),{...entry(4,'你好','南岸'),probability:0},
    entry(5,'天气',' '),{...entry(6,'你好','错位'),secondaryKeys:['天气']},
    {...entry(7,'今天','深度'),raw:{scanDepth:0}},entry(8,'/天气/','静态体检不执行正则'),
  ];
  expect(runCardLint(draft).filter(i=>i.rule==='worldbook-neutral-trigger')).toHaveLength(0);
});

it('独立世界书保留禁止递归、排除递归和递归层级，父条目只会扩散一次', () => {
  const entries = normalizeWorldEntries({
    1:{uid:1,key:['天气'],content:'新桥',preventRecursion:true},
    2:{uid:2,key:['新桥'],content:'桥头'},
    3:{uid:3,key:['你好'],content:'灯塔'},
    4:{uid:4,key:['灯塔'],content:'灯芯',extensions:{exclude_recursion:true}},
    5:{uid:5,key:['灯塔'],content:'街角',extensions:{delay_until_recursion:1}},
    6:{uid:6,key:['灯塔'],content:'背面',delayUntilRecursion:2},
    7:{uid:7,key:['你好'],content:'延迟',delayUntilRecursion:true},
    8:{uid:8,key:['几点'],content:'精度',delayUntilRecursion:1},
  });
  const hits = scanNeutralWorldbook(entries);
  expect(entries.filter(e=>hits.has(e.id)).map(e=>e.uid)).toEqual([1,3,5,7]);
});

it.each([
  [0,true,true,false], [1,false,true,true], [2,false,false,true], [3,true,false,false],
] as const)('次关键词组合 %s 与试跑一致', (logic,both,one,neither) => {
  const e = {...entry(1,'门','内容'),secondaryKeys:['甲','乙'],selectiveLogic:logic};
  expect(['门甲乙','门甲','门'].map(s=>matchEntryKeywords(e,s).length>0)).toEqual([both,one,neither]);
});

it('大小写和整词设置生效，未知条件不会误判为排除命中', () => {
  const e = {...entry(1,'Key','门锁'),raw:{extensions:{case_sensitive:true,match_whole_words:true}}};
  expect(matchEntryKeywords(e,'key Keypad')).toEqual([]);
  expect(matchEntryKeywords(e,'Keypad. Key!')).toEqual(['Key']);
  expect(matchEntryKeywords({...e,selectiveLogic:2,secondaryKeys:['/./']},'Key!')).toEqual([]);
});

it('备用装饰器按酒馆顺序生效，装饰器本身不会递归触发下游', () => {
  const entries = [entry(1,'天气','@@unknown\n@@@dont_activate\n白塔'),entry(2,'天气','@@@dont_activate\n古桥'),
    entry(3,'天气','@@unknown\n@@@activate\n铜镜'),entry(4,'dont_activate','误触'),entry(5,'古桥','桥下')];
  expect([...scanNeutralWorldbook(entries).keys()]).toEqual([entries[1]!.id,entries[4]!.id]);
});

it('独立试跑保留关键词命中，静态体检只在相应递归层触发延迟条目', () => {
  const draft = createBlankCardDraft('试跑');
  const delayed = {...entry(1,'天气','潮湿'),raw:{delayUntilRecursion:2}};
  draft.worldbook.entries = [delayed];
  expect(scanNeutralWorldbook([delayed]).size).toBe(0);
  expect(buildTrialRunPlan({draft,userMessage:'今天天气不错。'}).matchedGreenEntries[0]?.id).toBe(delayed.id);
  draft.worldbook.entries = [entry(2,'门','@@activate\n@@dont_activate\n门后的线索')];
  expect(buildTrialRunPlan({draft,userMessage:'门'}).matchedGreenEntries).toHaveLength(1);
});

it('同一条样句能满足次关键词，且两条父正文可以共同触发一个条目', () => {
  const child = {...entry(3,'白塔','钟楼'),secondaryKeys:['蓝桥','天气'],selectiveLogic:3};
  const result = scanNeutralWorldbook([entry(1,'天气','白塔'),entry(2,'今天','蓝桥'),child]);
  expect(result.get(child.id)).toHaveLength(1);
  expect(result.get(child.id)?.[0]).toContain('条目1、条目2');
});

it('与导出的次关键词、装饰器和第一档递归延迟一致', () => {
  const entries = [
    {...entry(1,'你好','无关设定'),secondaryKeys:['缺失'],raw:{selective:false}},
    entry(2,'你好','@@dont_activate\n铜镜'),entry(3,'铜镜','应跳过'),
    entry(4,'天气','@@activate\n始终激活'),entry(5,'天气','最早的晚报'),
    {...entry(6,'晚报','正文'),raw:{delayUntilRecursion:2}},
  ];
  expect([...scanNeutralWorldbook(entries).keys()]).toEqual([entries[4]!.id,entries[5]!.id]);
});
