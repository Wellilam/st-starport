import { signal } from '@preact/signals';
import {
  parseGreetingMetaAndBody,
  serializeGreetingMetaAndBody,
  type ParsedGreeting,
} from '../../core/greetings';
import { ctx, currentCharacter, reloadChatSafe, toast, type Any } from '../../st/st';
import { archiveVersion, ensureFullCharacter } from '../cards/cards';

export interface GreetingItem extends ParsedGreeting {
  index: number;
  modified?: boolean;
}

export const greetingsTick = signal(0);

function getTH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

export function activeGreetingSwipeId(): number {
  try {
    const chat = ctx().chat;
    if (Array.isArray(chat) && chat.length > 0 && chat[0]) {
      const sid = Number(chat[0].swipe_id ?? 0);
      if (Number.isFinite(sid) && sid >= 0) return sid;
    }
  } catch { /* ignore */ }
  return -1;
}

export async function loadCurrentGreetings(): Promise<{
  charName: string;
  avatar: string;
  items: GreetingItem[];
}> {
  const ch = currentCharacter();
  if (!ch) return { charName: '', avatar: '', items: [] };
  const avatar = String(ch.avatar ?? '');
  const charName = String(ch.name ?? '');

  let rawList: string[] = [];
  const th = getTH();
  if (typeof th?.getCharacter === 'function') {
    try {
      const charData = await th.getCharacter('current');
      if (Array.isArray(charData?.first_messages) && charData.first_messages.length > 0) {
        rawList = charData.first_messages.map((x: unknown) => String(x ?? ''));
      } else if (charData) {
        const main = String(charData.first_mes ?? charData.data?.first_mes ?? '');
        const alts = Array.isArray(charData.alternate_greetings ?? charData.data?.alternate_greetings)
          ? (charData.alternate_greetings ?? charData.data?.alternate_greetings)
          : [];
        rawList = [main, ...alts.map((x: unknown) => String(x ?? ''))];
      }
    } catch { /* fallback below */ }
  }

  if (!rawList.length) {
    const full = (await ensureFullCharacter(avatar)) ?? ch;
    const main = String(full?.first_mes ?? full?.data?.first_mes ?? '');
    const altsRaw = full?.data?.alternate_greetings ?? full?.alternate_greetings;
    const alts = Array.isArray(altsRaw) ? altsRaw.map((x: unknown) => String(x ?? '')) : [];
    rawList = [main, ...alts];
  }

  if (!rawList.length) rawList = [''];
  const items: GreetingItem[] = rawList.map((raw, index) => ({
    index,
    ...parseGreetingMetaAndBody(raw),
    modified: false,
  }));
  return { charName, avatar, items };
}

export async function jumpToGreetingSwipe(swipeId: number, allRaws?: string[]): Promise<boolean> {
  const c = ctx();
  const chat = c.chat;
  if (!Array.isArray(chat) || chat.length === 0 || !chat[0]) {
    toast('warning', '当前对话还没有第 0 层开场白消息，请先新开一段对话');
    return false;
  }

  // 确保第 0 层拥有完整的 swipes 数组，避免新增开场白尚未同步进当前存档第 0 层
  if (Array.isArray(allRaws) && allRaws.length > swipeId) {
    if (!Array.isArray(chat[0].swipes)) chat[0].swipes = [String(chat[0].mes ?? '')];
    for (let i = 0; i < allRaws.length; i++) {
      if (chat[0].swipes[i] === undefined) chat[0].swipes[i] = allRaws[i];
    }
  }

  const th = getTH();
  if (typeof th?.setChatMessages === 'function') {
    try {
      await th.setChatMessages([{ message_id: 0, swipe_id: swipeId }]);
      greetingsTick.value++;
      toast('success', `已跳转至第 #${swipeId + 1} 条开场白`);
      return true;
    } catch { /* fallback to native */ }
  }

  try {
    const targetMes = Array.isArray(chat[0].swipes) && chat[0].swipes[swipeId] !== undefined
      ? String(chat[0].swipes[swipeId])
      : (allRaws?.[swipeId] ?? '');
    chat[0].swipe_id = swipeId;
    chat[0].mes = targetMes;
    if (Array.isArray(chat[0].swipe_info) && !chat[0].swipe_info[swipeId]) {
      chat[0].swipe_info[swipeId] = { send_date: chat[0].send_date, extra: {} };
    }
    await c.saveChatConditional?.();
    await reloadChatSafe();
    greetingsTick.value++;
    toast('success', `已跳转至第 #${swipeId + 1} 条开场白`);
    return true;
  } catch (err) {
    toast('warning', `跳转失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

export async function saveCharacterGreetings(items: GreetingItem[]): Promise<boolean> {
  const ch = currentCharacter();
  if (!ch) return false;
  const c = ctx();
  const avatar = String(ch.avatar ?? '');
  const charName = String(ch.name ?? '');
  const serialized = items.map((it) => (
    it.modified ? serializeGreetingMetaAndBody(it) : String(it.raw ?? serializeGreetingMetaAndBody(it))
  ));
  if (!serialized.length) serialized.push('');
  const mainMes = serialized[0] ?? '';
  const altMes = serialized.slice(1);

  try {
    // 1. 更新内存角色对象
    ch.first_mes = mainMes;
    if (!ch.data) ch.data = {};
    ch.data.first_mes = mainMes;
    ch.data.alternate_greetings = altMes;
    if ('alternate_greetings' in ch) ch.alternate_greetings = altMes;

    // 2. 同步酒馆原生角色面板表单（防止随后点保存被旧值覆盖）
    const firstMesEl = document.getElementById('first_mes') as HTMLTextAreaElement | null;
    if (firstMesEl) {
      firstMesEl.value = mainMes;
      firstMesEl.dispatchEvent(new Event('input', { bubbles: true }));
      firstMesEl.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // 3. 优先走 TavernHelper.replaceCharacter，再兜底走酒馆后端 merge-attributes 落盘
    let persisted = false;
    const th = getTH();
    if (typeof th?.getCharacter === 'function' && typeof th?.replaceCharacter === 'function') {
      try {
        const charObj = await th.getCharacter(charName || 'current');
        if (charObj) {
          charObj.first_messages = serialized;
          charObj.first_mes = mainMes;
          charObj.alternate_greetings = altMes;
          if (charObj.data) {
            charObj.data.first_mes = mainMes;
            charObj.data.alternate_greetings = altMes;
          }
          await th.replaceCharacter(charName || 'current', charObj, { render: 'immediate' });
          persisted = true;
        }
      } catch { /* fallback below */ }
    }

    if (!persisted && avatar) {
      const headers = typeof c.getRequestHeaders === 'function'
        ? c.getRequestHeaders()
        : { 'Content-Type': 'application/json' };
      const res = await fetch('/api/characters/merge-attributes', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          avatar,
          first_mes: mainMes,
          alternate_greetings: altMes,
          data: {
            first_mes: mainMes,
            alternate_greetings: altMes,
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }

    // 同步更新第 0 层当前开场白内容
    if (Array.isArray(c.chat) && c.chat[0]) {
      c.chat[0].swipes = [...serialized];
      const sid = Number(c.chat[0].swipe_id ?? 0);
      if (serialized[sid] !== undefined) {
        c.chat[0].mes = serialized[sid];
      }
      await c.saveChatConditional?.();
    }

    archiveVersion.value++;
    greetingsTick.value++;
    toast('success', `已保存「${charName}」的全部 ${serialized.length} 条开场白`);
    return true;
  } catch (err) {
    toast('error', `保存开场白失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}
