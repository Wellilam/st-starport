/**
 * 工具箱数据的第二份存档：data/<用户>/user/files/starmap-tools.json。
 *
 * 为什么要有：工具箱的数据本来存在酒馆的 settings.json 里，但酒馆每次保存都是整份覆盖——
 * 开着的另一个（旧）页面一保存，就会用它内存里的旧数据把你刚填的东西盖掉。
 * 这份文件每次写之前先读回来，按每条记录的修改时间合并（谁新留谁，删除也记着），
 * 所以哪个页面后保存都不会丢东西。打开酒馆时也会先用它把 settings.json 里旧了的部分补回来。
 */
import { mergeStores, sameStore, STORE_SECTIONS, type StoreSection, type StoreSnapshot } from '../core/store';
import { toBase64Utf8 } from '../core/base64';
import { ctx, onSaveSettings, settings, toast } from './st';

const FILE = 'starmap-tools.json';
const FORMAT = 'starmap-tools-store';
/** 一个请求最多等这么久：网慢时不能让同步一直挂着（挂着的话之后的保存都不会再同步）。 */
const FETCH_MS = 10000;
const deadline = (): AbortSignal | undefined => (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(FETCH_MS) : undefined);

function localSnapshot(): StoreSnapshot {
  const s = settings() as unknown as Record<string, unknown>;
  const data: StoreSnapshot['data'] = {};
  for (const sec of STORE_SECTIONS) data[sec] = (s[sec] ?? {}) as Record<string, Record<string, unknown>>;
  const rawIllust = s.illust && typeof s.illust === 'object' && Object.keys(s.illust as object).length > 0
    ? { ...(s.illust as Record<string, unknown>) }
    : undefined;
  if (rawIllust?.naiApiRef) delete rawIllust.naiApiKey;
  let rawTts: Record<string, unknown> | undefined;
  if (s.tts && typeof s.tts === 'object' && Object.keys(s.tts as object).length > 0) {
    rawTts = { ...(s.tts as Record<string, unknown>) };
    delete rawTts.apiKey;
  }
  const rawThemeStudioSync = s.themeStudioSync && typeof s.themeStudioSync === 'object' && Object.keys(s.themeStudioSync as object).length > 0
    ? { ...(s.themeStudioSync as Record<string, unknown>) }
    : undefined;
  const rawPersonaWeaver = s.personaWeaver && typeof s.personaWeaver === 'object' && Object.keys(s.personaWeaver as object).length > 0
    ? { ...(s.personaWeaver as Record<string, unknown>) }
    : undefined;
  const rawStarMem = s.starMem && typeof s.starMem === 'object' && Object.keys(s.starMem as object).length > 0
    ? { ...(s.starMem as Record<string, unknown>) }
    : undefined;
  const rawOrbit = s.orbit && typeof s.orbit === 'object' && Object.keys(s.orbit as object).length > 0
    ? { ...(s.orbit as Record<string, unknown>) }
    : undefined;
  return {
    data,
    deleted: (s.deleted ?? {}) as StoreSnapshot['deleted'],
    ...(rawIllust ? { illust: rawIllust } : {}),
    ...(rawTts ? { tts: rawTts } : {}),
    ...(rawThemeStudioSync ? { themeStudioSync: rawThemeStudioSync } : {}),
    ...(rawPersonaWeaver ? { personaWeaver: rawPersonaWeaver } : {}),
    ...(rawStarMem ? { starMem: rawStarMem } : {}),
    ...(rawOrbit ? { orbit: rawOrbit } : {}),
  };
}

function applySnapshot(snap: StoreSnapshot): void {
  const s = settings() as unknown as Record<string, unknown>;
  for (const sec of STORE_SECTIONS) s[sec] = snap.data[sec] ?? {};
  if (snap.illust && typeof snap.illust === 'object' && Object.keys(snap.illust).length > 0) {
    const curIllust = s.illust as Record<string, unknown> | undefined;
    const curStamp = typeof curIllust?.updatedAt === 'string' ? curIllust.updatedAt : '';
    const snapStamp = typeof snap.illust.updatedAt === 'string' ? snap.illust.updatedAt : '';
    if (!curIllust || Object.keys(curIllust).length === 0 || snapStamp >= curStamp) {
      s.illust = { ...snap.illust };
    }
  }
  if (snap.tts && typeof snap.tts === 'object' && Object.keys(snap.tts).length > 0) {
    const curTts = s.tts as Record<string, unknown> | undefined;
    const curStamp = typeof curTts?.updatedAt === 'string' ? curTts.updatedAt : '';
    const snapStamp = typeof snap.tts.updatedAt === 'string' ? snap.tts.updatedAt : '';
    if (!curTts || Object.keys(curTts).length === 0 || snapStamp >= curStamp) {
      const preservedKey = typeof curTts?.apiKey === 'string' ? curTts.apiKey : '';
      s.tts = {
        ...snap.tts,
        ...(preservedKey ? { apiKey: preservedKey } : {}),
      };
    }
  }
  if (snap.themeStudioSync && typeof snap.themeStudioSync === 'object' && Object.keys(snap.themeStudioSync).length > 0) {
    const curSync = s.themeStudioSync as Record<string, unknown> | undefined;
    const curStamp = typeof curSync?.updatedAt === 'string' ? curSync.updatedAt : '';
    const snapStamp = typeof snap.themeStudioSync.updatedAt === 'string' ? snap.themeStudioSync.updatedAt : '';
    if (!curSync || Object.keys(curSync).length === 0 || snapStamp >= curStamp) {
      s.themeStudioSync = { ...snap.themeStudioSync };
    }
  }
  if (snap.personaWeaver && typeof snap.personaWeaver === 'object' && Object.keys(snap.personaWeaver).length > 0) {
    const curPw = s.personaWeaver as Record<string, unknown> | undefined;
    const curStamp = typeof curPw?.updatedAt === 'string' ? curPw.updatedAt : '';
    const snapStamp = typeof snap.personaWeaver.updatedAt === 'string' ? snap.personaWeaver.updatedAt : '';
    if (!curPw || Object.keys(curPw).length === 0 || snapStamp >= curStamp) {
      s.personaWeaver = { ...snap.personaWeaver };
    }
  }
  if (snap.starMem && typeof snap.starMem === 'object' && Object.keys(snap.starMem).length > 0) {
    const curSm = s.starMem as Record<string, unknown> | undefined;
    const curStamp = typeof curSm?.updatedAt === 'string' ? curSm.updatedAt : '';
    const snapStamp = typeof snap.starMem.updatedAt === 'string' ? snap.starMem.updatedAt : '';
    if (!curSm || Object.keys(curSm).length === 0 || snapStamp >= curStamp) {
      s.starMem = { ...snap.starMem };
    }
  }
  if (snap.orbit && typeof snap.orbit === 'object' && Object.keys(snap.orbit).length > 0) {
    const curOb = s.orbit as Record<string, unknown> | undefined;
    const curStamp = typeof curOb?.updatedAt === 'string' ? curOb.updatedAt : '';
    const snapStamp = typeof snap.orbit.updatedAt === 'string' ? snap.orbit.updatedAt : '';
    if (!curOb || Object.keys(curOb).length === 0 || snapStamp >= curStamp) {
      s.orbit = { ...snap.orbit };
    }
  }
  settings().deleted = snap.deleted as Record<string, Record<string, string>>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

async function readFile(): Promise<StoreSnapshot | null> {
  const res = await fetch(`/user/files/${FILE}?t=${Date.now()}`, { cache: 'no-store', signal: deadline() });
  if (res.status === 404 && !res.redirected) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = await res.json();
  if (j?.format !== FORMAT || (j.version !== undefined && j.version !== 1)) throw new Error('Unsupported store format');

  // 旧文件可以少分类，但不能把无法合并的内容当空档写回。
  const { data, deleted = {} } = j;
  for (const [kind, sections] of Object.entries({ data, deleted })) {
    if (!isRecord(sections)) throw new Error('Invalid store sections');
    for (const [key, records] of Object.entries(sections)) {
      if (!STORE_SECTIONS.includes(key as StoreSection) || !isRecord(records)) throw new Error('Invalid store section');
      for (const value of Object.values(records)) {
        if (kind === 'data' ? !isRecord(value) : typeof value !== 'string' || !Number.isFinite(Date.parse(value))) {
          throw new Error('Invalid store record');
        }
      }
    }
  }
  for (const key of ['illust', 'tts', 'themeStudioSync', 'personaWeaver', 'starMem', 'orbit']) {
    if (j[key] !== undefined && !isRecord(j[key])) throw new Error(`Invalid store setting: ${key}`);
  }
  return { ...j, deleted };
}

async function writeFile(snap: StoreSnapshot): Promise<void> {
  const body = JSON.stringify({ name: FILE, data: toBase64Utf8(JSON.stringify({ format: FORMAT, version: 1, savedAt: new Date().toISOString(), ...snap })) });
  const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body, signal: deadline() });
  if (!res.ok) throw new Error(`${res.status}`);
}

let running: Promise<void> | null = null;
let pending = false;
let overwriteArchive = false;
const archiveSections = ['cards', 'profiles', 'regexOwners', 'presetInfo', 'pluginInfo', 'worldSources', 'themeInfo'] as const;
/** What the file held after the last sync; a save that did not touch any of it needs no request. */
let lastSynced = '';

/**
 * Read the file, merge it with what this page has, keep the result here and write it back.
 * 覆盖导入仅替换角色档案文件包含的七类，其他记录仍须和远端合并。
 */
export async function syncStore(authoritative = false): Promise<boolean> {
  if (authoritative) {
    overwriteArchive = true;
    const deleted = settings().deleted;
    for (const section of archiveSections) delete deleted[section];
  }
  if (running) {
    pending = true;
    await running;
    return false;
  }
  let changed = false;
  running = (async () => {
    let replacing = false;
    try {
      const remote = await readFile();
      // 读完再取本地快照，包含读取期间确认的导入。上传期间的新请求仍排到下一轮。
      replacing = overwriteArchive;
      if (replacing) pending = overwriteArchive = false;
      const local = localSnapshot();
      const merged = remote ? mergeStores(local, remote) : local;
      if (replacing && remote) {
        for (const section of archiveSections) {
          merged.data[section] = local.data[section];
          merged.deleted[section] = local.deleted[section] ?? {};
        }
      }
      if (!sameStore(merged, local)) {
        applySnapshot(merged);
        changed = true;
        // Bring settings.json up to date too (without re-triggering this sync).
        ctx().saveSettingsDebounced();
      }
      const syncedSnapshot = JSON.stringify(localSnapshot());
      if (!remote || !sameStore(merged, remote) || JSON.stringify(merged.deleted) !== JSON.stringify(remote.deleted)) await writeFile(merged);
      // 和 scheduleSync 比的是本页的快照，所以这里也记本页的（merged 里的 deleted 总是七类都在，和本页的永远不相等）
      lastSynced = syncedSnapshot;
    } catch (e) {
      if (replacing) overwriteArchive = true;
      lastSynced = '';
      toast('warning', '星港设置同步失败，请稍后再保存。');
      console.warn('[StarMap] could not sync starmap-tools.json', e);
    }
  })();
  await running;
  running = null;
  if (pending) {
    pending = false;
    await syncStore();
  }
  return changed;
}

let timer: ReturnType<typeof setTimeout> | undefined;
function scheduleSync(): void {
  clearTimeout(timer);
  // 酒馆设置经常保存，但大多数时候我们存的东西没变：没变就不发请求；变了攒 1.2 秒同步，避免切完就关页来不及备份
  timer = setTimeout(() => {
    const check = () => {
      if (timer !== scheduled) return;
      if (JSON.stringify(localSnapshot()) !== lastSynced) void syncStore();
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(check, { timeout: 300 });
    else check();
  }, 1200);
  const scheduled = timer;
}

/** Remember that a record was deleted (call right where it is deleted). */
export function markDeleted(section: StoreSection, key: string): void {
  const d = settings().deleted;
  (d[section] ??= {})[key] = new Date().toISOString();
}

/** On startup: pull in anything newer from the file, then keep it in sync after every save. */
export async function installStore(): Promise<boolean> {
  const changed = await syncStore();
  onSaveSettings(scheduleSync);
  return changed;
}
