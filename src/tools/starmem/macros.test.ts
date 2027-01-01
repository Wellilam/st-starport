import { afterEach, expect, it, vi } from 'vitest';
import { createEmptyStarMemArchive, normalizeStarMemConfig } from '../../core/starmem';

// 宏注册不打开抽屉，也不调用生图与人设生成。避免每次重置注册表都加载整套界面。
vi.mock('../../shell/drawers', () => ({}));
vi.mock('../illust/engine', () => ({}));
vi.mock('../studio/personaWeaver', () => ({}));

const names = ['starmem_static', 'starmem_state', 'starmem_recall', 'starmem_dynamic', 'starmem', 'starmem_clock'];
type Macro = { handler: () => string; description: string };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  { label: '双接口、新引擎开启', enabled: true, modern: true, legacy: true, useRegistry: true },
  { label: '仅新注册表', enabled: true, modern: true, legacy: false, useRegistry: true },
  { label: '双接口、新引擎关闭', enabled: false, modern: true, legacy: true, useRegistry: false },
  { label: '旧酒馆', enabled: undefined, modern: false, legacy: true, useRegistry: false },
  { label: '开启新引擎但缺少注册方法', enabled: true, modern: false, legacy: true, useRegistry: false },
])('$label 只按顺序注册一次，六个宏随当前聊天与配置取值', async ({ enabled, modern, legacy, useRegistry }) => {
  const { installStarMemRuntime, currentStarMemChatKey, starMemActiveArchive, computeCurrentStarMemPreview } = await import('./engine');
  const { settings } = await import('../../st/st');
  const registered: Macro[] = [];
  const registerMacro = vi.fn((_name: string, handler: Macro['handler'], description: string) => {
    registered.push({ handler, description });
  });
  const registry = {
    registerMacro: vi.fn((_name: string, definition: Macro) => {
      registered.push(definition);
    }),
  };
  const host = {
    eventSource: { on: vi.fn() }, eventTypes: {}, extensionSettings: {},
    characterId: 0, characters: [{ avatar: 'test.png', name: '林七' }], getCurrentChatId: () => 'chat',
    chat: [{ is_user: true, mes: '顾明去哪里了？' }],
    powerUserSettings: enabled === undefined ? undefined : { experimental_macro_engine: enabled },
    macros: modern ? { registry } : undefined,
    registerMacro: legacy ? registerMacro : undefined,
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => host } });
  vi.stubGlobal('StarMemAPI', undefined);
  const cfg = normalizeStarMemConfig({ enabled: false, algoRecallEnabled: false, storyClockEnabled: true, storyClockCustomPrompt: '报时' });
  settings().starMem = cfg;
  installStarMemRuntime();
  installStarMemRuntime();
  expect(registry.registerMacro.mock.calls.map(([name]) => name)).toEqual(useRegistry ? names : []);
  expect(registerMacro.mock.calls.map(([name]) => name)).toEqual(useRegistry ? [] : names);
  if (useRegistry) expect(registry.registerMacro.mock.contexts.every(receiver => receiver === registry)).toBe(true);
  for (const macro of registered) {
    expect(macro.description).toMatch(/^星港·星忆：/);
    expect(macro.handler()).toBe('');
  }

  cfg.enabled = true;
  const archive = createEmptyStarMemArchive(currentStarMemChatKey(), '林七');
  archive.frozenStaticBlock = '旧约';
  archive.stage.location = '花园';
  archive.characters['顾明'] = { name: '顾明', identity: '调音师', currentMood: '', unresolvedMind: '',
    attitudeToUser: '', recentAnswered: [], relations: {}, memories: [], updatedFloor: 1 };
  starMemActiveArchive.value = archive;
  const preview = computeCurrentStarMemPreview();
  expect(preview.statePrompt).toContain('花园');
  expect(preview.recallPrompt).toContain('调音师');
  expect(registered.map(m => m.handler())).toEqual([
    '旧约', preview.statePrompt, preview.recallPrompt, preview.dynamicPrompt, '旧约\n\n' + preview.dynamicPrompt, '报时',
  ]);

  archive.frozenStaticBlock = '';
  archive.stage.location = '码头';
  host.chat[0].mes = '出发';
  cfg.storyClockEnabled = false;
  const next = computeCurrentStarMemPreview();
  expect(next.statePrompt).toContain('码头');
  expect(registered.map(m => m.handler())).toEqual(['', next.statePrompt, '', next.dynamicPrompt, next.dynamicPrompt, '']);
  cfg.storyClockEnabled = true;
  cfg.cardPolicies['test.png'] = 'off';
  expect(registered.every(m => m.handler() === '')).toBe(true);
  cfg.cardPolicies['test.png'] = 'on';
  host.getCurrentChatId = () => '';
  expect(registered.every(m => m.handler() === '')).toBe(true);
});

it('新注册表保留已有宏，只补缺项，不重复调用旧接口', async () => {
  const { installStarMemRuntime } = await import('./engine');
  const registry = { hasMacro: (name: string) => name === 'starmem_state', registerMacro: vi.fn() };
  const host = {
    eventSource: { on: vi.fn() }, eventTypes: {}, extensionSettings: {}, registerMacro: vi.fn(),
    powerUserSettings: { experimental_macro_engine: true }, macros: { registry },
  };
  vi.stubGlobal('window', { SillyTavern: { getContext: () => host } });
  vi.stubGlobal('StarMemAPI', undefined);
  installStarMemRuntime();
  expect(registry.registerMacro.mock.calls.map(([name]) => name)).toEqual(names.filter(name => name !== 'starmem_state'));
  expect(host.registerMacro).not.toHaveBeenCalled();
});
