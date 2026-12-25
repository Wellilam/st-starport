import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { ctx } from '../../st/st';
import { ImageOrderPending } from '../../core/imageOrder';
import { serializeRelay, type RelayRequest } from '../studio/astraRelay';
import type { IllustrationTarget } from './bonusRun';

type Host = {
  isAstraHost: boolean;
  hasCapability(feature: string): boolean;
  fetchCapabilities(): Promise<{ userHandle: string }>;
  orbitView(): Promise<{ account: string }>;
};
type Kind = 'image' | 'novelai';
export interface ImageTask {
  id: string;
  kind: Kind;
  target: string;
  state: 'running' | 'pending' | 'ready' | 'uncertain' | 'failed';
  createdAt: number;
  url?: string;
}
export interface TaskReceipt { account: string; id: string }

const root = '/api/astra/image-tasks';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const asset = /^\/user\/images\/astra-illust\/[0-9a-f-]{36}\.(png|jpg|webp)$/;
const pending = '请在星绘画廊的「后台生图」查单，未重新提交。';

export function imageTaskHost() {
  const host = (globalThis as { __ASTRA_HOST__?: Host }).__ASTRA_HOST__;
  return host?.isAstraHost && typeof host.fetchCapabilities === 'function' ? host : undefined;
}

// Astra 在异步探测完成前已经开放 relay。只有明确不支持托管才能走旧接口。
export async function imageTasksAvailable() {
  const host = imageTaskHost();
  if (!host) return false;
  if (!host.hasCapability('image-tasks')) {
    try {
      await host.fetchCapabilities();
    } catch (error) {
      throw new ImageOrderPending('无法确认 Astra 后台生图能力，已停止提交。请检查连接后刷新。', { cause: error });
    }
  }
  return host.hasCapability('image-tasks');
}

async function accountForTasks() {
  const host = imageTaskHost();
  if (!host) throw Error('后台生图不可用，请刷新页面。');
  const [info, view] = await Promise.all([host.fetchCapabilities(), host.orbitView()]);
  if (!host.hasCapability('image-tasks')) throw new ImageOrderPending('Astra 后台生图暂不可用，请刷新后核对订单。');
  if (!info.userHandle || info.userHandle !== view.account) throw Error('Astra 账户已变更，请刷新页面。');
  return info.userHandle;
}

export async function verifyTaskAccount(account: string) {
  try {
    if (account === await accountForTasks()) return;
  } catch (error) {
    throw new ImageOrderPending('未能确认原账户。' + pending, { cause: error });
  }
  throw new ImageOrderPending('账户已切换，请返回原账户的星绘画廊领取成品。');
}

function request(account: string, path: string, init: RequestInit) {
  const headers = new Headers(ctx().getRequestHeaders());
  headers.set('X-Astra-Account', encodeURIComponent(account));
  return fetch(root + path, { ...init, headers, cache: 'no-store', redirect: 'error' });
}

function validate(task: ImageTask) {
  if (!uuid.test(task?.id) || !['image','novelai'].includes(task.kind) ||
      !['running','ready','pending','uncertain','failed'].includes(task.state) ||
      (task.state === 'ready' && !asset.test(task.url ?? ''))) throw Error('Astra 生图任务返回了无效数据。');
  return task;
}

export async function listImageTasks(signal: AbortSignal) {
  const account = await accountForTasks();
  const response = await request(account, '', { signal });
  if (!response.ok) throw Error('后台生图列表读取失败（HTTP ' + response.status + '）');
  const { tasks }: { tasks: ImageTask[] } = await response.json();
  return { account, tasks: tasks.map(validate) };
}

export async function acknowledgeImageTask({ account, id }: TaskReceipt, current?: () => boolean) {
  await verifyTaskAccount(account);
  if (current && !current()) return;
  const response = await request(account, '/' + id + '/ack', { method: 'POST' });
  if (response.status !== 204) throw Error('后台生图确认失败（HTTP ' + response.status + '），请刷新列表。');
}

// 发送前绑定具体档案。目标只包含摘要，不传聊天正文、角色名或密钥。
export function floorImageTask(target: IllustrationTarget, owner: string, redraw: string,
  signal: AbortSignal, checkCurrent: () => void, progress: (text: string) => void) {
  const binding = JSON.stringify([owner, target.chat, target.floor, target.swipe, redraw]);
  let sent = false;
  return async (kind: Kind, relay: RelayRequest) => {
    if (sent) throw new ImageOrderPending(pending);
    const account = await accountForTasks();
    const id = crypto.randomUUID();
    const key = bytesToHex(sha256(new TextEncoder().encode(binding)));
    const body = JSON.stringify({ id, kind, target: key, request: await serializeRelay(kind, relay) });
    checkCurrent();
    signal.throwIfAborted();
    sent = true;
    progress('Astra 后台生图中，离开后可在星绘画廊领取。');
    try {
      // POST 丢回执时只能按原 id 查单。409 的旧单可能来自其他设备，不能套用本次画面参数。
      let response: Response;
      try {
        response = await request(account, '', { method: 'POST', body, signal });
      } catch (error) {
        if (!(error instanceof TypeError) || signal.aborted) throw error;
        response = await request(account, '/' + id, { signal });
      }
      if (response.status === 409) throw new ImageOrderPending('这个位置已有未确认订单。' + pending);
      for (;;) {
        if (response.status !== 200) throw new ImageOrderPending('订单状态未确认（HTTP ' + response.status + '）。' + pending);
        const task = validate(await response.json());
        if (task.id !== id || task.target !== key || task.kind !== kind) throw new ImageOrderPending('订单与当前请求不匹配。' + pending);
        if (task.state === 'ready') {
          const remoteUrl = task.url!;
          const mime = remoteUrl.endsWith('.jpg') ? 'image/jpeg' : remoteUrl.endsWith('.webp') ? 'image/webp' : 'image/png';
          return { remoteUrl, mime, receipt: { account, id } };
        }
        if (task.state !== 'running') {
          const reason = { failed:'后台生图失败。', uncertain:'订单结果不明，可能已扣费。', pending:'供应商已接单，成品尚未返回。' };
          throw new ImageOrderPending(reason[task.state] + pending);
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
        checkCurrent();
        response = await request(account, '/' + id, { signal });
      }
    } catch (error) {
      if (signal.aborted || error instanceof ImageOrderPending) throw error;
      throw new ImageOrderPending('订单查询中断。' + pending, { cause: error });
    }
  };
}

export type SubmitImageTask = ReturnType<typeof floorImageTask>;
