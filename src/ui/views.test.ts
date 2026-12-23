import { afterEach, describe, expect, it } from 'vitest';
import {
  closeSheet,
  openGlobal, openDetail, goBack, shellActive,
  globalTab,
  openStarPortPreset,
  openStarPortPresetParams,
  openStarPortWorldbook,
  requestedPreset,
  requestedWorldBook,
  setGlobalTab,
  sheetOpen,
} from './views';

afterEach(() => {
  shellActive.value = false;
  closeSheet();
  setGlobalTab('personas');
});

describe('星航台工作台跳转', () => {
  it.each([false, true])('星航台和详情使用同一工作台，三栏开关 %s', shell => {
    shellActive.value = shell;
    openGlobal('settings');
    expect(sheetOpen.value).toBe(true);
    openDetail({ kind: 'world', name: '图鉴' }, '返回');
    goBack();
    expect(sheetOpen.value).toBe(true);
    expect(globalTab.value).toBe('settings');
    closeSheet();
    openDetail({ kind: 'card', avatar: 'a.png' }, '返回');
    expect(sheetOpen.value).toBe(true);
    goBack();
    expect(sheetOpen.value).toBe(false);
  });

  it('原生模式保留显式停靠入口', () => {
    openGlobal('cards', { asSheet: false });
    expect(sheetOpen.value).toBe(false);
  });

  it('同时传递预设名称和目标页签', () => {
    openStarPortPreset(' 角色专用预设 ', { asSheet: true, tab: 'convert' });

    expect(sheetOpen.value).toBe(true);
    expect(globalTab.value).toBe('presets');
    expect(requestedPreset.value).toEqual({ name: '角色专用预设', tab: 'convert' });
  });

  it('新跳转替换尚未处理的工作台请求', () => {
    openStarPortWorldbook('附加世界书', { tab: 'stitch' });
    expect(globalTab.value).toBe('worlds');
    expect(requestedWorldBook.value).toEqual({ name: '附加世界书', tab: 'stitch' });

    openStarPortPresetParams('reply');
    expect(requestedWorldBook.value).toBeNull();
    expect(requestedPreset.value).toEqual({ name: '', tab: 'params', paramField: 'reply' });
  });

  it('离开页签或关闭星航台时丢弃尚未处理的请求', () => {
    openStarPortPreset('专用预设', { tab: 'stitch' });
    setGlobalTab('cards');
    expect(requestedPreset.value).toBeNull();

    openStarPortWorldbook('附加世界书', { asSheet: true });
    closeSheet();
    expect(requestedWorldBook.value).toBeNull();
  });
});
