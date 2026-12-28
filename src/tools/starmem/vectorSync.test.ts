import { afterEach, expect, it, vi } from 'vitest';
import * as memory from '../../core/starmem';
import { settings } from '../../st/st';
import {
  abortStarMemVectorSync, starMemVectorBusy, starMemVectorHealth, starMemVectorIndexedCount,
  starMemVectorProgress, starMemVectorStatus, syncStarMemVectorsNow,
} from './engine';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  starMemVectorHealth.value = 'idle';
  starMemVectorIndexedCount.value = 0;
  starMemVectorStatus.value = '';
});

const normalCalls = 'list delete:1 insert:3';
it.each([
  ['正常', '', '', normalCalls],
  ['删除 500', '向量删除失败 (500)', 'list delete:1', normalCalls],
  ['删除断网', '网络连接失败', 'list delete:1', normalCalls],
  ['删除时暂停', '已暂停索引同步', 'list delete:1', normalCalls],
  ['只删时暂停', '已暂停索引同步', 'list delete:1', 'list delete:1'],
  ['写入 500', '向量写入失败 (500)', normalCalls, 'list insert:3'],
  ['无效 JSON', '向量列表解析失败', 'list', normalCalls],
  ['非数组', '向量列表格式错误', 'list', normalCalls],
])('星忆宿主向量同步与重试：%s', async (fault, message, failedCalls, successCalls) => {
  const context = { extensionSettings: {}, getRequestHeaders: () => ({}) };
  const toastr = { success: vi.fn(), warning: vi.fn() };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context }, toastr });
  settings().starMem = memory.normalizeStarMemConfig({ vectorEnabled: true, vectorChannelId: 'st-native' });
  const archive = memory.createEmptyStarMemArchive('test');
  vi.spyOn(memory, 'collectStarMemVectorDocs').mockReturnValue([2, 3].map(hash => ({
    hash, docKey: 'know:' + hash, kind: 'knowing', text: '记忆' + hash, owner: '小林', floor: 1,
  })));
  const initial = fault === '只删时暂停' ? [1, 2, 3] : [1, 2];
  const saved = new Set(initial);
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (url === '/api/vector/list') {
      calls.push('list');
      if (fault === '无效 JSON') return new Response('{');
      if (fault === '非数组') return Response.json({ hashes: [...saved] });
      return Response.json([...saved]);
    }
    if (url === '/api/vector/delete') {
      calls.push('delete:' + body.hashes.join(','));
      if (fault === '删除 500') return new Response(null, { status: 500 });
      if (fault === '删除断网') throw new TypeError('Failed to fetch');
      if (fault.endsWith('暂停')) abortStarMemVectorSync();
      init.signal!.throwIfAborted();
      for (const hash of body.hashes) saved.delete(hash);
    } else if (url === '/api/vector/insert') {
      const hashes = body.items.map((item: { hash: number }) => item.hash);
      calls.push('insert:' + hashes.join(','));
      if (fault === '写入 500') return new Response(null, { status: 500 });
      for (const hash of hashes) saved.add(hash);
    } else throw new Error(url);
    return new Response(null, { status: 204 });
  });

  if (failedCalls) {
    const ok = await syncStarMemVectorsNow(archive, { manualToast: true });
    const paused = fault.endsWith('暂停');
    expect({ ok, saved: [...saved], health: starMemVectorHealth.value, success: toastr.success.mock.calls }).toEqual({
      ok: false, saved: fault === '写入 500' ? [2] : initial,
      health: paused ? 'idle' : 'error', success: [],
    });
    expect(starMemVectorStatus.value).toContain(message);
    expect(toastr.warning).toHaveBeenCalledTimes(paused ? 0 : 1);
    expect(starMemVectorIndexedCount.value).toBe(0);
    expect(starMemVectorBusy.value).toBe(false);
    expect(starMemVectorProgress.value).toBeNull();
    expect(calls.join(' ')).toBe(failedCalls);
    calls.length = 0;
    fault = '';
  }
  expect(await syncStarMemVectorsNow(archive, { manualToast: true }), starMemVectorStatus.value).toBe(true);
  expect(calls.join(' ')).toBe(successCalls);
  expect([...saved]).toEqual([2, 3]);
  expect(starMemVectorHealth.value).toBe('ok');
  expect(starMemVectorIndexedCount.value).toBe(2);
  expect(starMemVectorStatus.value).toBe('已索引 2 条');
  expect(toastr.success).toHaveBeenCalledTimes(1);
});
