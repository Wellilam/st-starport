import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { jumpToChatFloor, setPerfFloorWindowEnabled } from './perfEngine';

const { host, load } = vi.hoisted(() => ({
  host: { chatId: 'a', chat: [{}, {}, {}] },
  load: vi.fn(),
}));
vi.mock('../st/st', () => ({ ctx: () => host, stModule: load, settings: () => ({}), saveSettings: vi.fn() }));

const jump = vi.fn();
const more = vi.fn();
const floor = {
  classList: { contains: () => false, add: vi.fn(), remove: vi.fn() },
  scrollIntoView: vi.fn(),
};
let mounted: number;
beforeEach(() => {
  vi.useFakeTimers();
  host.chatId = 'a';
  mounted = 2;
  vi.stubGlobal('__TAURITAVERN__', { api: { chatSurface: { isManagedOwnershipRequired: () => true } } });
  const chat = { querySelector(selector: string) {
    if (selector === ':scope > .mes') return { getAttribute: () => String(mounted) };
    return selector.endsWith(`.mes[mesid="${mounted}"]`) ? floor : null;
  } };
  vi.stubGlobal('document', { getElementById: () => chat });
  load.mockResolvedValue({ jumpBoundedChatSurfaceToMessage: jump, isBoundedChatSurfaceView: () => true, showMoreMessages: more });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('TT 通过宿主定位第 0 楼，等挂载再高亮，不重复滚动或展开历史', async () => {
  const pending = jumpToChatFloor(0);
  await vi.advanceTimersByTimeAsync(50);
  expect(load).toHaveBeenCalledWith('/script.js');
  expect(jump).toHaveBeenCalledWith(0);
  expect(floor.classList.add).not.toHaveBeenCalled();
  mounted = 0;
  await vi.advanceTimersByTimeAsync(50);
  expect(await pending).toBe(true);
  expect(floor.classList.add).toHaveBeenCalledWith('stm-catalog-target');
  expect(floor.scrollIntoView).not.toHaveBeenCalled();
  expect(more).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('读取宿主接口期间切聊天不执行跳转，等待期间切聊天不高亮同号楼', async () => {
  const early = jumpToChatFloor(0);
  host.chatId = 'b';
  expect(await early).toBe(false);
  expect(jump).not.toHaveBeenCalled();
  const late = jumpToChatFloor(1);
  await vi.advanceTimersByTimeAsync(10);
  host.chatId = 'c';
  mounted = 1;
  await vi.runAllTimersAsync();
  expect(await late).toBe(false);
  expect(floor.classList.add).not.toHaveBeenCalled();
});

it('连续跳转只高亮最后一次，丢弃前次迟到的挂载', async () => {
  const first = jumpToChatFloor(1);
  await vi.advanceTimersByTimeAsync(10);
  expect(await jumpToChatFloor(2)).toBe(true);
  mounted = 1;
  await vi.runAllTimersAsync();
  expect(await first).toBe(false);
  expect(floor.classList.add).toHaveBeenCalledTimes(1);
});

it('TT 拦住无效楼号，挂载超时后不触发普通翻页', async () => {
  for (const id of [-1, 0.3, 3]) expect(await jumpToChatFloor(id)).toBe(false);
  expect(jump).not.toHaveBeenCalled();
  const result = jumpToChatFloor(1);
  await vi.advanceTimersByTimeAsync(1100);
  expect(await result).toBe(false);
  expect(more).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('TT 宿主拒绝离开编辑器时保留现场并报告失败', async () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const error = new Error('active editor');
  jump.mockImplementation(() => { throw error; });
  expect(await jumpToChatFloor(0)).toBe(false);
  expect(warning).toHaveBeenCalledWith(expect.any(String), error);
  expect(more).not.toHaveBeenCalled();
  expect(floor.classList.add).not.toHaveBeenCalled();
});

it('普通翻页加载期间切换聊天也不滚动新楼层', async () => {
  vi.stubGlobal('__TAURITAVERN__', undefined);
  more.mockImplementation(() => { host.chatId = 'b'; mounted = 0; });
  expect(await jumpToChatFloor(0)).toBe(false);
  expect(floor.scrollIntoView).not.toHaveBeenCalled();
});

it('仅为未托管的历史楼层批量测量内容盒，保留短楼和小数高度，末八楼常醒', () => {
  const log: string[] = [];
  const floors = Array.from({ length: 12 }, (_, i) => ({
    getAttribute: () => String(i),
    querySelectorAll: () => [],
    classList: { contains: () => false, add: vi.fn() },
    style: { setProperty: vi.fn(() => log.push('write')) },
    getBoundingClientRect: () => { log.push('read'); return { height: i === 0 ? 131.5 : 24 }; },
    contentVisibility: ['visible', 'auto', 'hidden', 'visible'][i],
    paddingTop: '10px', paddingBottom: '6px', borderTopWidth: '1px', borderBottomWidth: '2px',
  }));
  vi.stubGlobal('window', { innerWidth: 1366 });
  vi.stubGlobal('document', { getElementById: (id: string) => id === 'chat' ? { querySelectorAll: () => floors } : null });
  vi.stubGlobal('getComputedStyle', (m: unknown) => m);
  setPerfFloorWindowEnabled(true);
  expect(log).toEqual([]); // 虚拟列表
  vi.stubGlobal('__TAURITAVERN__', undefined);
  setPerfFloorWindowEnabled(true);
  expect(log).toEqual(['read', 'read', 'write', 'write']);
  expect(floors[0].style.setProperty).toHaveBeenCalledWith('--stm-floor-h', '112.5px');
  expect(floors[3].style.setProperty).toHaveBeenCalledWith('--stm-floor-h', '5px');
  for (const [i, m] of floors.entries()) {
    expect(m.classList.add.mock.calls).toEqual(i === 0 || i === 3 ? [['stm-mes-hibernate']] : []);
  }
});

it.each(['普通酒馆', 'TT 无跳转接口', 'TT 非虚拟视图'])('%s 仍能展开历史并定位', async mode => {
  if (mode === '普通酒馆') vi.stubGlobal('__TAURITAVERN__', undefined);
  if (mode === 'TT 无跳转接口') load.mockResolvedValue({ showMoreMessages: more });
  if (mode === 'TT 非虚拟视图') load.mockResolvedValue({
    isBoundedChatSurfaceView: () => false, jumpBoundedChatSurfaceToMessage: jump, showMoreMessages: more,
  });
  more.mockImplementation(() => { mounted = 0; });
  expect(await jumpToChatFloor(0)).toBe(true);
  expect(more).toHaveBeenCalledOnce();
  expect(jump).not.toHaveBeenCalled();
  expect(floor.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
});
