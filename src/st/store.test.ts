import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const format = 'starmap-tools-store';
const old = { updatedAt: '2026-01-01T00:00:00.000Z' };
const fresh = { updatedAt: '2026-01-02T00:00:00.000Z' };
let local: { cards: Record<string, typeof old>; deleted: object };
let save: () => void;
const persist = vi.fn();
const warn = vi.fn();
const read = vi.fn<() => Promise<Response>>();
const upload = vi.fn();

vi.mock('./st', () => ({
  settings: () => local,
  ctx: () => ({ getRequestHeaders: () => ({}), saveSettingsDebounced: persist }),
  onSaveSettings: (fn: () => void) => { save = fn; },
  toast: warn,
}));
vi.mock('../tools/diag', () => ({ toBase64Utf8: btoa }));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  local = { cards: { A: old }, deleted: {} };
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (url.startsWith('/user/files/starmap-tools.json?t=')) return read();
    expect(url).toBe('/api/files/upload');
    const body = JSON.parse(String(init.body));
    expect(body.name).toBe('starmap-tools.json');
    upload(JSON.parse(atob(body.data)));
    return new Response();
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  ['503', () => new Response(null, { status: 503 })],
  ['403', () => new Response(null, { status: 403 })],
  ['aborted', () => { throw new DOMException('Interrupted', 'AbortError'); }],
  ['broken JSON', () => new Response('{')],
  ['wrong format', () => Response.json({ format: 'other', data: {} })],
  ['unsupported version', () => Response.json({ format, version: 2, data: {} })],
  ['missing data', () => Response.json({ format })],
  ['invalid section', () => Response.json({ format, data: { cards: [] } })],
  ['invalid record', () => Response.json({ format, data: { cards: { A: null } } })],
  ['invalid deletion', () => Response.json({ format, data: {}, deleted: { cards: { A: 42 } } })],
  ['invalid global', () => Response.json({ format, data: {}, orbit: [] })],
] as const)('does not write either copy on %s', async (_, response) => {
  const { installStore } = await import('./store');
  read.mockImplementation(async () => response());
  expect(await installStore()).toBe(false);
  expect(read).toHaveBeenCalledOnce();
  expect(upload).not.toHaveBeenCalled();
  expect(persist).not.toHaveBeenCalled();
  expect(local).toEqual({ cards: { A: old }, deleted: {} });
  expect(warn).toHaveBeenCalledOnce();
});

it('debounces saves, retries unchanged local data and merges newer records and deletions after recovery', async () => {
  const { installStore, syncStore } = await import('./store');
  local.cards.B = old;
  local.cards.C = old;
  read.mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ format, data: { cards: { A: fresh } }, deleted: { cards: { B: fresh.updatedAt } } }));
  await installStore();
  expect(upload).toHaveBeenCalledOnce();
  expect(upload.mock.calls[0][0].data.cards).toEqual(local.cards);
  await syncStore();
  expect(upload).toHaveBeenCalledOnce();
  save();
  save();
  await vi.advanceTimersByTimeAsync(1199);
  expect(read).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(read).toHaveBeenCalledTimes(3);
  expect(upload).toHaveBeenCalledTimes(2);
  expect(local.cards).toEqual({ A: fresh, C: old });
  expect(upload.mock.calls[1][0].data.cards).toEqual(local.cards);
  expect(upload.mock.calls[1][0].deleted.cards).toEqual({ B: fresh.updatedAt });
  save();
  await vi.advanceTimersByTimeAsync(1200);
  expect(read).toHaveBeenCalledTimes(3);
});

it('queues one fresh read after an interrupted concurrent sync', async () => {
  const { syncStore } = await import('./store');
  read.mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ format, version: 1, data: { cards: { A: fresh } } }));
  await Promise.all([syncStore(), syncStore(), syncStore()]);
  expect(read).toHaveBeenCalledTimes(2);
  expect(upload).toHaveBeenCalledOnce();
  expect(upload.mock.calls[0][0].data.cards.A).toEqual(fresh);
});

it.each([false, true])('覆盖档案只替换七类，保留其他设置、备忘和删除记录，读取中导入=%s', async pending => {
  const { syncStore } = await import('./store');
  local.deleted = { cards: { A: fresh.updatedAt }, memos: { B: fresh.updatedAt } };
  read.mockResolvedValueOnce(Response.json({ format, data: { cards: { A: fresh }, profiles: { C: old }, memos: { important: fresh, B: old } },
    illust: { model: 'remote' }, deleted: { cards: { A: fresh.updatedAt }, memos: { C: fresh.updatedAt } } }));
  await Promise.all([pending && syncStore(), syncStore(true)]);
  expect(read).toHaveBeenCalledOnce();
  expect(upload).toHaveBeenCalledOnce();
  const snap = upload.mock.calls[0][0];
  expect(snap.data.cards).toEqual({ A: old });
  expect(snap.data.profiles).toEqual({});
  expect(snap.data.memos).toEqual({ important: fresh });
  expect(snap.illust.model).toBe('remote');
  expect(snap.deleted.memos.B).toBe(fresh.updatedAt);
  expect(snap.deleted.cards).toEqual({});
});

it('覆盖导入读失败不盲写，下次同步仍保留覆盖意图', async () => {
  const { syncStore } = await import('./store');
  read.mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ format, data: { cards: { A: fresh } }, tts: { voice: 'keep' } }));
  await syncStore(true);
  expect(upload).not.toHaveBeenCalled();
  await syncStore();
  expect(upload.mock.calls[0][0]).toMatchObject({ data: { cards: { A: old } }, tts: { voice: 'keep' } });
});

it('honors explicit overwrite during a pending read without merging old remote data', async () => {
  const { syncStore } = await import('./store');
  read.mockResolvedValueOnce(Response.json({ format, data: { cards: { A: fresh } }, deleted: {} }));
  await Promise.all([syncStore(), syncStore(true), syncStore()]);
  expect(read).toHaveBeenCalledOnce();
  expect(upload).toHaveBeenCalledOnce();
  expect(upload.mock.calls[0][0].data.cards).toEqual({ A: old });
  expect(persist).not.toHaveBeenCalled();
});
