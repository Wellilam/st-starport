import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { makeChatNoteKey } from '../../core/chatNotes';
import type { TtsPlayableChunk } from '../../core/tts';
import { ctx, toast } from '../../st/st';
import { currentChatOwnerTarget } from '../chatNotes';
import { idbDel, idbGet, idbSet } from '../studio/idb';

export type Recording = { chunks: TtsPlayableChunk[]; blobs: Blob[] };
const temporary = new Map<string, Recording>();
const pending = new Set<Promise<void>>();

function prefix() {
  return 'stn-tts-v1:' + JSON.stringify(ctx().user?.handle ?? '') + ':';
}

export function recordingKey(id: number, selection?: string) {
  const chat = makeChatNoteKey(currentChatOwnerTarget());
  const msg = ctx().chat?.[id];
  if (!chat || !msg) return '';
  const identity = JSON.stringify([chat, id, msg.swipe_id ?? 0, msg.name, msg.is_user, msg.mes, selection]);
  return prefix() + bytesToHex(sha256(new TextEncoder().encode(identity)));
}

export async function readRecording(key: string) {
  const memory = temporary.get(key);
  if (memory) return memory;
  const record = await idbGet<Recording>(key);
  // 本地索引也用于区分「没合成过」与存储读取失败，避免回听时意外付费。
  if (!record && !localStorage.getItem(key)) return;
  if (!record?.chunks?.length || record.blobs?.length !== record.chunks.length ||
      !record.blobs.every(blob => blob instanceof Blob && blob.size)) {
    throw new Error('本机录音读取失败，已取消合成。请检查浏览器存储或清理录音后再试。');
  }
  return record;
}

export function saveRecording(key: string, record: Recording) {
  temporary.set(key, record);
  const write = (async () => {
    try {
      localStorage.setItem(key, '1');
      await idbSet(key, record, () => {});
      const saved = await idbGet<Recording>(key);
      if (saved?.blobs.length !== record.blobs.length || !saved.blobs.every(b => b instanceof Blob && b.size)) {
        throw new Error('浏览器未保存音频');
      }
      temporary.delete(key);
    } catch (error) {
      toast('error', '录音仅在本页可用，刷新后无法回听。' + String(error), '星声');
    }
  })();
  pending.add(write);
  void write.finally(() => pending.delete(write));
}

export async function clearRecordings() {
  const scope = prefix();
  await Promise.all(pending);
  for (const key of new Set([...Object.keys(localStorage), ...temporary.keys()])) {
    if (!key.startsWith(scope)) continue;
    await idbDel(key);
    if (await idbGet(key)) throw new Error('本机录音删除失败，请检查浏览器存储。');
    localStorage.removeItem(key);
    temporary.delete(key);
  }
}
