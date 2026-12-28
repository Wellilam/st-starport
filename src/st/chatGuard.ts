/**
 * 防止酒馆把存档覆盖成只剩开场白（规则见 core/chatGuard.ts）。
 * 留意「读聊天」「读角色卡」这几个请求成没成功；正在打开的存档没读出来时，在重新读成功之前拦下它的保存，告诉玩家刷新。
 * 只看这几个地址，其他请求原样放行；检查本身出错也原样放行，不挡正常使用。
 */
import { messagesIn, readOk, sameChat, shouldBlockGroupSave, shouldBlockSave, worthChecking, describeSave } from '../core/chatGuard';
import { ctx } from './st';

let installed = false;
/** 单聊在角色自己的目录下，同名文件不能共用保护状态。 */
const chatKey = (avatar: string, file: string) => JSON.stringify([avatar, file]);
const failedChats = new Set<string>();
const failedCards = new Set<string>();
const failedGroups = new Set<string>();
const latestRead = new Map<string, symbol>();
const warnings = new Map<string, { at: number; handle: unknown }>();

const CHAT_GET = /\/api\/chats\/get(?:[?#]|$)/;
const CHAR_GET = /\/api\/characters\/get(?:[?#]|$)/;
const GROUP_GET = /\/api\/chats\/group\/get(?:[?#]|$)/;
const CHAT_SAVE = /\/api\/chats\/save(?:[?#]|$)/;
const GROUP_SAVE = /\/api\/chats\/group\/save(?:[?#]|$)/;

type Kind = 'chat' | 'card' | 'group';

/** Luker 用 { new_chat: true } 表示尚无单聊文件。只在保护逻辑里视为空数组，含其他字段的响应仍按原规则检查。 */
function normalizeSoloRead(value: unknown): unknown {
  if (value && typeof value === 'object' && 'new_chat' in value && value.new_chat === true && Object.keys(value).length === 1) {
    return [];
  }
  return value;
}

/** 这个请求读的是不是正在打开的那个存档 / 那张卡 / 那个群聊（读别的存档的请求，比如存档搜索，不算）。 */
function currentKey(kind: Kind, body: Record<string, unknown>): string {
  const c = ctx();
  if (kind === 'group') {
    const id = String(body.id ?? '');
    return c.groupId && String(c.getCurrentChatId?.() ?? '') === id ? id : '';
  }
  const ch = c.characters?.[Number(c.characterId)];
  if (c.groupId || !ch || ch.avatar !== body.avatar_url) return '';
  if (kind === 'card') return ch.avatar;
  // 楼层统计、衣柜等允许找不到文件的探测不能设置或清除读档保护。
  if (body.allow_not_found === true || !body.file_name || body.file_name !== ch.chat) return '';
  return chatKey(ch.avatar, ch.chat);
}

function urlOf(input: RequestInfo | URL): string {
  try { return typeof input === 'string' ? input : input instanceof URL ? input.href : input.url; } catch { return ''; }
}

export function installChatGuard(): void {
  if (installed) return;
  installed = true;
  const orig = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = urlOf(input);
    const kind: Kind | null = CHAT_GET.test(url) ? 'chat' : CHAR_GET.test(url) ? 'card' : GROUP_GET.test(url) ? 'group' : null;
    if (kind) return watchRead(orig, kind, input, init);
    let decision: Response | string | null = null;
    try {
      if (CHAT_SAVE.test(url)) decision = await checkChatSave(orig, init);
      else if (GROUP_SAVE.test(url)) decision = await checkGroupSave(orig, init);
    } catch (e) {
      console.warn('[StarMap] 检查保存请求时出错，照常保存', e);
    }
    if (decision instanceof Response) return decision;
    const result = await orig(input, init);
    if (decision && result.ok) clearWarning(decision);
    return result;
  };
}

/** 读聊天 / 角色卡 / 群聊：记下正在打开的那个成没成功（返回 200 但内容读不懂也算失败）。 */
async function watchRead(orig: typeof fetch, kind: Kind, input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (typeof init?.body !== 'string') return orig(input, init);
  let key: string;
  try {
    key = currentKey(kind, JSON.parse(init.body));
  } catch (error) {
    console.warn('[StarMap] 无法确定读档目标', error);
    return orig(input, init);
  }
  if (!key) return orig(input, init);
  const id = kind + ':' + key;
  const token = Symbol();
  latestRead.set(id, token);
  const set = kind === 'chat' ? failedChats : kind === 'card' ? failedCards : failedGroups;
  // 同一存档并发打开时，旧请求晚到不能推翻后一次的结果。
  function finish(failure?: string) {
    if (latestRead.get(id) !== token) return;
    latestRead.delete(id);
    if (!failure) {
      set.delete(key);
      if (kind !== 'card') clearWarning(kind === 'group' ? 'group:' + key : key);
      return;
    }
    set.add(key);
    console.warn(`[StarMap] 读取正在打开的${kind === 'card' ? '角色卡' : '聊天'}没成功（${failure}），保存前将重新核对。`);
  }
  // 切换聊天或插件主动取消请求不代表存档读取损坏，也不能解除更早的真实失败。
  function finishAbort(error: unknown): boolean {
    if (!init?.signal?.aborted && !(error instanceof DOMException && error.name === 'AbortError')) return false;
    if (latestRead.get(id) === token) latestRead.delete(id);
    return true;
  }
  let res: Response;
  try {
    res = await orig(input, init);
  } catch (e) {
    if (!finishAbort(e)) finish(String(e));
    throw e;
  }
  if (latestRead.get(id) !== token) return res;
  if (!res.ok) { finish(`HTTP ${res.status}`); return res; }
  if (kind === 'card') { finish(); return res; }
  // 聊天、群聊：内容要能读懂才算读成功（大存档下载到一半断线、代理返回网页时，酒馆也会当成空聊天）
  try {
    const payload = await res.clone().json();
    const parsed = kind === 'chat' ? normalizeSoloRead(payload) : payload;
    // 群聊回空数组可能是文件读坏了：记成可疑，保存时再去磁盘核对（真正的新群聊磁盘上没有，会放行）
    if (!readOk(parsed) || (kind === 'group' && Array.isArray(parsed) && !parsed.length)) finish('内容读不懂');
    else finish();
  } catch (error) {
    if (!finishAbort(error)) finish(error instanceof Error ? error.name : '内容读不懂');
  }
  return res;
}

async function checkChatSave(orig: typeof fetch, init?: RequestInit): Promise<Response | string | null> {
  const text = await bodyText(init);
  if (!text) return null;
  const body = JSON.parse(text);
  const name = String(body?.file_name ?? '');
  const avatar = String(body?.avatar_url ?? '');
  const key = chatKey(avatar, name);
  const check = { chat: body?.chat, loadFailed: failedChats.has(key) || failedCards.has(avatar) };
  if (!worthChecking(check)) return key;
  const disk = normalizeSoloRead(await readDisk(orig, '/api/chats/get', { ch_name: body.ch_name, file_name: body.file_name, avatar_url: body.avatar_url }));
  // 聊天好好的（读失败的是别的地方对这个存档的读取）：不用再核对了
  if (!shouldBlockSave(check, disk)) {
    if (sameChat(body.chat, disk)) { failedChats.delete(key); failedCards.delete(avatar); }
    return key;
  }
  failedChats.add(key);
  return blocked(key, String(body?.ch_name ?? ''), messagesIn(disk), describeSave(body.chat).messages);
}

async function checkGroupSave(orig: typeof fetch, init?: RequestInit): Promise<Response | string | null> {
  const text = await bodyText(init);
  if (!text) return null;
  const body = JSON.parse(text);
  const id = String(body?.id ?? '');
  const key = 'group:' + id;
  if (!failedGroups.has(id)) return key;
  const disk = await readDisk(orig, '/api/chats/group/get', { id });
  if (sameChat(body.chat, disk)) failedGroups.delete(id);
  if (!shouldBlockGroupSave(true, body.chat, disk)) return key;
  const group = (ctx().groups ?? []).find((g: { chats?: string[] }) => g.chats?.includes(id));
  return blocked(key, String(group?.name ?? ''), messagesIn(disk), describeSave(body.chat).messages);
}

/** 只撤下这份聊天的提示。不给 toastr.clear 传空句柄，以免清掉其他插件的提示。 */
function clearWarning(key: string) {
  const notice = warnings.get(key);
  if (!notice) return;
  warnings.delete(key);
  if (notice.handle) window.toastr?.clear?.(notice.handle, { force: true });
}

function blocked(key: string, who: string, onDisk: number | null, saving: number): Response {
  console.warn(`[StarMap] 已暂停保存，磁盘消息数 ${onDisk ?? '无法核对'}，本次消息数 ${saving}。`);
  const now = Date.now();
  const last = warnings.get(key);
  if (!last || now - last.at > 15000) {
    clearWarning(key);
    const reason = onDisk === null ? '暂时无法核对原存档。' : `原存档有 ${onDisk} 条消息，本次有 ${saving} 条，无法确认是同一段聊天。`;
    const handle = window.toastr?.error?.(reason + '本次未保存。请先复制未保存的内容，再重新打开聊天。',
      who ? `「${who}」已暂停保存` : '聊天已暂停保存', { closeButton: true, escapeHtml: true, timeOut: 0, extendedTimeOut: 0 });
    warnings.set(key, { at: now, handle });
  }
  return new Response(JSON.stringify({ error: 'starport_save_blocked' }), { status: 409, headers: { 'Content-Type': 'application/json' } });
}

/** 保存请求的正文：一般是字符串；酒馆开了请求压缩时是 gzip，要先解开。 */
async function bodyText(init?: RequestInit): Promise<string | null> {
  const b = init?.body;
  if (typeof b === 'string') return b;
  if (!b || new Headers(init?.headers ?? {}).get('Content-Encoding') !== 'gzip') return null;
  if (!(b instanceof Uint8Array || b instanceof ArrayBuffer || b instanceof Blob)) return null;
  const stream = new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

/** 从磁盘读回来的那份（读不到返回 null）。 */
async function readDisk(orig: typeof fetch, url: string, payload: Record<string, unknown>): Promise<unknown> {
  try {
    const res = await orig(url, { method: 'POST', headers: ctx().getRequestHeaders(), cache: 'no-cache', body: JSON.stringify(payload) });
    if (res.ok) return await res.json();
    console.warn('[StarMap] 复核存档失败，HTTP', res.status);
    return null;
  } catch (error) {
    console.warn('[StarMap] 复核存档失败', error instanceof Error ? error.name : '网络异常');
    return null;
  }
}
