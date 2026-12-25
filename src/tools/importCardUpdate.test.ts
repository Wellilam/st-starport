import { afterEach, expect, it, vi } from 'vitest';
import { applyCardUpdate, cardChanges, previewCardUpdate } from './importCardUpdate';
import { DEFAULT_BLANK_CARD_PNG_BYTES, embedCardChunksIntoPng } from '../core/xingzhuan/pngCardCodec';

const host = vi.hoisted(() => ({ ctx: vi.fn(), invalidate: vi.fn() }));
vi.mock('../st/st', () => ({ ctx: host.ctx }));
vi.mock('./cards/worldOwners', () => ({ invalidateWorldOwners: host.invalidate }));
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

const entry = (id: number, comment: string) => ({ id, comment, keys: [comment], content: id + comment, enabled: false, extensions: { extra: 1 } });
const local = {
  name: '甲', first_mes: '你好', description: '旧描述', scenario: '本地场景', alternate_greetings: ['晚安'],
  extensions: { world: '', fav: true, regex_scripts: ['旧'], tavern_helper: { scripts: ['旧'] } },
  character_book: { name: '原卡书', custom: true, entries: [entry(0, '镇')] },
};
const incoming = {
  name: '甲', description: '新描述', first_mes: '早上好', scenario: '', alternate_greetings: ['晚安', '早安', ' 早安 ', '你好'],
  extensions: { world: '改绑', fav: false, regex_scripts: ['新'], tavern_helper: { scripts: ['新'] } },
  character_book: { name: '新版', entries: [entry(0, '变更'), entry(1, '镇'), entry(2, '码头')] },
};

function setup() {
  const card = { avatar: '甲.png', chat: '正在聊天', fav: true, data: structuredClone(local) };
  const c = { characters: [card], characterId: 0, getRequestHeaders: vi.fn(), eventTypes: {} };
  host.ctx.mockReturnValue(c);
  const fetch = vi.fn(async (url: string, _init: RequestInit) => url.endsWith('/get') ? Response.json(card) : new Response());
  vi.stubGlobal('fetch', fetch);
  const file = new File([JSON.stringify({ data: incoming })], '新版.json');
  return { card, file, fetch };
}

it('同编号、同名、编号缺失或重复的卡内书条目不追加，格式异常只能保留本地', () => {
  const rows = cardChanges(local, { character_book: { entries: [
    ...incoming.character_book.entries, entry(3, '星'), entry(3, '月'), { keys: [], content: '无标识' },
  ] } }, false);
  expect(rows.filter(r => r.entry).map(r => r.entry)).toEqual([entry(2, '码头')]);
  expect(rows.at(-1)?.blocked).toBe(true);
  expect(cardChanges(local, { character_book: { entries: {} }, alternate_greetings: [{}] }, false).every(r => r.blocked)).toBe(true);
});

it('绑定外部书时不提供会被宿主重建覆盖的卡内书更新，其他字段仍可选', async () => {
  const { file, card, fetch } = setup();
  card.data.extensions.world = '公用';
  const update = await previewCardUpdate(file, card.avatar);
  expect(update.rows.some(r => r.entry)).toBe(false);
  expect(update.rows.find(r => r.label === '卡内世界书')).toMatchObject({ blocked: true, detail: expect.stringContaining('外部世界书') });
  update.selected.add(update.rows.findIndex(r => r.field === 'description'));
  await applyCardUpdate(file, card.avatar, update);
  expect(JSON.parse(String(fetch.mock.calls[2][1].body)).data).toEqual({ description: '新描述' });
  expect(card.data.extensions.world).toBe('公用');
  expect(card.data.character_book).toEqual(local.character_book);
  expect(host.invalidate).not.toHaveBeenCalled();
});

it('按项合并只传选中字段，追加去重后的开场白和卡内书，不动聊天、收藏、外部书、正则和脚本', async () => {
  const { file, card, fetch } = setup();
  const update = await previewCardUpdate(file, card.avatar);
  expect(update.selected.size).toBe(0);
  expect(update.rows.filter(r => r.greeting)).toHaveLength(1);
  expect(update.rows.find(r => r.field === 'scenario')?.detail).toContain('清空');
  update.rows.forEach((r, i) => { if (r.field === 'description' || r.entry || r.greeting) update.selected.add(i); });
  await applyCardUpdate(file, card.avatar, update);
  const data = { description: '新描述', alternate_greetings: ['晚安', '早安'],
    character_book: { ...local.character_book, entries: [entry(0, '镇'), entry(2, '码头')] } };
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/characters/get', '/api/characters/get', '/api/characters/merge-attributes']);
  expect(JSON.parse(String(fetch.mock.calls[2][1].body))).toEqual({ avatar: card.avatar, description: '新描述', data });
  expect(card).toMatchObject({ chat: '正在聊天', fav: true, data: { ...local, ...data } });
  expect(host.invalidate).toHaveBeenCalledOnce();
});

it.each(['甲.png', '乙.png', '未保存'])('再次原生保存前只同步同一张卡的所选字段和卡内书 · %s', async mode => {
  const { card, fetch } = setup();
  const file = new File([JSON.stringify({ data: { ...incoming, personality: '新性格' } })], '新版.json');
  const personality = { value: mode === '未保存' ? mode : '' };
  const form = {
    avatar_url: { value: mode === '乙.png' ? mode : card.avatar },
    description: { value: local.description },
    scenario: { value: '编辑中的场景' },
    json_data: { value: JSON.stringify({ data: local }) },
  };
  const editor = {
    elements: { namedItem: (name: string) => name === 'personality' ? personality : form[name as keyof typeof form] },
    querySelector: (selector: string) => form[selector.split('"')[1] as keyof typeof form],
  };
  vi.stubGlobal('document', { querySelector: () => editor, getElementById: () => null });
  const update = await previewCardUpdate(file, card.avatar);
  update.rows.forEach((r, i) => { if (r.field === 'description' || r.field === 'personality' || r.entry) update.selected.add(i); });
  if (mode === '未保存') {
    await expect(applyCardUpdate(file, card.avatar, update)).rejects.toThrow('未保存');
    expect(fetch).toHaveBeenCalledTimes(2);
    return;
  }
  await applyCardUpdate(file, card.avatar, update);
  expect(form.description.value).toBe(mode === '甲.png' ? incoming.description : local.description);
  expect(personality.value).toBe(mode === '甲.png' ? '新性格' : '');
  expect(form.scenario.value).toBe('编辑中的场景');
  expect(JSON.parse(form.json_data.value).data.character_book.entries).toHaveLength(mode === '甲.png' ? 2 : 1);
});

it('重新读取时目标已编辑则停止，不能用旧数组回盖新开场白', async () => {
  const { file, card, fetch } = setup();
  const update = await previewCardUpdate(file, card.avatar);
  update.selected.add(0);
  card.data.alternate_greetings.push('新写的');
  await expect(applyCardUpdate(file, card.avatar, update)).rejects.toThrow('已变化');
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('PNG 只选封面只走专用头像接口，不触发整卡导入', async () => {
  const { card, fetch } = setup();
  const png = embedCardChunksIntoPng(DEFAULT_BLANK_CARD_PNG_BYTES, { data: incoming });
  const file = new File([Uint8Array.from(png)], '甲.png', { type: 'image/png' });
  const update = await previewCardUpdate(file, card.avatar);
  update.selected.add(update.rows.findIndex(r => r.cover));
  await applyCardUpdate(file, card.avatar, update);
  expect(fetch).toHaveBeenCalledTimes(3);
  const [url, init] = fetch.mock.calls[2];
  expect(url).toBe('/api/characters/edit-avatar');
  expect((init.body as FormData).get('avatar_url')).toBe('甲.png');
  expect((init.body as FormData).get('avatar')).toBe(file);
  expect(card.data).toEqual(local);
});

it('字段写入失败后不再换封面', async () => {
  const { card, file, fetch } = setup();
  const update = await previewCardUpdate(file, card.avatar);
  update.rows.push({ cover: true, label: '封面' });
  update.selected = new Set([0, update.rows.length - 1]);
  fetch.mockResolvedValueOnce(Response.json(card)).mockResolvedValueOnce(new Response('', { status: 400 }));
  await expect(applyCardUpdate(file, card.avatar, update)).rejects.toThrow('400');
  expect(fetch).toHaveBeenCalledTimes(3);
  expect(card.data).toEqual(local);
});
