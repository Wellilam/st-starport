import { beforeEach, expect, it, vi } from 'vitest';
import { createVersion, switchVersion, versionsOf } from './versions';
import { emptyRecord, isRecordEmpty } from '../../core/cards';

const { c, cards, busy, setAttached } = vi.hoisted(() => ({
  c: { characters: ['a','b','c'].map(avatar => ({ avatar, name: '同名' })), characterId: 0,
    chat: [{ mes: '原文' }], getCurrentChatId: vi.fn(), getRequestHeaders: () => ({}),
    selectCharacterById: vi.fn(), openCharacterChat: vi.fn() },
  cards: {} as Record<string, any>, busy: vi.fn(), setAttached: vi.fn(),
}));
vi.mock('../../st/st', () => ({ ctx: () => c, currentCharacter: () => c.characters[c.characterId], settings: () => ({ cards }), chatBusy: busy }));
vi.mock('../../shell/characters', () => ({ duplicateCharacter: async () => 'b' }));
vi.mock('../env/setup', () => ({ attachedBooks: () => ['附加'], setAttached }));
vi.mock('./cards', () => ({
  findChar: (avatar: string) => ({ char: c.characters.find(ch => ch.avatar === avatar), chid: c.characters.findIndex(ch => ch.avatar === avatar) }),
  updateRecord: (avatar: string, _: string, patch: object) => { cards[avatar] = patch; },
}));
const from = { avatar: 'a', chat: '第一档' };
const disk = [{ chat_metadata: { integrity: 'old', main_chat: 'parent', world_info: '旧书', state: true } },
  { mes: '原文', swipes: ['原文','候选'], extra: { bookmark_link: '旧档', keep: true } }];
beforeEach(() => {
  vi.clearAllMocks();
  c.characterId = 0;
  c.getCurrentChatId.mockReturnValue(from.chat);
  busy.mockReturnValue(false);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json(disk)).mockResolvedValueOnce(Response.json({ ok: true })));
  c.selectCharacterById.mockImplementation((id: number) => { c.characterId = id; });
  c.openCharacterChat.mockImplementation((file: string) => c.getCurrentChatId.mockReturnValue(file));
});
it('按复制返回的文件关联，保留独立绑定，不合并其他同名卡', async () => {
  await createVersion('a', '雪夜');
  expect(isRecordEmpty({ ...emptyRecord('同名'), ...cards.a })).toBe(false);
  expect(versionsOf('b').map(v => v.label)).toEqual(['原版','雪夜']);
  expect(setAttached).toHaveBeenCalledWith('b', ['附加']);
  await expect(createVersion('a', '雪夜')).rejects.toThrow('未使用');
  await switchVersion('b');
  expect(fetch).not.toHaveBeenCalled();
});
it('续聊只写目标新档，保留候选和普通元数据，去掉原档链接', async () => {
  await switchVersion('b', from);
  const calls = vi.mocked(fetch).mock.calls;
  expect(calls.map(call => call[0])).toEqual(['/api/chats/get','/api/chats/save']);
  const body = JSON.parse(String(calls[1][1]?.body));
  expect(body).toMatchObject({ avatar_url: 'b', chat: [{ chat_metadata: { state: true } }, { swipes: ['原文','候选'] }] });
  expect(body.chat[0].chat_metadata).toEqual({ state: true });
  expect(body.chat[1].extra).toEqual({ keep: true });
  expect(body.file_name).not.toEqual(from.chat);
  expect(c.openCharacterChat).toHaveBeenCalledWith(body.file_name);
});
it('同卡换档、其他卡、编辑或读取期间换档都不能写目标', async () => {
  busy.mockReturnValueOnce(true);
  await expect(switchVersion('b',from)).rejects.toThrow('编辑');
  c.characterId = 2;
  await expect(switchVersion('b',from)).rejects.toThrow('变化');
  c.characterId = 0;
  c.getCurrentChatId.mockReturnValueOnce('第二档');
  await expect(switchVersion('b',from)).rejects.toThrow('变化');
  c.getCurrentChatId.mockReturnValueOnce(from.chat).mockReturnValueOnce('第二档');
  await expect(switchVersion('b',from)).rejects.toThrow('变化');
  expect(fetch).toHaveBeenCalledOnce();
});
it('切卡失败后不在原卡打开新文件', async () => {
  c.selectCharacterById.mockImplementationOnce(() => false);
  await expect(switchVersion('b',from)).rejects.toThrow('已保存副本');
  expect(c.openCharacterChat).not.toHaveBeenCalled();
});
