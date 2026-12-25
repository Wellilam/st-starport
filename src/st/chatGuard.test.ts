import { afterEach, expect, it, vi } from 'vitest';

const current = { avatar: 'a.png', chat: 'demo', name: 'Test' };
const identity = { avatar_url: current.avatar, file_name: current.chat, ch_name: current.name };
const header = { chat_metadata: { integrity: 'stored' } };
const greeting = { name: 'Test', send_date: 'old', mes: 'hello' };
const disk = [header, greeting, { name: 'Test', send_date: 'later', mes: 'rest' }];
const fresh = { name: 'Test', send_date: 'new', mes: 'hello' };
const mvu = { ...fresh, variables: [{ stat_data: { score: 1 } }] };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

async function setup() {
  const error = vi.fn().mockReturnValue({ id: 'guard' });
  const clear = vi.fn();
  const host = vi.fn(async (url: string) => Response.json(url.endsWith('/get') ? disk : { ok: true }));
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('window', {
    fetch: host, toastr: { error, clear },
    SillyTavern: { getContext: () => ({ characters: [current], characterId: 0, getRequestHeaders: () => ({}) }) },
  });
  const { installChatGuard } = await import('./chatGuard');
  installChatGuard();
  const get = (extra = {}) => window.fetch('/api/chats/get', { method: 'POST', body: JSON.stringify({ ...identity, ...extra }) });
  const save = (chat: unknown[], extra = {}) => window.fetch('/api/chats/save', { method: 'POST', body: JSON.stringify({ ...identity, chat, ...extra }) });
  return { error, clear, host, get, save };
}

it.each([{ allow_not_found: true }, { avatar_url: 'b.png' }])('后台或同名异卡读取失败不干扰 MVU 保存 %j', async extra => {
  const { get, save, host, error } = await setup();
  host.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await get(extra);
  expect((await save([header, mvu])).ok).toBe(true);
  expect(host.mock.calls.map(([url]) => url)).toEqual(['/api/chats/get', '/api/chats/save']);
  expect(error).not.toHaveBeenCalled();
});

it('后台探测成功不能取消真正的打开失败，拒存返回非成功状态，实际保存成功后再清理提示', async () => {
  const { get, save, host, error, clear } = await setup();
  host.mockResolvedValueOnce(new Response('broken'));
  await get();
  await get({ allow_not_found: true });
  const blocked = await save([header, mvu]);
  expect(blocked.status).toBe(409);
  expect((await blocked.json()).error).toBe('starport_save_blocked');
  expect(error).toHaveBeenCalledTimes(1);
  expect(host.mock.calls.every(([url]) => url.endsWith('/get'))).toBe(true);
  await get();
  host.mockResolvedValueOnce(new Response(null, { status: 503 }));
  expect((await save(disk)).ok).toBe(false);
  expect(clear).not.toHaveBeenCalled();
  await save(disk, { avatar_url: 'b.png' });
  expect(clear).not.toHaveBeenCalled();
  await save(disk);
  expect(clear).toHaveBeenCalledExactlyOnceWith({ id: 'guard' }, { force: true });
});

it('先前请求晚到的成功不能解开后一次失败的保护', async () => {
  const { get, save, host } = await setup();
  let resolve!: (r: Response) => void;
  host.mockReturnValueOnce(new Promise(r => { resolve = r; })).mockResolvedValueOnce(new Response(null, { status: 502 }));
  const previous = get();
  await get();
  resolve(Response.json(disk));
  await previous;
  expect((await save([header, mvu])).ok).toBe(false);
  expect(host.mock.calls.every(([url]) => url.endsWith('/get'))).toBe(true);
});

it('先前请求晚到的失败不会污染新一轮已加载的聊天', async () => {
  const { get, save, host } = await setup();
  let resolve!: (r: Response) => void;
  host.mockReturnValueOnce(new Promise(r => { resolve = r; }));
  const previous = get();
  await get();
  resolve(new Response(null, { status: 502 }));
  await previous;
  await save([header, mvu]);
  expect(host.mock.calls.map(([url]) => url)).toEqual(['/api/chats/get', '/api/chats/get', '/api/chats/save']);
});

it('开场白覆盖被拦后，继续追加消息或写入变量也不能覆盖长档', async () => {
  const { save, host, error } = await setup();
  expect((await save([{ chat_metadata: {} }, mvu])).ok).toBe(false);
  expect((await save([header, mvu, { ...fresh, mes: 'next' }])).ok).toBe(false);
  expect(host.mock.calls.every(([url]) => url.endsWith('/get'))).toBe(true);
  expect(error).toHaveBeenCalledTimes(1);
});

it('磁盘复核不可用时不声称文件损坏，不放行压缩保存，也不隐藏其他扩展的提醒', async () => {
  const { get, host, error, clear, save } = await setup();
  error.mockReturnValue(undefined);
  host.mockRejectedValueOnce(new Error('offline'));
  await expect(get()).rejects.toThrow('offline');
  host.mockResolvedValueOnce(new Response(null, { status: 500 }));
  const body = await new Response(new Blob([JSON.stringify({ ...identity, chat: [header, mvu] })]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  const r = await window.fetch('/api/chats/save', { method: 'POST', body, headers: { 'Content-Encoding': 'gzip' } });
  expect(r.ok).toBe(false);
  expect(error.mock.calls[0][0]).toContain('无法核对');
  expect(host.mock.calls.every(([url]) => url.endsWith('/get'))).toBe(true);
  await get();
  await save(disk);
  expect(clear).not.toHaveBeenCalled();
});
