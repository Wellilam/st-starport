import { afterEach, expect, it, vi } from 'vitest';
import { buildStarMemFileName, normalizeStarMemConfig, type StarMemArchive } from '../../core/starmem';
import { settings } from '../../st/st';
import { idbDel, idbGet, idbSet } from '../studio/idb';
import {
  currentStarMemChatKey, importLegacyPluginMemoriesNow, loadCurrentChatStarMemArchive,
  previewLegacyPluginMemories, rollbackCurrentStarMemFloor, starMemActiveArchive,
} from './engine';

vi.mock('../studio/idb', () => ({ idbSet: vi.fn(), idbGet: vi.fn(), idbDel: vi.fn() }));
afterEach(() => {
  starMemActiveArchive.value = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const tables = (tail: string) => ({
  sheet_summary: { name: '纪要表', uid: 'sheet_summary', content: [
    ['row_id', '编码索引', '时间跨度', '概览', '纪要', '重要对话', '召回标签'],
    ['1', 'AM0001', '上午', '概览', '前'.repeat(478) + tail, '', '概念:线索' + tail],
  ] },
  sheet_people: { name: '重要角色表', content: [['row_id', '姓名', '身份', '经历'], ['1', '小叶', '司机', '见到' + tail]] },
});

function setup() {
  const db = new Map<string, unknown>();
  vi.mocked(idbGet).mockImplementation(async key => structuredClone(db.get(key)));
  vi.mocked(idbSet).mockImplementation(async (key, value, guard) => {
    guard?.(db.get(key));
    db.set(key, structuredClone(value));
  });
  vi.mocked(idbDel).mockImplementation(async (key, guard) => { if (!guard || guard(db.get(key))) db.delete(key); });
  const files = new Map<string, StarMemArchive>();
  const uploads: string[] = [];
  let delayUpload: Promise<void> | undefined;
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/files/upload') {
      await delayUpload;
      const { name, data } = JSON.parse(String(init?.body));
      const archive = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data), c => c.charCodeAt(0))));
      expect(name).toBe(buildStarMemFileName(archive.chatKey));
      files.set(name, archive);
      uploads.push(archive.chatKey);
      return Response.json({ path: name });
    }
    const name = /^\/user\/files\/([^?]+)/.exec(url)?.[1];
    if (!name) throw new Error('意外请求 ' + url);
    return files.has(name) ? Response.json(files.get(name)) : new Response(null, { status: 404 });
  }));

  const host = {
    characterId: 0, characters: [{ avatar: 'lin.png', name: '小林' }, { avatar: 'xu.png', name: '小徐' }],
    chatId: '一本', getCurrentChatId: () => host.chatId, name1: '玩家',
    chat: [] as Record<string, unknown>[], extensionSettings: {}, chatCompletionSettings: {},
    setExtensionPrompt: vi.fn(), getRequestHeaders: () => ({}), generateRaw: vi.fn(),
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => host } });
  vi.stubGlobal('document', { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null });
  settings().starMem = normalizeStarMemConfig({ enabled: true, recordEngine: 'scribe', triggerMode: 'manual',
    autoHideOldFloors: false, autoDream: false, algoRecallEnabled: false, vectorEnabled: false });
  const cases = [
    { character: 0, chat: '一本', tail: '甲档', key: 'char:lin.png::一本' },
    { character: 0, chat: '二本', tail: '乙档', key: 'char:lin.png::二本' },
    { character: 1, chat: '一本', tail: '丙档', key: 'char:xu.png::一本' },
  ];
  let exported: unknown;
  const api = {
    getTableHistoryContext: vi.fn(() => ({ chatId: host.chatId, characterId: host.characterId, groupId: null, isolationKey: '' })),
    exportTableAsJson: vi.fn(() => exported), importTableAsJson: vi.fn(),
  };
  vi.stubGlobal('AutoCardUpdaterAPI', api);
  async function open(index: number) {
    const { character, chat, tail, key } = cases[index];
    host.characterId = character;
    host.chatId = chat;
    const source = tables(tail);
    exported = index === 0 ? source : index === 1 ? {} : JSON.stringify(source);
    host.chat = [{ mes: '开场' }, { mes: '记录', TavernDB_ACU_IndependentData: source }];
    expect(currentStarMemChatKey()).toBe(key);
    const archive = await loadCurrentChatStarMemArchive();
    expect(archive?.chatKey).toBe(key);
    return archive!;
  }
  return { api, db, files, uploads, host, cases, open,
    get exported() { return exported; }, set exported(value: unknown) { exported = value; },
    set delayUpload(value: Promise<void>) { delayUpload = value; } };
}

it('预览零写入，实时、离线三档交叉保存重载，重复接管不替换快照，可独立撤销', async () => {
  const env = setup();
  const { api, uploads, host, cases, open } = env;
  const snapshots: string[] = [];
  let stale: unknown;
  for (const index of [0, 1, 2]) {
    const archive = await open(index);
    if (index === 0) stale = env.exported;
    if (index === 1) env.exported = stale; // 宿主身份已换，数据库仍返回上一档的共享对象，改读当前离线表。
    const original = structuredClone({ archive, chat: host.chat, exported: env.exported });
    vi.mocked(idbSet).mockClear();
    expect(previewLegacyPluginMemories()).toMatchObject({ timelineAdded: 1, charactersAdded: 1 });
    expect(idbSet).not.toHaveBeenCalled();
    expect({ archive, chat: host.chat, exported: env.exported }).toEqual(original);
    expect(await importLegacyPluginMemoriesNow()).toMatchObject({ timelineAdded: 1, charactersAdded: 1 });
    expect(host.chat).toEqual(original.chat);
    expect(env.exported).toEqual(original.exported);
    const snapshot = starMemActiveArchive.value!.snapshots[0];
    expect(snapshot.state.timeline).toEqual([]);
    snapshots.push(snapshot.id!);
  }
  expect(uploads).toEqual(cases.map(c => c.key));
  for (const index of [1, 0, 2, 0]) {
    const archive = await open(index);
    const { tail } = cases[index];
    expect(archive.timeline.map(t => t.summary)).toEqual(['前'.repeat(478) + tail]);
    expect(archive.timeline[0].cues).toEqual(['线索' + tail]);
    expect(archive.characters['小叶'].memories.map(m => m.detail)).toEqual(['见到' + tail]);
    vi.mocked(idbSet).mockClear();
    expect((await importLegacyPluginMemoriesNow())?.timelineAdded).toBe(0);
    expect(idbSet).not.toHaveBeenCalled();
    expect(starMemActiveArchive.value!.snapshots.map(s => s.id)).toEqual([snapshots[index]]);
  }
  expect(uploads).toHaveLength(3);
  expect(await rollbackCurrentStarMemFloor(snapshots[0])).toBe(true);
  expect((await open(0)).timeline).toEqual([]);
  expect((await open(1)).timeline[0].summary.endsWith('乙档')).toBe(true);
  expect((await open(2)).timeline[0].summary.endsWith('丙档')).toBe(true);
  await open(0);
  const currentTable = host.chat[1].TavernDB_ACU_IndependentData;
  delete host.chat[1].TavernDB_ACU_IndependentData;
  for (const prev of [cases[1], cases[2]]) {
    api.getTableHistoryContext.mockReturnValueOnce({ chatId: prev.chat, characterId: prev.character, groupId: null, isolationKey: '' });
    expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  }
  host.chat[1].TavernDB_ACU_IndependentData = currentTable;
  // 甲档的文件请求还在等待时打开丙档，迟到的回执不能替换当前档案。
  let release!: () => void;
  env.delayUpload = new Promise(resolve => { release = resolve; });
  vi.mocked(fetch).mockClear();
  const pending = importLegacyPluginMemoriesNow();
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/files/upload', expect.anything()));
  const other = await open(2);
  release();
  expect((await pending)?.timelineAdded).toBe(1);
  expect(starMemActiveArchive.value).toBe(other);
  expect(uploads.at(-1)).toBe(cases[0].key);
  expect((await open(0)).timeline[0].summary.endsWith('甲档')).toBe(true);
  expect(api.importTableAsJson).not.toHaveBeenCalled();
  expect(host.generateRaw).not.toHaveBeenCalled();
});

it.each(['克隆对象', '旧版字符串', '读上下文抛错', '导出抛错', 'JSON 损坏', '无接口'])(
  '首次打开乙档，%s 不会把全局甲档数据写入本地、服务端或快照', async mode => {
    const env = setup();
    const { api, files, db, host, uploads, cases } = env;
    await env.open(1);
    const original = structuredClone(host.chat);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    env.exported = structuredClone(tables('甲档'));
    if (mode === '旧版字符串') {
      Reflect.deleteProperty(api, 'getTableHistoryContext');
      env.exported = JSON.stringify(env.exported);
    }
    if (mode === '读上下文抛错') api.getTableHistoryContext.mockImplementation(() => { throw Error('不应透出的私密片段'); });
    if (mode === '导出抛错') api.exportTableAsJson.mockImplementation(() => { throw Error('不应透出的私密片段'); });
    if (mode === 'JSON 损坏') env.exported = '{"sheet_summary":';
    if (mode === '无接口') vi.stubGlobal('AutoCardUpdaterAPI', undefined);
    vi.mocked(idbSet).mockClear();
    expect(previewLegacyPluginMemories()).toMatchObject({ timelineAdded: 1, charactersAdded: 1 });
    expect(idbSet).not.toHaveBeenCalled();
    if (mode.includes('抛错') || mode === 'JSON 损坏') {
      expect(warn).toHaveBeenCalled();
      expect(warn.mock.calls.flat().join(' ')).not.toContain('私密片段');
    }
    await importLegacyPluginMemoriesNow();
    const file = buildStarMemFileName(cases[1].key);
    for (const saved of [files.get(file), db.get('stm_starmem_v1:' + file) as StarMemArchive, starMemActiveArchive.value]) {
      expect(saved?.chatKey).toBe(cases[1].key);
      expect(saved?.timeline.map(t => t.summary)).toEqual(['前'.repeat(478) + '乙档']);
      expect(saved?.characters['小叶'].memories.map(m => m.detail)).toEqual(['见到乙档']);
      expect(JSON.stringify(saved)).not.toContain('甲档');
    }
    await importLegacyPluginMemoriesNow();
    expect(uploads).toEqual([cases[1].key]);
    expect(host.chat).toEqual(original);
    expect(api.importTableAsJson).not.toHaveBeenCalled();
  });

it.each([1, 2])('仅预览甲档后，目标档 %i 拒绝键序变化的孤表，接受有本档证据的导出', async dest => {
  const env = setup();
  await env.open(0);
  const a = tables('甲档');
  env.exported = JSON.stringify(a);
  if (dest === 1) Reflect.deleteProperty(env.api, 'getTableHistoryContext');
  expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
  await env.open(dest);
  delete env.host.chat[1].TavernDB_ACU_IndependentData;
  env.exported = JSON.stringify({ sheet_people: a.sheet_people, sheet_summary: a.sheet_summary }, null, 2);
  vi.mocked(idbSet).mockClear();
  expect(previewLegacyPluginMemories()).toMatchObject({ timelineAdded: 0, charactersAdded: 0 });
  await importLegacyPluginMemoriesNow();
  expect(idbSet).not.toHaveBeenCalled();
  expect(env.uploads).toEqual([]);
  const { tail, key } = env.cases[dest];
  env.exported = JSON.stringify(tables(tail));
  expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  env.host.chat[1].TavernDB_ACU_Data = tables(tail);
  expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
  await importLegacyPluginMemoriesNow();
  expect(env.files.get(buildStarMemFileName(key))?.timeline[0].summary.slice(-2)).toBe(tail);
  expect(env.uploads).toEqual([key]);
});

it.each(['预览回调', '确认回调', '确认前切档', '排队中切回', '预览后替换同楼'])('%s 时取消原接管，零写入', async mode => {
  const env = setup();
  const b = await env.open(1);
  const switchChat = () => {
    env.host.chatId = '一本';
    env.host.characterId = 1;
    env.host.chat = [{}, { TavernDB_ACU_IndependentData: tables('丙档') }];
    return JSON.stringify(tables('丙档'));
  };
  vi.mocked(idbSet).mockClear();
  if (mode === '预览回调') {
    env.api.exportTableAsJson.mockImplementationOnce(switchChat);
    expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  } else {
    expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
    if (mode === '确认回调') env.api.exportTableAsJson.mockImplementationOnce(switchChat);
    if (mode === '确认前切档') await env.open(2);
    if (mode === '预览后替换同楼') env.host.chat[1].TavernDB_ACU_IndependentData = tables('新行');
    const pending = importLegacyPluginMemoriesNow();
    if (mode === '排队中切回') { await env.open(2); await env.open(1); }
    await pending;
  }
  expect(b.snapshots).toEqual([]);
  expect(idbSet).not.toHaveBeenCalled();
  expect(env.uploads).toEqual([]);
});

it.each(['冷启动', '冷启动无上下文', '切换', '切换无上下文'])('%s，未见过的全局孤表不能证明归属', async mode => {
  const env = setup();
  if (mode.startsWith('切换')) await env.open(0);
  if (mode.endsWith('无上下文')) Reflect.deleteProperty(env.api, 'getTableHistoryContext');
  await env.open(1);
  delete env.host.chat[1].TavernDB_ACU_IndependentData;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  env.exported = JSON.stringify(tables('甲新' + mode));
  vi.mocked(idbSet).mockClear();
  expect(previewLegacyPluginMemories()).toMatchObject({ timelineAdded: 0, charactersAdded: 0, detectedPlugins: [] });
  await importLegacyPluginMemoriesNow();
  expect(warn.mock.calls.flat().join(' ')).toContain('无法核实');
  expect(idbSet).not.toHaveBeenCalled();
  expect(env.uploads).toEqual([]);
  expect(env.files.size).toBe(0);
  expect(starMemActiveArchive.value?.timeline).toEqual([]);
  expect(starMemActiveArchive.value?.characters).toEqual({});
});

it('确认框等待期间的被动重预览不能覆盖先前确认对象', async () => {
  const env = setup();
  await env.open(1);
  expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
  env.host.chat[1].TavernDB_ACU_IndependentData = tables('替换');
  expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
  await importLegacyPluginMemoriesNow();
  expect(env.uploads).toEqual([]);
  expect(previewLegacyPluginMemories().timelineAdded).toBe(1);
  await importLegacyPluginMemoriesNow();
  expect(env.uploads).toEqual([env.cases[1].key]);
});

it.each(['成功', '不一致', '失败', '切档', '无回放接口'])('V2 本档历史回放%s，核对异步结果再写入', async mode => {
  const env = setup();
  await env.open(1);
  delete env.host.chat[1].TavernDB_ACU_IndependentData;
  env.host.chat[1].TavernDB_ACU_IsolatedData = { '': { storageFrame: { version: 2 } } };
  env.exported = tables('实时');
  const replay = vi.fn(async () => {
    if (mode === '切档') await env.open(2);
    if (mode === '失败') throw Error('内部细节');
    return { success: true, snapshots: [{ messageIndex: 1, data: tables(mode === '不一致' ? '另档' : '实时') }] };
  });
  if (mode !== '无回放接口') Object.assign(env.api, { exportTableSnapshotsAtMessages: replay });
  if (mode === '成功') {
    expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
    await vi.waitFor(() => expect(previewLegacyPluginMemories().timelineAdded).toBe(1));
    expect(env.uploads).toEqual([]);
  }
  await importLegacyPluginMemoriesNow();
  if (mode !== '无回放接口') expect(replay).toHaveBeenCalledWith([1]);
  expect(env.uploads).toEqual(mode === '成功' ? [env.cases[1].key] : []);
  expect(starMemActiveArchive.value?.timeline.length).toBe(mode === '成功' ? 1 : 0);
});

it('首访无消息整表时核对当前零层分支，拒绝没有对应快照的全局表', async () => {
  const env = setup();
  await env.open(1);
  delete env.host.chat[1].TavernDB_ACU_IndependentData;
  const readTable = vi.fn(async () => ({ ok: true, value: { tableData: tables('分支') } }));
  Object.assign(env.api, { zeroLayer: { readTable } });
  env.exported = tables('错档');
  expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  await importLegacyPluginMemoriesNow();
  expect(env.uploads).toEqual([]);
  env.exported = tables('分支');
  await vi.waitFor(() => expect(previewLegacyPluginMemories().timelineAdded).toBe(1));
  await importLegacyPluginMemoriesNow();
  expect(readTable).toHaveBeenCalledWith({ version: 1 });
  expect(env.uploads).toEqual([env.cases[1].key]);
});

it.each(['V2', '零层'])('%s 核验临时失败不自旋，同档同表再次预览可重试，确认时换源取消写入', async kind => {
  const env = setup();
  await env.open(1);
  const msg = env.host.chat[1];
  delete msg.TavernDB_ACU_IndependentData;
  const v2 = kind === 'V2';
  if (v2) msg.TavernDB_ACU_IsolatedData = { '': { storageFrame: { version: 2 } } };
  env.exported = JSON.stringify(tables('乙档'));
  let data = tables('乙档');
  const read = vi.fn(async () => v2
    ? { success: true, snapshots: [{ messageIndex: 1, data }] }
    : { ok: true, value: { tableData: data } }).mockRejectedValueOnce(Error('临时失败'));
  Object.assign(env.api, v2 ? { exportTableSnapshotsAtMessages: read } : { zeroLayer: { readTable: read } });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  expect(previewLegacyPluginMemories().timelineAdded).toBe(0);
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(read).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledTimes(1);
  await vi.waitFor(() => expect(previewLegacyPluginMemories().timelineAdded).toBe(1));
  expect(read).toHaveBeenCalledTimes(2);
  data = tables('甲档');
  await importLegacyPluginMemoriesNow();
  expect(read).toHaveBeenCalledTimes(3);
  expect(env.uploads).toEqual([]);
  expect(starMemActiveArchive.value?.snapshots).toEqual([]);
});
