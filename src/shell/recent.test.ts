import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function setup(count = 60) {
  vi.useFakeTimers();
  const { shellActive } = await import('../ui/views');
  const recent = await import('./recent');
  const events: Record<string, () => void> = {};
  const characters = [{ avatar: 'a.png', name: 'A' }];
  const pin = { avatar: 'a.png', file_name: '0.jsonl' };
  const context = {
    characters, groups: [] as { id: string; name: string }[], getThumbnailUrl: () => '', getRequestHeaders: () => ({ 'X-CSRF-Token': 'test' }),
    accountStorage: { getItem: () => JSON.stringify({ 'char_a.png_0.jsonl': pin }) },
    eventTypes: {
      APP_READY: 'ready', CHARACTER_PAGE_LOADED: 'page', GROUP_UPDATED: 'group', CHAT_CHANGED: 'change',
      CHAT_RENAMED: 'rename', GROUP_CHAT_CREATED: 'created', MESSAGE_RECEIVED: 'received',
    },
    eventSource: { on: (name: string, fn: () => void) => { events[name] = fn; } },
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context } });
  const rows = Array.from({ length: count }, (_, i) => ({ avatar: 'a.png', file_name: i + '.jsonl', last_mes: i }));
  // 模拟百宝库接管标准 fetch 后按 max 和置顶数量返回数组。
  const fetch = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    return Response.json(rows.slice(0, body.max + body.pinned.length));
  });
  vi.stubGlobal('fetch', fetch);
  shellActive.value = true;
  recent.installRecentWatch();
  return { recent, fetch, events, characters, rows, pin, groups: context.groups };
}

it('首次读取失败后宿主就绪补刷一次，连续通知不重复请求', async () => {
  const { recent, fetch, events } = await setup(3);
  fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(50);
  expect(fetch).toHaveBeenCalledTimes(1);
  events.ready(); events.page(); events.change();
  await vi.advanceTimersByTimeAsync(50);
  expect(recent.recentChats.value).toHaveLength(3);
  await vi.advanceTimersByTimeAsync(3000);
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('宿主已就绪时连续失败最多自动补一次，隐藏后不再请求', async () => {
  const { recent, fetch } = await setup();
  fetch.mockImplementation(async () => new Response(null, { status: 503 }));
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(10000);
  expect(fetch).toHaveBeenCalledTimes(2);
  recent.setRecentVisible(false);
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(50);
  recent.setRecentVisible(false);
  await vi.advanceTimersByTimeAsync(3000);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('群聊首条消息之后切换聊天并创建存档，补刷一次显示新群聊', async () => {
  const { recent, fetch, events, groups, rows } = await setup(2);
  groups.push({ id: 'g', name: 'Group' });
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(10);
  fetch.mockResolvedValueOnce(Response.json([{ group: 'g', file_name: 'new.jsonl' }, ...rows]));
  events.group(); events.received(); events.change(); events.created();
  await vi.advanceTimersByTimeAsync(3000);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(recent.recentChats.value.some(r => r.group === 'g' && r.chatId === 'new')).toBe(true);
});

it('慢请求期间及完成后的宿主就绪事件共用首屏，置顶和请求头保留', async () => {
  const { recent, fetch, events, rows, pin } = await setup();
  let resolve!: (res: Response) => void;
  fetch.mockImplementationOnce(() => new Promise<Response>(r => { resolve = r; }));
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(1);
  events.ready(); events.page(); events.change();
  await vi.advanceTimersByTimeAsync(600);
  expect(fetch).toHaveBeenCalledTimes(1);
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('/api/chats/recent');
  expect(init.headers).toEqual({ 'X-CSRF-Token': 'test' });
  expect(JSON.parse(String(init.body))).toEqual({ max: 41, pinned: [pin] });
  resolve(Response.json(rows.slice(0, 42)));
  await vi.advanceTimersByTimeAsync(6000);
  events.page(); events.ready(); events.group();
  await vi.advanceTimersByTimeAsync(600);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(recent.recentChats.value[0].pinned).toBe(true);
  expect(recent.recentHasMore.value).toBe(true);
});

it('搜索和显示更多共用一次扩展读取，保留较早的聊天', async () => {
  const { recent, fetch } = await setup();
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(1);
  recent.requestAllRecent();
  recent.setRecentVisible(true, true);
  await vi.advanceTimersByTimeAsync(10);
  expect(fetch.mock.calls.map(([, init]) => JSON.parse(String(init.body)).max)).toEqual([41, 200]);
  expect(recent.recentChats.value).toHaveLength(60);
  expect(recent.recentHasMore.value).toBe(false);
});

it('短列表等待角色目录时不重发，切到搜索也不补取', async () => {
  const { recent, fetch, events, characters } = await setup(2);
  const a = characters.pop()!;
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(5);
  events.ready();
  await vi.advanceTimersByTimeAsync(500);
  expect(recent.recentLoading.value).toBe(true);
  characters.push(a);
  events.page();
  recent.setRecentVisible(true, true);
  await vi.advanceTimersByTimeAsync(500);
  expect(recent.recentChats.value).toHaveLength(2);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('读取期间的真实存档变更合并补刷，隐藏时推迟到重新打开', async () => {
  const { recent, fetch, events } = await setup();
  let resolve!: (res: Response) => void;
  fetch.mockImplementationOnce(() => new Promise<Response>(r => { resolve = r; }));
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(1);
  events.rename(); events.rename();
  await vi.advanceTimersByTimeAsync(500);
  expect(fetch).toHaveBeenCalledTimes(1);
  resolve(Response.json([]));
  await vi.advanceTimersByTimeAsync(500);
  expect(fetch).toHaveBeenCalledTimes(2);
  recent.setRecentVisible(false);
  events.rename();
  await vi.advanceTimersByTimeAsync(500);
  expect(fetch).toHaveBeenCalledTimes(2);
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(10);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('角色与群聊分批加载时从原响应补齐，不重读接口', async () => {
  const { recent, fetch, events, characters, groups } = await setup(2);
  const a = characters.pop()!;
  fetch.mockResolvedValueOnce(Response.json([
    { avatar: a.avatar, file_name: 'a.jsonl' },
    { group: 'g', file_name: 'b.jsonl' },
  ]));

  groups.push({ id: 'g', name: 'group' });
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(10);
  expect(recent.recentChats.value).toHaveLength(1);
  characters.push(a);
  events.page();
  expect(recent.recentChats.value).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(500);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('首屏未完成时进入搜索，串行补取一次，搜索期间切换可见性不再排队', async () => {
  const { recent, fetch, rows } = await setup();
  let resolve!: (res: Response) => void;
  fetch.mockImplementationOnce(() => new Promise<Response>(r => { resolve = r; }));
  recent.setRecentVisible(true);
  await vi.advanceTimersByTimeAsync(1);
  recent.setRecentVisible(true, true);
  expect(fetch).toHaveBeenCalledTimes(1);
  let finish!: (res: Response) => void;
  fetch.mockImplementationOnce(() => new Promise<Response>(r => { finish = r; }));
  resolve(Response.json(rows.slice(0, 42)));
  await vi.advanceTimersByTimeAsync(10);
  recent.setRecentVisible(false);
  recent.setRecentVisible(true, true);
  finish(Response.json(rows));
  await vi.advanceTimersByTimeAsync(500);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(recent.recentChats.value).toHaveLength(60);
});
