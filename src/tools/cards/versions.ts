import { chatBusy, ctx, currentCharacter, settings, type Any } from '../../st/st';
import { duplicateCharacter } from '../../shell/characters';
import { findChar, updateRecord } from './cards';
import { attachedBooks, setAttached } from '../env/setup';

export function versionsOf(avatar: string) {
  const cards = settings().cards;
  const group = cards[avatar]?.variant?.group;
  return (ctx().characters as Any[])
    .filter(ch => ch.avatar === avatar || (group && cards[ch.avatar]?.variant?.group === group))
    .map(ch => ({
      avatar: String(ch.avatar), label: cards[ch.avatar]?.variant?.label ?? '原版',
      books: [ch.data?.extensions?.world, ...attachedBooks(ch.avatar)].filter(Boolean),
    }));
}

export async function createVersion(avatar: string, label: string) {
  const source = findChar(avatar);
  if (!source) throw Error('找不到原卡，请重新打开角色库。');
  if (!label || versionsOf(avatar).some(v => v.label === label)) throw Error('请换一个未使用的版本名。');
  const { name } = source.char;
  const original = settings().cards[avatar];
  const books = attachedBooks(avatar);
  const copy = await duplicateCharacter({ kind: 'character', key: 'c:' + avatar, ref: String(source.chid), name });
  if (!copy) throw Error('复制角色卡失败，未创建版本。');
  const group = original?.variant?.group ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
  if (!original?.variant) updateRecord(avatar, name, { variant: { group, label: '原版' } });
  updateRecord(copy, name, { variant: { group, label }, worldDetached: original?.worldDetached });
  setAttached(copy, books);
}

export async function switchVersion(avatar: string, from?: { avatar: string; chat: string }) {
  const c = ctx();
  const checkSource = () => {
    if (chatBusy()) throw Error('请先结束回复或消息编辑。');
    if (from && (currentCharacter()?.avatar !== from.avatar || ctx().getCurrentChatId() !== from.chat))
      throw Error('当前聊天已变化，请重新选择要续聊的版本。');
  };
  checkSource();
  let file = '';
  if (from) {
    const get = await fetch('/api/chats/get', {
      method: 'POST', headers: c.getRequestHeaders(),
      body: JSON.stringify({ avatar_url: from.avatar, file_name: from.chat }),
    });
    if (!get.ok) throw Error('读取当前存档失败，未切换版本。');
    const chat = await get.json();
    checkSource();
    if (!Array.isArray(chat) || !chat[0]?.chat_metadata || chat.length < 2 ||
        chat.length !== c.chat.length + 1 || c.chat.some((m: Any, i: number) => m.mes !== chat[i + 1].mes))
      throw Error('当前聊天还没有完整保存，请保存后重试。');
    // 新存档独立校验。分支、书签和聊天专属世界书属于原档。
    const meta = chat[0].chat_metadata;
    delete meta.integrity;
    delete meta.main_chat;
    delete meta.world_info;
    for (const message of chat) delete message.extra?.bookmark_link;
    file = '版本续聊 ' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + crypto.getRandomValues(new Uint32Array(2)).join('-');
    const save = await fetch('/api/chats/save', {
      method: 'POST', headers: c.getRequestHeaders(),
      body: JSON.stringify({ avatar_url: avatar, file_name: file, chat }),
    });
    if (!save.ok || !(await save.json()).ok) throw Error('没能在目标版本保存副本，原档未改动。');
  }
  checkSource();
  const target = findChar(avatar);
  if (!target) throw Error('该版本已不在角色库里。');
  await c.selectCharacterById(target.chid);
  if (currentCharacter()?.avatar !== avatar)
    throw Error(file ? '已保存副本，请到目标版本的存档中打开。' : '没有切换到目标版本。');
  if (file) {
    await ctx().openCharacterChat(file);
    if (currentCharacter()?.avatar !== avatar || ctx().getCurrentChatId() !== file)
      throw Error('已保存副本，请到目标版本的存档中打开。');
  }
}
