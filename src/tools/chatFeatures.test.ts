import { beforeEach, expect, it, vi } from 'vitest';
import { chatOption, chatToolEnabled, chooseChatOption, selectionToolEnabled } from './chatFeatures';
import { configureModules } from './modules';
import { findTasks } from '../ui/current/catalog';
import { openStarMemory, openStarOrbit, openStarPaint, openStarVoice, openStarWriter, sheetOpen } from '../ui/views';
import { shellActive } from '../ui/views';

const saved = vi.hoisted(() => ({} as Record<string, unknown>));
vi.mock('../st/st', () => ({ peekSettings: () => saved, settings: () => saved, saveSettings: vi.fn() }));

beforeEach(() => {
  configureModules();
  for (const k of Object.keys(saved)) delete saved[k];
  shellActive.value = false;
});

it('does not turn empty voice and illustration settings into native controls', () => {
  Object.assign(saved, { tts: {}, illust: {} });
  for (const tool of ['illust','tts'] as const) {
    expect(chatToolEnabled(tool)).toBe(false);
    expect(chatToolEnabled(tool,true)).toBe(true);
    saved[tool] = { enabled: true };
    expect(chatToolEnabled(tool)).toBe(true);
    saved[tool] = { enabled: false, autoGenerate: true, autoPlay: true };
    expect(chatToolEnabled(tool,true)).toBe(false);
    expect(chatToolEnabled(tool,false)).toBe(false);
  }
});

it('shows manual selection actions in native chat without turning on automatic tools', () => {
  for (const tool of ['illust','tts'] as const) {
    expect(selectionToolEnabled(tool)).toBe(true);
    expect(chatToolEnabled(tool)).toBe(false);
    saved[tool] = { enabled: true, selectionPillEnabled: false };
    expect(selectionToolEnabled(tool)).toBe(false);
    saved[tool] = { enabled: false, selectionPillEnabled: true };
    expect(selectionToolEnabled(tool)).toBe(false);
  }
});

it('disabled modules stay out of direct navigation, search and native or shell chat until restarted', () => {
  Object.assign(saved, { tts: { enabled:true, autoPlay:true }, illust:{ enabled:true, autoGenerate:true } });
  configureModules(['writer','voice','memory','orbit','illust']);
  openStarPaint(); openStarVoice(); openStarWriter(); openStarMemory(); openStarOrbit();
  expect(sheetOpen.peek()).toBe(false);
  for (const tool of ['illust','tts'] as const) {
    expect(selectionToolEnabled(tool)).toBe(false);
    expect(chatToolEnabled(tool,true)).toBe(false);
    expect(chatToolEnabled(tool,false)).toBe(false);
  }
  for (const name of ['星绘','星声','星撰','星轨','星忆','角色画廊','番外工坊']) expect(findTasks(name)).toHaveLength(0);
  expect(findTasks('世界书').length).toBeGreaterThan(0);
  configureModules();
  expect(selectionToolEnabled('tts')).toBe(true);
  expect(findTasks('星绘').length).toBeGreaterThan(0);
});

it('honors configured auto features without coupling them to the layout or performance', () => {
  Object.assign(saved, { tts: {autoPlay:true}, illust:{autoGenerate:true}, perfNativeEnabled:false });
  expect(chatToolEnabled('illust')).toBe(true);
  expect(chatToolEnabled('tts')).toBe(true);
});

it('requires explicit opt-in for reply positioning in both layouts', () => {
  expect(chatOption('replyStart', true)).toBe(false);
  expect(chatOption('replyStart', false)).toBe(false);
  chooseChatOption('replyStart', true);
  expect(chatOption('replyStart', false)).toBe(true);
  chooseChatOption('replyStart', false);
  expect(chatOption('replyStart', true)).toBe(false);
});

it('distinguishes old automatic defaults from an explicit action on the same switch', () => {
  Object.assign(saved, { thinkFold:true, autoImportWorld:true });
  for (const key of ['thinkFold','autoImportWorld'] as const) {
    expect(chatOption(key)).toBe(false);
    expect(chatOption(key,true)).toBe(true);
    chooseChatOption(key,true);
    expect(chatOption(key)).toBe(true);
    chooseChatOption(key,false);
    expect(chatOption(key)).toBe(false);
    expect(chatOption(key,true)).toBe(false);
  }
});
