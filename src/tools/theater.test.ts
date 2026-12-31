import { beforeEach, describe, expect, it, vi } from 'vitest';

const host = vi.hoisted(() => ({
  chatId: 'A', avatar: 'one.png', chat: [] as Record<string, unknown>[],
  saveChat: vi.fn(), addOneMessage: vi.fn(), updateMessageBlock: vi.fn(),
  toast: vi.fn(), memo: vi.fn(), request: vi.fn(),
}));
vi.mock('../st/st', () => ({
  ctx: () => host, currentCharacter: () => ({ avatar: host.avatar, name: '测试' }),
  settings: () => ({ theater: { includeWorldbook: false, includeChat: false, includeMvuState: false,
    autoSaveToNotebook: true, stream: true, drawMode: 'adhoc' } }),
  toast: host.toast,
}));
vi.mock('../st/personas', () => ({ currentPersona: () => '' }));
vi.mock('../st/saveFile', () => ({}));
vi.mock('../core/requestAudit', () => ({ startRequestAudit: () => ({ complete: vi.fn() }) }));
vi.mock('./notebook', () => ({ upsertMemo: host.memo }));
vi.mock('./studio/apiVault', () => ({
  ensureApiVaultLoaded: async () => {}, subApiAuth: async () => ({}),
  requestChatViaStProxy: host.request, requestChatViaStPreset: host.request,
}));
vi.mock('./illust/engine', () => ({ resolveSubApiEndpoint: () => ({ model: 'test' }) }));
vi.mock('./cards/cards', () => ({}));
vi.mock('./studio/personaWeaver', () => ({}));
vi.mock('./vars/vars', () => ({}));

import {
  clearTheaterRecentDrafts, continueTheaterGeneration, generateTheater, injectTheaterIntoChat,
  stopTheaterGeneration, theaterBusy, theaterOutput, theaterRecentDrafts, theaterSurfaceVisible,
} from './theater';

beforeEach(() => {
  vi.clearAllMocks();
  host.chatId = 'A';
  host.avatar = 'one.png';
  host.chat = [{ mes: '原文', swipes: ['原文'], swipe_id: 0, swipe_info: [{}] }];
  theaterSurfaceVisible.value = true;
  clearTheaterRecentDrafts();
});

describe('小剧场存档归属', () => {
  it.each(['append-last', 'add-swipe', 'new-message'] as const)('宿主拒绝 %s 时恢复聊天并保留面板', async mode => {
    const before = structuredClone(host.chat);
    host.saveChat.mockResolvedValueOnce(false);
    expect(await injectTheaterIntoChat('新剧场', mode)).toBe(false);
    expect(host.chat).toStrictEqual(before);
    expect(host.addOneMessage).not.toHaveBeenCalled();
    expect(host.updateMessageBlock).not.toHaveBeenCalled();
    expect(host.toast.mock.calls.map(c => c[0])).toEqual(['error']);
  });

  it('兼容保存成功返回 void，追加后正文和当前回复同步', async () => {
    host.saveChat.mockResolvedValueOnce(undefined);
    expect(await injectTheaterIntoChat('内容', 'append-last')).toBe(true);
    expect(host.chat[0]).toMatchObject({ mes: '原文\n\n内容', swipes: ['原文\n\n内容'] });
    expect(host.updateMessageBlock).toHaveBeenCalledOnce();
  });

  it('同角色另一档和同名角色都不能把原档暂存带入续写', async () => {
    host.request.mockResolvedValueOnce('第一段').mockResolvedValueOnce('第二段');
    await generateTheater('测试');
    host.chatId = 'B';
    expect(await continueTheaterGeneration()).toBe('');
    host.chatId = 'A';
    host.avatar = 'two.png';
    expect(await continueTheaterGeneration()).toBe('');
    expect(host.request).toHaveBeenCalledOnce();
    host.avatar = 'one.png';
    expect(await continueTheaterGeneration()).toContain('第二段');
    expect(theaterRecentDrafts.value).toHaveLength(1);
  });

  it('请求返回时已切卡，不写到新角色手账', async () => {
    host.request.mockImplementationOnce(async () => { host.avatar = 'two.png'; return '旧档结果'; });
    expect(await generateTheater('测试')).toBe('');
    expect(host.memo).not.toHaveBeenCalled();
    expect(theaterOutput.value).toBe('');
  });

  it('停止后旧请求迟到，不覆盖新稿或解除新请求的忙状态', async () => {
    let resolveOld!: (s: string) => void;
    let resolveNew!: (s: string) => void;
    host.request.mockImplementationOnce(({ onStreamText }) => {
      onStreamText('旧稿');
      return new Promise<string>(r => { resolveOld = r; });
    }).mockImplementationOnce(({ onStreamText }) => {
      onStreamText('新稿');
      return new Promise<string>(r => { resolveNew = r; });
    });
    const first = generateTheater('第一轮');
    await vi.waitFor(() => expect(theaterOutput.value).toBe('旧稿'));
    stopTheaterGeneration();
    const second = generateTheater('第二轮');
    await vi.waitFor(() => expect(theaterOutput.value).toBe('新稿'));
    resolveOld('迟到');
    await first;
    expect(theaterBusy.value).toBe(true);
    expect(theaterOutput.value).toBe('新稿');
    resolveNew('新稿完成');
    await second;
    expect(theaterRecentDrafts.value.map(d => [d.status, d.content])).toEqual([['done', '新稿完成'], ['stopped', '旧稿']]);
  });
});
