import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { resolveInitialBonusCast, saveBonusCastMemory } from '../core/illust';
import { captureBonusCastTarget } from './BonusBoxDialog';

vi.mock('../tools/illust/engine', () => ({}));

const guest = { name: '小雀', appearanceTags: 'brown feathers', outfitTags: 'blue scarf' };
const message = { name: '阿兰', mes: '小路走过木桥。', swipe_id: 0, send_date: '123', gen_started: '456' };
const fixture = {
  chatId: '旧值', getCurrentChatId: () => '存档甲', characterId: 0, groupId: null as number | null,
  characters: [{ avatar: 'a.png' }, { avatar: 'b.png' }], groups: [] as { id: number; chats?: string[] }[],
  chat: [{ ...message }, { ...message }],
};
let room: typeof fixture;
let stored: string;
beforeEach(() => {
  room = { ...fixture, chat: [{ ...message }, { ...message }] };
  stored = '{}';
  vi.stubGlobal('window', {
    SillyTavern: { getContext: () => room },
    localStorage: {
      getItem: () => stored,
      setItem: (key: string, value: string) => {
        expect(key).toBe('stm_bonus_cast_memory_v1');
        stored = value;
      },
    },
  });
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function open(floor: number) {
  return resolveInitialBonusCast({ ...captureBonusCastTarget(floor), availableNames: ['阿兰', '小路'] });
}

it('同文楼层、同楼不同 Swipe 各自记住有效常驻、访客资料和空镜，切档与单群同号隔离', () => {
  const key = captureBonusCastTarget(0).targetKey;
  saveBonusCastMemory(key, ['阿兰', '已移除'], [guest]);
  expect(open(1)).toMatchObject({ selectedNames: ['小路'], guestCast: [], fromMemory: false });
  room.chat[0].swipe_id = 1;
  expect(open(0).fromMemory).toBe(false);
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], []);
  for (let pass = 0; pass < 3; pass++) {
    room.chat[0].swipe_id = 0;
    expect(open(0)).toMatchObject({ selectedNames: ['阿兰'], guestCast: [guest], fromMemory: true });
    room.chat[0].swipe_id = 1;
    expect(open(0)).toMatchObject({ selectedNames: [], guestCast: [], explicitEmpty: true });
  }
  room.chat[0].swipe_id = 0;
  room.groupId = 0;
  expect(open(0).fromMemory).toBe(false);
  room.groupId = null;
  room.characterId = 1;
  expect(open(0).fromMemory).toBe(false);
  room.characterId = 0;
  room.getCurrentChatId = () => '存档乙';
  expect(open(0).fromMemory).toBe(false);
  room.getCurrentChatId = () => '存档甲';
  expect(open(0).guestCast).toEqual([guest]);
  expect(fetch).not.toHaveBeenCalled();
  expect(stored).not.toContain(message.mes);
  expect(Object.keys(JSON.parse(stored))).toHaveLength(2);
});

it('只读旧聊天名单，新确认不覆盖它，无法辨认归属的同号旧记录不套用', () => {
  saveBonusCastMemory('a.png::存档甲', ['阿兰'], [guest]);
  expect(open(0).guestCast).toEqual([guest]);
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], []);
  expect(open(0).explicitEmpty).toBe(true);
  expect(open(1).guestCast).toEqual([guest]);
  room.characterId = 1;
  room.groups = [{ id: 1 }];
  saveBonusCastMemory('1::存档甲', [], [guest]);
  expect(open(0).fromMemory).toBe(false);
  room.groupId = 1;
  expect(open(0).fromMemory).toBe(false);
  room.groupId = null;
  room.groups = [{ id: 0, chats: ['存档甲'] }];
  expect(open(0).fromMemory).toBe(false);
  room.groups = [{ id: 1, chats: ['存档乙'] }];
  expect(open(0).fromMemory).toBe(false);
  saveBonusCastMemory('b.png::存档甲', [], [guest]);
  expect(open(0).guestCast).toEqual([guest]);
});

it('角色重新排序后，同名聊天不读旧序号名单，仍能找回对应头像和楼层的记录', () => {
  room.characterId = 1;
  const key = captureBonusCastTarget(0).targetKey;
  saveBonusCastMemory('1::存档甲', [], [guest]);
  saveBonusCastMemory(key, ['阿兰'], []);
  const before = stored;
  room.characters = [fixture.characters[1], fixture.characters[0]];
  expect(open(0)).toMatchObject({ fromMemory: false, guestCast: [], selectedNames: ['小路'] });
  room.chat[0].swipe_id = 1;
  expect(open(0).guestCast).toEqual([]);
  room.characterId = 0;
  room.chat[0].swipe_id = 0;
  expect(open(0)).toMatchObject({ fromMemory: true, selectedNames: ['阿兰'] });
  expect(stored).toBe(before);
  saveBonusCastMemory('a.png::存档甲', [], [guest]);
  room.characterId = 1;
  expect(open(0).guestCast).toEqual([guest]);
});

it('完整正文、生成时间或发送时间变化时不复用，插图、盲盒标记和重载后仍能找回', () => {
  const story = '岸'.repeat(200) + '甲' + '灯'.repeat(200);
  room.chat[0] = { ...message, mes: story + '  \n' };
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], [guest]);
  const bonus = '<bbi_image>图片<size>portrait</size><bonus>{"title":"灯"}</bonus></bbi_image>';
  const scene = '<bbi_image>图片<size>landscape</size></bbi_image>';
  room.chat[0] = { ...message, mes: story + '\n' + scene + '\n\n' + bonus };
  Object.assign(room.chat[0], { extra: { starmap_illust: ['图'] }, swipe_info: [{ extra: {} }] });
  expect(open(0).guestCast).toEqual([guest]);
  for (const diff of [{ mes: story.replace('甲', '乙') }, { mes: story + scene },
    { mes: story, gen_started: '789' }, { mes: story, send_date: '999' }]) {
    room.chat[0] = { ...message, ...diff };
    expect(open(0).fromMemory).toBe(false);
  }
});

it('删楼后同号同文仍按发送时间区分，缺顶层时间时认当前 Swipe 的时间', () => {
  room.chat[1].send_date = '新楼';
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], [guest]);
  room.chat.splice(0, 1);
  expect(open(0).fromMemory).toBe(false);
  const slot = { send_date: '旧楼' };
  Object.assign(room.chat[0], { send_date: undefined, swipe_info: [slot] });
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], [guest]);
  slot.send_date = '新楼';
  expect(open(0).fromMemory).toBe(false);
  room.getCurrentChatId = () => '';
  saveBonusCastMemory(captureBonusCastTarget(0).targetKey, [], [guest]);
  expect(Object.keys(JSON.parse(stored))).toHaveLength(2);
});

it('同一毫秒连续保存仍只保留最近 60 条，重新确认的名单和新名单都保留', () => {
  vi.spyOn(Date, 'now').mockReturnValue(123);
  for (let i = 0; i < 60; i++) saveBonusCastMemory('floor:' + i, ['阿兰'], []);
  saveBonusCastMemory('floor:0', [], []);
  saveBonusCastMemory('floor:60', [], [guest]);
  const records = JSON.parse(stored);
  expect(Object.keys(records)).toHaveLength(60);
  expect(records['floor:0'].explicitEmpty).toBe(true);
  expect(records['floor:1']).toBeUndefined();
  expect(records['floor:60'].guestCast).toEqual([guest]);
});
