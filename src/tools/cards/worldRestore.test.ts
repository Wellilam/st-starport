import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readBackup, restoreBackup } from './worldRestore';

const host = vi.hoisted(() => ({
  confirm: vi.fn(), backup: vi.fn(), flush: vi.fn(), save: vi.fn(), refresh: vi.fn(), clear: vi.fn(),
}));
vi.mock('../../st/st', () => ({
  ctx: () => ({ getRequestHeaders: () => ({}) }), confirmText: host.confirm, flushSettingsNow: host.flush,
  loaded: { worldInfo: { saveWorldInfo: host.save, updateWorldInfoList: host.refresh, worldInfoCache: {delete: host.clear} } },
}));
vi.mock('./cards', () => ({ backupWorld: host.backup }));
vi.mock('./worldOwners', () => ({ invalidateWorldOwners: vi.fn() }));
const ref = {world:'月', file:'stn-world-backup-old.json'};
const old = {entries:{0:{content:'旧版'}}, extensions:{a:1}};
const live = {entries:{0:{content:'当前'}}};
let book: object | null;
let file: object;
beforeEach(() => {
  vi.resetAllMocks();
  book = live;
  file = {...old, stnBackupOf:'月'};
  host.confirm.mockResolvedValue(true);
  host.backup.mockResolvedValue('stn-world-backup-new.json');
  host.save.mockImplementation((_name, data) => { book = data; });
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.endsWith('/list')) return Response.json(book ? [{file_id:'月'}] : []);
    if (url.endsWith('/get')) return Response.json({value:book});
    if (url.endsWith('new.json')) return Response.json({...live, stnBackupOf:'月'});
    if (url.endsWith(ref.file)) return Response.json(file);
    throw new Error(url);
  }));
});
afterEach(() => vi.unstubAllGlobals());
it('覆盖前保存当前书并确认索引，恢复去除备份标记并核对扩展字段', async () => {
  expect(await restoreBackup(await readBackup(ref), '时间')).toBe(true);
  expect(host.backup).toHaveBeenCalledWith('月', live);
  expect(host.flush).toHaveBeenCalledBefore(host.save);
  expect(host.save).toHaveBeenCalledWith('月', old, true);
  expect(host.refresh).toHaveBeenCalledOnce();
});
it('取消不写', async () => {
  host.confirm.mockResolvedValue(false);
  expect(await restoreBackup(await readBackup(ref), '')).toBe(false);
  expect(host.backup).not.toHaveBeenCalled();
  expect(host.save).not.toHaveBeenCalled();
});
it.each(['backup','flush'] as const)('%s 失败停止覆盖', async key => {
  host[key].mockRejectedValue(new Error('失败'));
  await expect(restoreBackup(await readBackup(ref), '')).rejects.toThrow('失败');
  expect(host.save).not.toHaveBeenCalled();
});
it('重建已删书，不需要角色卡接口', async () => {
  book = null;
  await restoreBackup(await readBackup(ref), '');
  expect(book).toEqual(old);
  expect(host.backup).not.toHaveBeenCalled();
});
it('读回不符清除缓存并报错', async () => {
  host.save.mockImplementation(() => { book = {entries:old.entries}; });
  await expect(restoreBackup(await readBackup(ref), '')).rejects.toThrow('读回');
  expect(host.clear).toHaveBeenCalledWith('月');
});
it('确认期间新建同名书时停止', async () => {
  book = null;
  host.confirm.mockImplementation(() => { book = live; return true; });
  await expect(restoreBackup(await readBackup(ref), '')).rejects.toThrow('变化');
  expect(host.save).not.toHaveBeenCalled();
});
it('卡内书仅预览，拒绝来源不符和无效条目', async () => {
  file = {character_book:{entries:[]}, stnBackupOf:'a.png'};
  await expect(restoreBackup(await readBackup(ref), '')).rejects.toThrow('卡内书');
  file = {...old, stnBackupOf:'另一本'};
  await expect(readBackup(ref)).rejects.toThrow('书名');
  file = {entries:[], stnBackupOf:'月'};
  await expect(readBackup(ref)).rejects.toThrow('格式');
  expect(host.save).not.toHaveBeenCalled();
});
