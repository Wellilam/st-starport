import { signal } from '@preact/signals';
import { peekSettings, settings, saveSettings } from '../st/st';
import { shellActive } from '../ui/views';
import { moduleEnabled } from './modules';

// Resolved configs include the shell's default-on values. For native chat,
// use the user's saved choice, not a default produced by opening a page.
export function chatToolEnabled(tool: 'illust' | 'tts', shell = shellActive.peek()): boolean {
  if (!moduleEnabled(tool === 'tts' ? 'voice' : tool)) return false;
  const s = peekSettings();
  if (tool === 'illust') return s.illust?.enabled ?? (shell || s.illust?.autoGenerate === true);
  return s.tts?.enabled ?? (shell || s.tts?.autoPlay === true);
}

// 选区菜单是主动操作，不随原生界面的自动生图、自动朗读默认值变化。
export function selectionToolEnabled(tool: 'illust' | 'tts'): boolean {
  return chatToolEnabled(tool, true) && peekSettings()[tool]?.selectionPillEnabled !== false;
}

type ChatOption = 'autoImportWorld' | 'thinkFold' | 'replyStart';
export const chatOptionRevision = signal(0);

export function chatOption(key: ChatOption, shell = shellActive.peek()): boolean {
  const prefs = peekSettings();
  if (key === 'replyStart') return prefs.replyStart === true;
  return prefs[key] !== false && (shell || prefs.chosenChatOptions?.[key] === true ||
    (key === 'thinkFold' && !!prefs.thinkTags?.length));
}

export function chooseChatOption(key: ChatOption, on: boolean) {
  const prefs = settings();
  prefs[key] = on;
  (prefs.chosenChatOptions ??= {})[key] = true;
  chatOptionRevision.value++;
  saveSettings();
}
