import { ctx, loaded, confirmText, flushSettingsNow } from '../../st/st';
import { canonical } from '../themeBackup';
import { backupWorld } from './cards';
import { invalidateWorldOwners } from './worldOwners';

type Ref = { file: string; world: string };
type Book = { entries: Record<string, object> };
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function checkBook(data: unknown): asserts data is Book {
  if (!record(data) || !record(data.entries) || !Object.values(data.entries).every(record))
    throw new Error('世界书条目格式异常，已停止恢复。');
}

export async function readBackup({file, world}: Ref) {
  if (!/^stn-world-backup-[\w-]+\.json$/.test(file)) throw new Error('备份文件名无效。');
  const res = await fetch('/user/files/' + file, { cache: 'no-store', redirect: 'error' });
  if (!res.ok) throw new Error('无法读取备份文件，HTTP ' + res.status);
  const raw = await res.json();
  if (!record(raw) || !raw.stnBackupOf) throw new Error('缺少备份来源。');
  const {stnBackupOf, ...book} = raw;
  if ('character_book' in book) {
    if (!record(book.character_book) || !Array.isArray(book.character_book.entries)) throw new Error('卡内书格式异常。');
    return {card: true, book: book.character_book, source: String(stnBackupOf)} as const;
  }
  if (!world || stnBackupOf !== world || /[\\/:*?"<>|\x00-\x1f]/.test(world)) throw new Error('备份书名与目标不符或无效。');
  checkBook(book);
  return {card: false, book, source: world} as const;
}

async function worldRequest(path: string, name: string) {
  const res = await fetch('/api/worldinfo/' + path, {
    method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({name}), cache: 'no-store',
  });
  if (!res.ok) throw new Error('无法读取世界书' + (path === 'list' ? '目录' : '') + '，HTTP ' + res.status);
  return res.json();
}

async function current(name: string) {
  const list = await worldRequest('list', name);
  const names = Array.isArray(list) ? list.map(row => typeof row === 'string' ? row : row?.file_id) : list?.names;
  if (!Array.isArray(names) || names.some(id => typeof id !== 'string' || !id)) throw new Error('无法确认世界书目录。');
  if (!names.includes(name)) {
    if (names.some(id => id.toLowerCase() === name.toLowerCase())) throw new Error('存在仅大小写不同的同名书，已停止恢复。');
    return null;
  }
  const raw = await worldRequest('get', name);
  const data = raw?.value?.entries ? raw.value : raw;
  checkBook(data);
  return data;
}

export async function restoreBackup(snapshot: Awaited<ReturnType<typeof readBackup>>, at: string) {
  if (snapshot.card) throw new Error('卡内书无法完整替换。');
  const wi = loaded.worldInfo;
  if (!wi?.saveWorldInfo || !wi.updateWorldInfoList) throw new Error('当前宿主缺少世界书保存或目录刷新接口。');
  const {source: name, book} = snapshot;
  const before = await current(name);
  const action = before ? '覆盖' : '重建';
  if (!await confirmText(action + '「' + name + '」？', at + ' · ' + Object.keys(book.entries).length + ' 条。' +
    (before ? '会先备份当前版本，再替换整本书。' : '原书已删除，将按原名重建，不修改角色卡绑定。'), '确认' + action)) return false;
  if (before) {
    const file = await backupWorld(name, before);
    const copy = await readBackup({file, world: name});
    if (copy.card || canonical(copy.book) !== canonical(before)) throw new Error('当前书备份核对失败，未覆盖。');
    await flushSettingsNow('confirmed');
  }
  if (canonical(await current(name)) !== canonical(before)) throw new Error('确认期间世界书发生变化，请重新恢复。');
  try {
    const result = await wi.saveWorldInfo(name, structuredClone(book), true);
    if (result === false || result?.ok === false) throw new Error('酒馆拒绝保存世界书。');
    if (canonical(await current(name)) !== canonical(book)) throw new Error('保存后读回内容不符，请检查世界书和备份。');
    await wi.updateWorldInfoList();
    invalidateWorldOwners();
    return true;
  } catch (error) {
    wi.worldInfoCache?.delete?.(name);
    throw error;
  }
}
