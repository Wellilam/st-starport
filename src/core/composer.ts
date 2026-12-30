export type KeyItem = { label: string; before: string; after: string; newline?: boolean; hidden?: boolean; shortcut?: string; custom?: boolean };
export type ComposerTab = '快捷回复' | '小剧场' | '输入助手' | '设置';
export type ComposerPrefs = {
  configured?: boolean;
  side?: 'left' | 'right';
  showReplyBar?: boolean;
  showTheaterTab?: boolean;
  lastTab?: ComposerTab;
  enabled: boolean; doubleCtrl: boolean; closeAfter: boolean; favorites: string[];
  keys: KeyItem[]; desktop: boolean; mobile: boolean; hiddenGroups: string[]; order: string[];
};
export function resolveComposerInitialTab(
  prefs: Pick<ComposerPrefs, 'showTheaterTab' | 'lastTab'>,
  requested?: ComposerTab,
): ComposerTab {
  const showTheater = prefs.showTheaterTab !== false;
  const valid: ComposerTab[] = showTheater
    ? ['快捷回复', '小剧场', '输入助手', '设置']
    : ['快捷回复', '输入助手', '设置'];
  if (requested && valid.includes(requested)) return requested;
  if (prefs.lastTab && valid.includes(prefs.lastTab)) return prefs.lastTab;
  return '快捷回复';
}
export function defaultComposer(): ComposerPrefs {
  return {
    enabled: true, doubleCtrl: false, closeAfter: true, favorites: [], desktop: false, mobile: false,
    hiddenGroups: [], order: [],
    keys: [
      ...['**', '""', '()', '「」', '『』', '《》', '“”'].map(label => ({ label, before: label[0], after: label[1] })),
      { label: '换行', before: '\n', after: '', newline: true },
      { label: '用户', before: '{{User}}', after: '' }, { label: '角色', before: '{{Char}}', after: '' },
    ],
  };
}
export function insertion(text: string, start: number, end: number, item: KeyItem) {
  if (item.newline) {
    const eol = text.indexOf('\n', end);
    start = end = eol < 0 ? text.length : eol;
  }
  const inner = item.after ? text.slice(start, end) : '';
  return { start, end, value: item.before + inner + item.after, cursor: start + item.before.length + inner.length };
}

export type Reply = { image?: string; id: string; group: string; label: string; run: () => unknown };
type Link = { isVisible: boolean; set: { name: string; qrList: { label: string; isHidden?: boolean }[] } };
type Task = { disabled?: boolean; name: string; buttonActivated: boolean };
type Sources = {
  document?: Document;
  quickReplyApi?: {
    settings: { isEnabled?: boolean; chatConfig?: { setList: Link[] }; charConfig?: { setList: Link[] }; config?: { setList: Link[] } };
    executeQuickReply: (set: string, label: string) => unknown;
  };
  TavernHelper?: { getAllEnabledScriptButtons?: () => Record<string, { button_id: string; button_name: string }[]> };
  XBTasks?: { global?: Task[]; character?: Task[]; preset?: Task[] };
  isXiaobaixEnabled?: boolean;
  xbqte?: (name: string) => unknown;
  qrAssistantExtensionApi?: { dom_id: string; group_name?: string; button_name?: string }[];
};
export function collectReplies(host: Sources, emit: (id: string) => unknown, box?: { enabled?: boolean; tasks?: { enabled?: boolean } }) {
  const replies = new Map<string, Reply>();
  const api = host.quickReplyApi;
  if (api && api.settings?.isEnabled !== false) {
    for (const config of [api.settings?.chatConfig, api.settings?.charConfig, api.settings?.config]) {
      for (const link of config?.setList ?? []) {
        if (!link.isVisible || !link.set) continue;
        const { name, qrList } = link.set;
        for (const { label, isHidden } of qrList) {
          if (isHidden || !label?.trim()) continue;
          const id = JSON.stringify(['qr', name, label]);
          replies.set(id, { id, group: name, label, run: () => api.executeQuickReply(name, label) });
        }
      }
    }
  }
  let hasLauncher = false;
  for (const buttons of Object.values(host.TavernHelper?.getAllEnabledScriptButtons?.() ?? {})) {
    for (const { button_id, button_name } of buttons) {
      if (!button_id || !button_name?.trim()) continue;
      if (button_name === '⚙ 双马尾插件' || button_name === '⚙ 流式抗截断') hasLauncher = true;
      const id = 'script:' + button_id;
      replies.set(id, { id, group: '酒馆助手', label: button_name, run: () => emit(button_id) });
    }
  }
  const tasks = host.XBTasks;
  if (tasks && host.xbqte && host.isXiaobaixEnabled !== false && box?.enabled !== false && box?.tasks?.enabled !== false) {
    for (const list of [tasks.character, tasks.preset, tasks.global]) {
      for (const task of list ?? []) {
        if (task.disabled || !task.buttonActivated || !task.name) continue;
        const id = 'task:' + task.name;
        replies.set(id, { id, group: '小白 X', label: task.name, run: () => host.xbqte!(task.name) });
      }
    }
  }
  const doc = host.document ?? globalThis.document;
  for (const entry of host.qrAssistantExtensionApi ?? []) {
    const el = doc.getElementById(entry.dom_id);
    if (!el) continue;
    const id = 'dom:' + entry.dom_id;
    replies.set(id, { id, group: entry.group_name || '扩展', label: entry.button_name || el.title || el.innerText || entry.dom_id, run: () => el.click() });
  }
  // 双马尾也能脱离酒馆助手的按钮列表，直挂原生 QR 栏或自建输入条。
  const launcher = doc?.getElementById('tt-qr-bar-btn');
  if (!hasLauncher && launcher && !replies.has('dom:' + launcher.id) &&
      launcher.matches('#qr--bar .qr--button, #tt-custom-qr-strip .qr--button') &&
      !launcher.matches('[hidden], [aria-hidden="true"], [aria-disabled="true"], :disabled') &&
      launcher.style.display !== 'none') {
    const id = 'dom:' + launcher.id;
    replies.set(id, { id, group: '酒馆助手', label: '⚙ 双马尾插件', run: () => launcher.click() });
  }
  return [...replies.values()];
}
