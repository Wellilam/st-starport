import { effect, untracked } from '@preact/signals';
import { menuRows, toggleMenuFold, uniqueEntries, type MenuArea, type MenuLayout } from '../core/menuLayout';
import { currentMenus, menuInventoryRevision, saveMenuLayout } from '../tools/menuSettings';
import { shellActive } from '../ui/views';
import { cancelExtensionJump, DRAWERS } from './drawers';
import { syncExtensionsSearch } from './drawerPolish';
import menuStyles from './menuRuntime.css?inline';

const selectors = {
  options: '#options > .options-content',
  wand: '#extensionsMenu',
  extensions: '#rm_extensions_block > .extensions_block',
  top: '#top-settings-holder',
  preset: '#ai_response_configuration',
};
const preserved = '#stn_workbench_menu_button, #stm_menu_button, #stm_shell_button, #stm_settings, #extensions-settings-button, #third_party_extension_button, #extensions_details, #test_api_button';
const columns = ':scope > #extensions_settings, :scope > #extensions_settings2';
const extensionTitle = '.inline-drawer-header, .lns-title, h3, h4';
const presetBlocks = [
  ['amount_gen_block', '最大回复长度'], ['max_context_block', '上下文长度'],
  ['respective-ranges-and-temps', '温度与采样范围'], ['advanced-ai-config-block', '高级生成设置'],
  ['grammar_block_ooba', '语法约束'], ['json_schema_block', '结构化输出'],
  ['sampler_order_block_kcpp', '采样顺序 · KoboldCpp'], ['sampler_order_block_lcpp', '采样顺序 · llama.cpp'],
];
type Entry = { key: string; title: string; node?: HTMLElement };

export function menuEntries(area: MenuArea): Entry[] {
  const root = document.querySelector<HTMLElement>(selectors[area]);
  if (area === 'preset') {
    const items: Entry[] = [
      { key: 'params:length', title: '星航台 · 长度与流式传输' },
      { key: 'params:sampling', title: '星航台 · 温度与采样（含进阶）' },
      { key: 'params:advanced', title: '星航台 · 进阶采样与系统消息' },
    ];
    for (const [id, title] of presetBlocks) {
      const nodes = root?.querySelectorAll<HTMLElement>('#' + id);
      if (nodes?.length === 1) items.push({ key: 'id:' + id, title: '原版 · ' + title, node: nodes[0] });
    }
    return items;
  }
  if (!root) return [];
  const hosts = area === 'extensions' ? [...root.querySelectorAll<HTMLElement>(columns)] : [root];
  const items: Entry[] = [];
  for (const host of hosts) {
    for (const node of host.querySelectorAll<HTMLElement>(':scope > *')) {
      if (node.matches('hr, script, style, template, .stm-menu-fold') || node.matches(preserved)) continue;
      if (area === 'top') {
        const def = DRAWERS.find(d => d.holder === node.id);
        if (def && node.querySelector(':scope > .drawer-toggle')) items.push({ key: 'id:' + node.id, title: def.label, node });
        continue;
      }
      if (node.querySelector(preserved)) continue;
      const head = area === 'extensions' ? node.querySelector<HTMLElement>(extensionTitle) : node;
      if (!head) continue;
      const title = (head.querySelector('b, strong')?.textContent || head.textContent || head.title || head.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (!title) continue;
      const id = node.id || (node.childElementCount === 1 && node.firstElementChild?.id) || head.id;
      const i18n = head.dataset.i18n || head.querySelector<HTMLElement>('[data-i18n]')?.dataset.i18n;
      items.push({ key: id ? 'id:' + id : i18n ? 'i18n:' + i18n : '', title, node });
    }
  }
  return uniqueEntries(items);
}

// Never move a host node. In particular the two live columns may be temporarily
// mounted in a plugin detail, where menu styles must have no effect.
export function applyMenus(ensureEntries: () => boolean) {
  // The full StarPort stylesheet is disabled when all workbenches are closed.
  const style = document.createElement('style');
  style.textContent = menuStyles;
  document.head.append(style);
  const marked = new Set<HTMLElement>();
  const buttons = new Map<string, HTMLButtonElement>();
  const titleBranches = new Map<Node, Element>();
  const observer = new MutationObserver(records => {
    if (records.some(r => {
      const branch = titleBranches.get(r.target);
      if (branch) return [...r.removedNodes].includes(branch);
      return r.target !== document.body || [...r.addedNodes, ...r.removedNodes].some(node =>
        node instanceof HTMLElement && node.matches('#options, #extensionsMenu, #top-settings-holder'));
    })) refresh();
  });
  function clear(dispose = false) {
    observer.disconnect();
    titleBranches.clear();
    if (dispose) for (const button of buttons.values()) button.remove();
    for (const el of marked) {
      delete el.dataset.stmMenuHidden;
      delete el.dataset.stmMenuFolded;
      delete el.dataset.stmMenuKey;
      if (dispose || !el.closest('#rm_extensions_block.openDrawer')) delete el.dataset.stmMenuReveal;
      delete el.dataset.stmMenuLayout;
      el.style.removeProperty('--stm-menu-order');
    }
    marked.clear();
  }

  function arrange(area: MenuArea, root: HTMLElement, layout: MenuLayout) {
    const entries = menuEntries(area);
    const nodes = new Map(entries.map(item => [item.key, item.node]));
    const sorted = layout.order?.length || Object.values(layout.places ?? {}).some(g => g !== '常规');
    if (sorted || layout.columns) {
      root.dataset.stmMenuLayout = String(layout.columns ?? 'auto');
      marked.add(root);
    }
    const rows = menuRows([...nodes.keys()], layout);
    // Reserve the original visual slots of protected and unidentified siblings.
    // Only known entries are permuted, with pinned and folded groups at the edges.
    const slots: number[] = [];
    const siblings = area === 'extensions'
      ? root.querySelectorAll<HTMLElement>(':scope > :is(#extensions_settings, #extensions_settings2) > :not(.stm-menu-fold)')
      : root.querySelectorAll<HTMLElement>(':scope > :not(.stm-menu-fold)');
    if (sorted) {
      const regular = new Set(rows.filter(r => r.group === '常规').map(r => nodes.get(r.key)));
      const known = new Set(nodes.values());
      siblings.forEach((el, i) => {
        if (regular.has(el)) slots.push(i);
        else if (!known.has(el)) {
          el.style.setProperty('--stm-menu-order', String(i));
          marked.add(el);
        }
      });
    }
    let last = '';
    let index = siblings.length;
    let pinned = -nodes.size;
    let regularIndex = 0;
    for (const { key, group, hidden } of rows) {
      const el = nodes.get(key);
      if (!el) continue;
      marked.add(el);
      if (area === 'extensions') el.dataset.stmMenuKey = key;
      if (hidden) el.dataset.stmMenuHidden = '';
      if (!sorted) continue;
      if (group === '常用' || group === '常规') {
        el.style.setProperty('--stm-menu-order', String(group === '常用' ? pinned++ : slots[regularIndex++]));
        continue;
      }
      if (hidden) continue;
      const folded = (layout.folded ?? ['更多']).includes(group);
      if (folded) el.dataset.stmMenuFolded = '';
      if (last !== group) {
        // Keep the focused control in place across saves and late host mutations.
        const id = area + ':' + group;
        let button = buttons.get(id);
        if (!button) {
          button = document.createElement('button');
          button.type = 'button';
          button.className = 'stn-btn stn-btn-ghost stm-menu-fold';
          button.append(document.createElement('i'), group);
          buttons.set(id, button);
        }
        if (button.parentElement !== el.parentElement) el.parentElement!.append(button);
        marked.add(button);
        button.firstElementChild!.className = folded ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-down';
        button.setAttribute('aria-expanded', String(!folded));
        button.style.order = String(++index);
        button.onclick = event => {
          event.stopPropagation();
          saveMenuLayout(area, toggleMenuFold(layout, group));
          // Let the host's Popper recalculate the popup bounds after expansion.
          if (area === 'wand' || area === 'options') requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
        };
      }
      last = group;
      el.style.setProperty('--stm-menu-order', String(++index));
    }
  }

  function refresh(menus = currentMenus(), shell = shellActive.peek()) {
    clear();
    ensureEntries();
    const roots = Object.entries(selectors) as [MenuArea, string][];
    for (const [area, selector] of roots) {
      const root = document.querySelector<HTMLElement>(selector);
      if (!root) continue;
      const layout = menus[area];
      if (layout && !(area === 'top' && shell)) arrange(area, root, layout);
      observer.observe(root, { childList: true });
      if (root.parentElement) observer.observe(root.parentElement, area === 'extensions'
        ? { childList: true, attributeFilter: ['class'] } : { childList: true });
      if (area === 'extensions' || area === 'wand') {
        const containers = area === 'extensions' ? root.querySelectorAll(columns) : [root];
        for (const col of containers) {
          observer.observe(col, { childList: true });
          for (const slot of col.querySelectorAll<HTMLElement>(':scope > :not(.stm-menu-fold)')) {
            // An extension may create its mount, header and label in separate ticks.
            const head = area === 'extensions' ? slot.querySelector(extensionTitle) : slot;
            const pending = area === 'extensions' ? !head : !slot.textContent?.trim();
            observer.observe(slot, { childList: true, subtree: pending, characterData: pending, attributeFilter: ['id', 'aria-label', 'data-i18n'] });
            if (head && head !== slot) {
              // 只追踪标题文字和通往标题的各层替换，不监听旁边的扩展表单。
              observer.observe(head, { childList: true, subtree: true, characterData: true, attributeFilter: ['id', 'aria-label', 'data-i18n', 'title'] });
              for (let child = head; child.parentElement !== slot; child = child.parentElement!) {
                const parent = child.parentElement!;
                titleBranches.set(parent, child);
                observer.observe(parent, { childList: true });
              }
            }
          }
        }
      }
    }
    for (const [id, button] of buttons) {
      if (marked.has(button)) continue;
      button.remove();
      buttons.delete(id);
    }
    observer.observe(document.body, { childList: true });
    syncExtensionsSearch();
    observer.takeRecords();
    if (!document.querySelector('.stm-plugin-slot :is(#extensions_settings, #extensions_settings2)')) menuInventoryRevision.value++;
  }
  const stop = effect(() => {
    const menus = currentMenus();
    const shell = shellActive.value;
    untracked(() => refresh(menus, shell));
  });
  return () => {
    stop();
    cancelExtensionJump();
    clear(true);
    style.remove();
    syncExtensionsSearch();
  };
}
