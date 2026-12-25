import { cardFromPng } from '../core/cardFile';
import { characterMergeBody } from '../st/characterMerge';
import { characterByAvatar, characterIndex } from '../st/characterIndex';
import { ctx, stModule, type Any } from '../st/st';
import { invalidateWorldOwners } from './cards/worldOwners';

const fields = {
  description: '角色描述', personality: '性格', scenario: '场景', mes_example: '对话示例',
  creator_notes: '作者备注', system_prompt: '主提示词', post_history_instructions: '历史后指令',
  character_version: '角色版本', first_mes: '默认开场白',
};
type Entry = Record<string, Any>;
interface CardChange {
  label: string;
  before?: string;
  after?: string;
  detail?: string;
  blocked?: boolean;
  field?: string;
  greeting?: string;
  entry?: Entry;
  cover?: boolean;
}
export interface CardUpdate {
  avatar: string;
  original: string;
  rows: CardChange[];
  selected: Set<number>;
}

export function cardChanges(local: Entry, incoming: Entry, png: boolean): CardChange[] {
  const rows: CardChange[] = [];
  if (png) rows.push({ label: '封面', cover: true });
  for (const [field, label] of Object.entries(fields)) {
    const value = incoming[field] ?? (field === 'creator_notes' ? incoming.creatorcomment : undefined);
    const before = local[field] ?? '';
    if (typeof value !== 'string' || before === value) continue;
    if (value === '__@@UNSET@@__') {
      rows.push({ label, blocked: true, detail: '包含酒馆的字段删除指令，已跳过' });
      continue;
    }
    rows.push({ label, field, before, after: value, detail: value ? '替换' : '清空此项' });
  }
  const greetings = local.alternate_greetings ?? [];
  const added = incoming.alternate_greetings ?? [];
  if ([greetings, added].every(a => Array.isArray(a) && a.every(v => typeof v === 'string'))) {
    const seen = new Set([local.first_mes, ...greetings].map(s => s?.trim()));
    for (const [i, greeting] of added.entries()) {
      if (!greeting.trim() || seen.has(greeting.trim())) continue;
      seen.add(greeting.trim());
      rows.push({ label: '备选开场白 ' + (i + 1), detail: '追加到本地末尾', greeting, after: greeting });
    }
  } else rows.push({ label: '备选开场白', blocked: true, detail: '格式异常，保留本地' });

  const book = local.character_book;
  const current = book == null ? [] : book.entries;
  const entries = incoming.character_book?.entries;
  if (!incoming.character_book) return rows;
  // 原生酒馆保存角色时会用绑定的世界书重建卡内书，单改嵌入副本会在下次保存时丢失。
  if (local.extensions?.world) {
    rows.push({ label: '卡内世界书', blocked: true, detail: '此卡已绑定外部世界书。请在世界书里更新，以免下次保存角色时覆盖新增条目。' });
    return rows;
  }
  if (![current, entries].every(a => Array.isArray(a) && a.every(e => e && typeof e === 'object'))) {
    rows.push({ label: '卡内世界书', blocked: true, detail: '无法确认条目格式，保留本地' });
    return rows;
  }
  // 同一编号或同名可能是作者修订的旧条目。没有可靠身份的条目不猜测归属。
  const name = (e: Entry) => String(e.comment || e.name || '').trim();
  const ids = new Set(current.map((e: Entry) => String(e.id ?? e.uid)));
  const names = new Set(current.map(name).filter(Boolean));
  const contents = new Set(current.map((e: Entry) => e.content));
  const counts = new Map<string, number>();
  for (const e of entries) {
    for (const key of ['id:' + e.id, 'name:' + name(e)]) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let skipped = 0;
  for (const e of entries) {
    if (contents.has(e.content)) continue;
    const label = name(e);
    if (!Number.isSafeInteger(e.id) || e.id < 0 || ids.has(String(e.id)) || counts.get('id:' + e.id)! > 1 ||
        (label && (names.has(label) || counts.get('name:' + label)! > 1)) ||
        typeof e.content !== 'string' || !Array.isArray(e.keys) || !e.keys.every((k: unknown) => typeof k === 'string')) {
      skipped++;
      continue;
    }
    contents.add(e.content);
    rows.push({ label: '卡内书 · ' + (label || e.id), detail: '新增条目', after: e.content, entry: e });
  }
  if (skipped) rows.push({ label: '卡内书 · 保留本地 ' + skipped + ' 项', blocked: true, detail: '编号或名称冲突，或格式不完整' });
  return rows;
}

async function readCard(avatar: string) {
  const response = await fetch('/api/characters/get', {
    method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ avatar_url: avatar }),
  });
  if (!response.ok) throw new Error('读取角色卡失败，HTTP ' + response.status);
  const card = await response.json();
  if (card.avatar !== avatar || !card.data?.name || card.shallow) throw new Error('无法确认完整的本地卡，请刷新角色列表。');
  return card.data;
}

export async function previewCardUpdate(file: File, avatar: string): Promise<CardUpdate> {
  const png = /\.png$/i.test(file.name);
  const raw = png ? cardFromPng(new Uint8Array(await file.arrayBuffer())) : JSON.parse(await file.text());
  const local = await readCard(avatar);
  const incoming = raw?.data ?? raw;
  if (incoming?.name?.trim() !== local.name.trim()) throw new Error('角色名称已变化，请重新导入。');
  return { avatar, original: JSON.stringify(local), rows: cardChanges(local, incoming, png), selected: new Set() };
}

export async function applyCardUpdate(file: File, avatar: string, update: CardUpdate) {
  const c = ctx();
  const local = await readCard(avatar);
  if (avatar !== update.avatar || !characterByAvatar(c, avatar) || JSON.stringify(local) !== update.original) {
    throw new Error('对比后本地卡已变化，请重新对比。');
  }
  const data: Entry = {}, legacy: Entry = {};
  let cover = false;
  for (const i of update.selected) {
    const { field, after, entry, greeting, cover: image } = update.rows[i];
    if (image) cover = true;
    if (field) {
      data[field] = after;
      if (['description', 'personality', 'scenario', 'first_mes', 'mes_example'].includes(field)) legacy[field] = after;
      if (field === 'creator_notes') legacy.creatorcomment = after;
    }
    if (greeting) (data.alternate_greetings ??= [...(local.alternate_greetings ?? [])]).push(greeting);
    if (entry) {
      data.character_book ??= { ...local.character_book, entries: [...(local.character_book?.entries ?? [])] };
      data.character_book.entries.push(entry);
    }
  }
  const changed = Object.keys(data).length > 0;
  if (!changed && !cover) throw new Error('请先勾选要更新的内容。');
  // getOneCharacter 只刷新角色列表。原生编辑器下一次保存仍会提交表单和隐藏的卡片快照。
  const editor = () => {
    const form = globalThis.document?.querySelector<HTMLFormElement>('#form_create[actiontype="editcharacter"]');
    if (form?.querySelector<HTMLInputElement>('[name="avatar_url"]')?.value === avatar) return form;
  };
  const form = editor();
  const edits = [];
  if (form) {
    for (const field of Object.keys(data)) {
      if (!Object.hasOwn(fields, field)) continue;
      // 原生高级定义面板用 form="form_create" 关联表单外的控件。
      const input = form.elements.namedItem(field) as HTMLTextAreaElement | HTMLInputElement | null;
      if (!input) continue;
      if (input.value !== (local[field] ?? '').replace(/\r\n?/g, '\n')) {
        throw new Error('原生编辑器中所选字段有未保存的修改，请先保存后再对比。');
      }
      edits.push({ input, before: input.value, after: data[field] });
    }
    if (data.character_book) {
      const input = form.querySelector<HTMLInputElement>('[name="json_data"]');
      if (input?.value) {
        const snapshot = JSON.parse(input.value);
        snapshot.data.character_book = data.character_book;
        edits.push({ input, before: input.value, after: JSON.stringify(snapshot) });
      }
    }
  }
  if (changed) {
    const response = await fetch('/api/characters/merge-attributes', {
      method: 'POST', headers: c.getRequestHeaders(), body: characterMergeBody(avatar, data, legacy),
    });
    if (!response.ok) throw new Error('写入角色字段失败，HTTP ' + response.status);
    if (data.character_book) invalidateWorldOwners();
    if (form && editor() === form) {
      for (const { input, before, after } of edits) {
        if (input.value === before) input.value = after;
      }
    }
  }
  if (cover) {
    const form = new FormData();
    form.append('avatar', file);
    form.append('avatar_url', avatar);
    try {
      const response = await fetch('/api/characters/edit-avatar', {
        method: 'POST', headers: c.getRequestHeaders({ omitContentType: true }), body: form,
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
    } catch (error) {
      throw new Error((changed ? '角色字段已写入。' : '') + '封面未确认更新，请刷新后核对。' + String(error));
    }
  }
  const live = ctx();
  const previous = characterByAvatar(live, avatar);
  if (live.getOneCharacter) {
    if ((globalThis as Any).Luker || document.getElementById('luker_update_controls')) {
      const resource = await stModule('/scripts/character/resource-read.js');
      await resource?.invalidateCharacterResource?.(avatar);
    }
    await live.getOneCharacter(avatar, { preserveChat: true });
  }
  const current = characterByAvatar(ctx(), avatar);
  if (!current) throw new Error('已提交更新，角色列表已变化，请刷新核对。');
  // 原版酒馆刷新单卡时会把磁盘上的旧聊天指针读回内存。
  if (previous?.chat && current !== previous) current.chat = previous.chat;
  if (!live.getOneCharacter) {
    Object.assign(current, legacy);
    Object.assign(current.data ??= local, data);
  }
  if (Object.keys(data).some(key => JSON.stringify(current.data[key]) !== JSON.stringify(data[key]))) {
    throw new Error('已提交更新，回读不一致，请刷新角色列表核对。');
  }
  const event = live.eventTypes?.CHARACTER_EDITED;
  if (event) await live.eventSource.emit(event, { detail: { id: characterIndex(ctx(), avatar), character: current } });
}
