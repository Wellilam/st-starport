import { expect, it } from 'vitest';
import {
  buildStarMemInjectionPrompts, collectStarMemVectorDocs, convertLegacyMemorySourcesToStarMem as convert,
  createEmptyStarMemArchive, normalizeStarMemArchive, repairConcatenatedTimelineEvents,
  rollbackStarMemToSnapshot, strictStarMemView, takeStarMemSnapshot,
} from './starmem';

const fresh = () => createEmptyStarMemArchive('char:lin.png::日志');
const span = '2026-03-15 09:00 ~ 2026-03-15 09:30';
const headers = ['row_id', '时间跨度', '地点', '纪要', '概览', '编码索引'];
const tags = '实体:阿林(林哥)[主],车站 | 概念:离别 | 重要度:milestone | 伏笔:半张船票 | 暗指:故人';
const prefix = '前'.repeat(180);
const chronicle = (...texts: string[]) => ({
  sheet_3NoMc1wI: { uid: 'sheet_3NoMc1wI', name: '纪要表', content: [
    headers, ...texts.map((text, i) => [String(i + 1), span, '旧站', text, '短概览', 'AM000' + (i + 1)]),
  ] },
});
const romance = (text: string, tag: unknown = tags) => ({
  sheet_summary: { uid: 'sheet_summary', name: '纪要表', content: [
    ['row_id', '编码索引', '时间跨度', '概览', '纪要', '重要对话', '召回标签'],
    ['1', 'AM0001', span, '短概览', text, '仅作对话', tag],
  ] },
});

it.each([180, 181, 240, 360, 480])('完整接管 %i 字纪要，两种表序归一化重载后均不重复', length => {
  const text = '文'.repeat(length - 1) + '终';
  for (const tables of [chronicle(text), romance(text)]) {
    const sources = { acuExportedTables: tables };
    const original = structuredClone(sources);
    const a = fresh();
    expect(convert(sources, a).timelineAdded).toBe(1);
    const saved = normalizeStarMemArchive(JSON.parse(JSON.stringify(a)));
    const before = structuredClone(saved);
    expect(convert(sources, saved).timelineAdded).toBe(0);
    expect(saved.timeline.map(t => t.summary)).toEqual([text]);
    expect(saved).toEqual(before);
    expect(sources).toEqual(original);
  }
});

it('同一行只导入一次，同前缀甚至同编号的不同尾部均保留', () => {
  const a = fresh();
  const tables = chronicle(prefix, prefix + '未交付', prefix + '已交付');
  const rows = tables.sheet_3NoMc1wI.content;
  rows[3]![5] = rows[2]![5]!;
  rows.push([...rows[2]!]);
  expect(convert({ acuExportedTables: tables }, a).timelineAdded).toBe(3);
  expect(a.timeline.map(t => t.summary)).toEqual([prefix, prefix + '未交付', prefix + '已交付']);
  expect(new Set(a.timeline.map(t => t.id)).size).toBe(3);
  expect(convert({ acuExportedTables: tables }, a).timelineAdded).toBe(0);
});

it.each(['召回标签', '召回锚点', 'recall_tags', ' RECALL_TAGS '])('换序的 %s 只给隐藏联想，不推断在场、私密对白或知情', header => {
  const a = fresh();
  const sources = { acuExportedTables: { sheet_summary: { name: '纪要表', content: [
    ['row_id', header, 'summary', 'code_index', 'location', 'chronicle_text', 'time_span', '重要对话'],
    ['1', '伏笔：半张船票｜重要度:high；实体:阿林(林哥)[主] | 概念：【离别】 | 暗指:故人 | 私密:未公布',
      '短概览', 'AM0001', '旧站', '守门人开门。', span, '秘密对白'],
  ] } } };
  convert(sources, a);
  const saved = normalizeStarMemArchive(a);
  const [event] = saved.timeline;
  expect(event).toMatchObject({ time: span, location: '旧站', summary: '守门人开门。', present: [] });
  expect(event!.cues?.sort()).toEqual(['半张船票', '阿林', '林哥', '离别', '故人'].sort());
  expect(event!.publicLine).toBeUndefined();
  expect(saved).toMatchObject({ knowing: [], characters: {}, threads: [] });
  const scene = { userName: '我', mainCharName: '阿林', latestUserInput: '半张船票' };
  expect(strictStarMemView(saved, scene).timeline).toEqual([]);
  expect(collectStarMemVectorDocs(saved)[0]?.text).not.toMatch(/半张船票|秘密对白|概览|high/);
  const prompts = buildStarMemInjectionPrompts(saved, { ...scene, config: { enableStaticEpoch: true, maxMemoriesPerChar: 5 } });
  expect(prompts.dynamicPrompt + prompts.staticPrompt).toContain('守门人开门。');
  expect(prompts.dynamicPrompt + prompts.staticPrompt).not.toMatch(/半张船票|未公布|秘密对白|概览|high|故人/);
});

it('同楼表可以被替换，行号、时空和唯一前缀吻合也不改写无来源指纹的旧纪要', () => {
  const a = fresh();
  const old = { id: 'tl_acu_1_0', floor: 1, summary: prefix, time: span, location: '旧站', present: [], cause: '', effect: '' };
  a.timeline.push({ ...old });
  a.lastRecordedFloor = 1;
  takeStarMemSnapshot(a, 0);
  const sources = { chatMessages: [{}, { TavernDB_ACU_Data: chronicle(prefix + '归还') }] };
  expect(convert(sources, a)).toMatchObject({ detectedPlugins: ['龙血数据库'], timelineAdded: 1 });
  expect(a.timeline).toMatchObject([old, { summary: prefix + '归还' }]);
  const saved = normalizeStarMemArchive(a);
  saved.timeline[0].summary = '手工修订';
  expect(convert(sources, saved).detectedPlugins).toEqual([]);
  expect(saved.timeline.map(t => t.summary)).toEqual(['手工修订', prefix + '归还']);
  expect(rollbackStarMemToSnapshot(a, 0)).toBe(true);
  expect(a.timeline).toEqual([old]);
});

it('旧短纪要未存编号，同文同时的两条新编号独立保留，重载后不重复', () => {
  const a = fresh();
  const old = { id: 'tl_acu_1_0', floor: 1, summary: '开门', time: span, location: '旧站', present: [], cause: '', effect: '' };
  a.timeline.push(old);
  const sources = { acuExportedTables: chronicle('开门', '开门') };
  expect(convert(sources, a).timelineAdded).toBe(2);
  expect(a.timeline[0]).toEqual(old);
  expect(new Set(a.timeline.map(t => t.id)).size).toBe(3);
  expect(convert(sources, normalizeStarMemArchive(a)).timelineAdded).toBe(0);
});

it.each(['编号', 'row_id'])('相同时间和正文按数值 %s 区分，重行和重载不重复', column => {
  const a = fresh();
  const sources = { acuExportedTables: { sheet_summary: { name: '纪要表', content: [
    [column, '纪要', '时间跨度'], [10, '开门', span], [11, '开门', span], [10, '开门', span],
  ] } } };
  expect(convert(sources, a).timelineAdded).toBe(2);
  expect(convert(sources, normalizeStarMemArchive(a)).timelineAdded).toBe(0);
});

it('恰好 180 字和被替换的旧行都不能单凭当前实时表猜尾部', () => {
  for (const prior of [undefined, prefix, prefix + '未归还']) {
    const a = fresh();
    a.lastRecordedFloor = 1;
    a.timeline.push({ id: 'tl_acu_1_0', floor: 1, summary: prefix, time: span, location: '旧站', present: [], cause: '', effect: '' });
    const sources = { acuExportedTables: chronicle(prefix + '归还'),
      chatMessages: prior ? [{}, { TavernDB_ACU_Data: chronicle(prior) }] : [] };
    expect(convert(sources, a).timelineAdded).toBe(1);
    expect(convert(sources, a).timelineAdded).toBe(0);
    expect(a.timeline.map(t => t.summary)).toEqual([prefix, prior ?? prefix + '归还']);
  }
});

it('歧义、锁定、手改、错行或来源不明时不覆盖、不删除、不把标签补给旧项', () => {
  const old = { id: 'tl_acu_1_0', floor: 1, summary: prefix, time: span, location: '', present: [], cause: '', effect: '' };
  for (const variant of [{ locked: true }, { cause: '手编' }, { id: 'tl_other' }, { id: 'tl_acu_2_0' },
    { floor: 3 }, { time: '' }, { cues: ['手写'] }, { summary: '手动修改' }]) {
    const a = fresh();
    a.timeline.push({ ...old, ...variant });
    a.lastRecordedFloor = 1;
    const sources = { chatMessages: [{}, { TavernDB_ACU_Data: romance(prefix + '归还') }] };
    expect(convert(sources, a).timelineAdded).toBe(1);
    expect(convert(sources, a).timelineAdded).toBe(0);
    expect(a.timeline).toContainEqual({ ...old, ...variant });
  }
  for (const other of ['同首不同尾', '旧档重复']) {
    const a = fresh();
    a.timeline.push({ ...old, location: '旧站' });
    if (other === '旧档重复') a.timeline.push({ ...old, location: '旧站', id: 'tl_acu_1_1' });
    const before = structuredClone(a.timeline);
    const texts = other === '旧档重复' ? [prefix + '归还'] : [prefix + '归还', prefix + '未归还'];
    a.lastRecordedFloor = 1;
    const sources = { chatMessages: [{}, { TavernDB_ACU_Data: chronicle(...texts) }] };
    expect(convert(sources, a).timelineAdded).toBe(texts.length);
    expect(convert(sources, a).timelineAdded).toBe(0);
    expect(a.timeline.slice(0, before.length)).toEqual(before);
  }
});

it('归一化重载不拆多行正文，重新接管不复写用户改过的同一条', () => {
  const a = fresh();
  const text = '开会。\n楼层：#8\n事件：原话里的  两个空格。';
  const sources = { acuExportedTables: romance(text) };
  convert(sources, a);
  const saved = normalizeStarMemArchive(a);
  expect(repairConcatenatedTimelineEvents(saved)).toBe(false);
  expect(saved.timeline[0]!.summary).toBe(text);
  saved.timeline[0]!.summary = '手动修订';
  expect(convert(sources, saved).timelineAdded).toBe(0);
  expect(saved.timeline.map(t => t.summary)).toEqual(['手动修订']);
});

it('坏行、空值和未知列不会冒充纪要，缺标签不阻止导入', () => {
  const a = fresh();
  const tables = {
    sheet_missing: { name: '纪要表', content: [['row_id', '召回标签', '概览'], ['1', tags, '仅有概览']] },
    sheet_bad: { name: '纪要表', content: [
      [null, '纪要', '召回标签'], null, [], '坏行', [2, null], [3, {}], [4, false], [5, ['坏字段']],
      [6, '   ', tags], [7, '完整正文', { wrong: tags }], [8, '无联想', '重要度:high | 伏笔:暂无 | 未定义:密语'],
    ] },
    sheet_hidden: { ...romance('隐藏列').sheet_summary, sourceData: { hiddenPhysicalColumns: [' RECALL_TAGS '] } },
    sheet_private: { ...romance('隐藏正文').sheet_summary, sourceData: { hiddenPhysicalColumns: ['CHRONICLE_TEXT'] } },
    sheet_custom: { ...romance('隐藏的自定义列').sheet_summary, sourceData: { hiddenPhysicalColumns: ['private_note'] } },
    sheet_people: { name: '重要角色表', content: [['row_id', '姓名'], ['1', '隐匿']], sourceData: { hiddenPhysicalColumns: ['姓名'] } },
  };
  convert({ acuExportedTables: tables }, a);
  expect(a.timeline.map(t => t.summary).sort()).toEqual(['完整正文', '无联想', '隐藏列'].sort());
  expect(a.timeline.every(t => !t.cues)).toBe(true);
  expect(a.characters).toEqual({});
});

it('同源后补标签不增加条目，不向其他来源、已手编或锁定条目传播', () => {
  const a = fresh();
  const text = '与手编相同的纪要';
  a.timeline.push({ id: 'manual', floor: 1, summary: text, time: span, location: '', present: ['阿林'], cause: '', effect: '' });
  convert({ acuExportedTables: romance(text, '') }, a);
  const event = a.timeline.find(t => t.id.startsWith('tl_acu_'))!;
  expect(event.cues).toBeUndefined();
  event.locked = true;
  expect(convert({ acuExportedTables: romance(text) }, a).detectedPlugins).toEqual([]);
  expect(event.cues).toBeUndefined();
  delete event.locked;
  event.cause = '用户补注';
  expect(convert({ acuExportedTables: romance(text) }, a).detectedPlugins).toEqual([]);
  expect(event.cues).toBeUndefined();
  event.cause = '';
  expect(convert({ acuExportedTables: romance(text) }, a).timelineAdded).toBe(0);
  expect(event.cues).toContain('阿林');
  expect(a.timeline[0].cues).toBeUndefined();
  expect(a.timeline).toHaveLength(2);
});

it('离线按表取最新快照，只读当前默认槽和未标记的旧表，不混入冲突的全局导出', () => {
  const people = { sheet_people: { name: '重要角色表', content: [['row_id', '姓名', '身份'], ['1', '小叶', '司机']] } };
  const chatMessages = [
    { TavernDB_ACU_Data: chronicle('旧楼') },
    { TavernDB_ACU_IsolatedData: JSON.stringify({ private: { independentData: romance('其他隔离槽') },
      '': { independentData: chronicle('当前楼') } }), TavernDB_ACU_IndependentData: chronicle('低优先级') },
    { TavernDB_ACU_SummaryData: romance('另一表') },
    { TavernDB_ACU_IndependentData: people },
    { TavernDB_ACU_Identity: '历史隔离码', TavernDB_ACU_Data: chronicle('隔离档') },
    { is_user: true, TavernDB_ACU_Data: chronicle('用户楼') },
    { extra: { stn_mem_omit: true }, TavernDB_ACU_Data: chronicle('排除楼') },
  ];
  const original = structuredClone(chatMessages);
  const a = fresh();
  const sources = { chatMessages, acuExportedTables: {} };
  expect(convert(sources, a)).toMatchObject({ timelineAdded: 2, charactersAdded: 1, lastRecordedFloor: 3 });
  expect(a.timeline.map(e => e.summary).sort()).toEqual(['当前楼', '另一表'].sort());
  expect(convert(sources, normalizeStarMemArchive(a)).detectedPlugins).toEqual([]);
  const b = fresh();
  convert({ chatMessages, acuExportedTables: romance('实时') }, b);
  expect(b.timeline).toEqual(a.timeline);
  expect(b.characters).toEqual(a.characters);
  expect(chatMessages).toEqual(original);
});

it('离线不越过增量删除或 V2 日志找旧记录，实时导出仍可导入', () => {
  for (const slot of [
    { _acu_storage_mode: 'delta', incrementalData: { sheet_3NoMc1wI: { rowDeltas: [{ row_id: '1', op: 'delete' }] } } },
    { storageFrame: { version: 2, checkpoint: chronicle('旧基底'), logEntries: [] } },
  ]) {
    const chatMessages = [{ TavernDB_ACU_Data: chronicle('已删除') }, { TavernDB_ACU_IsolatedData: { '': slot } }];
    const a = fresh();
    expect(convert({ chatMessages }, a).timelineAdded).toBe(0);
    expect(convert({ chatMessages, acuExportedTables: chronicle('已回放') }, a).timelineAdded).toBe(1);
    expect(a.timeline.map(t => t.summary)).toEqual(['已回放']);
  }
});
