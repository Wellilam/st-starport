import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { matchSearch } from '../core/text';
import { TabStrip } from './common';
import { MenuList } from './MenuOption';
import { usePickerListKeyboard, usePickerViewport } from './PickerSheet';
import { SearchBox } from './SearchField';
import './characterWorldPicker.css';

type Fields = { primary: HTMLSelectElement; extra: HTMLSelectElement };

function CharacterWorldPicker({ fields, name, dialog }: { fields: Fields; name: string; dialog: HTMLDialogElement }) {
  const [tab, setTab] = useState<keyof Fields>('primary');
  const [query, search] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = fields[tab];
  const title = field.multiple ? '附加世界书' : '主世界书';
  const label = (option: HTMLOptionElement) => option.value ? option.label : '不绑定主世界书';
  const options = Array.from(field.options).filter(o => (!field.multiple || o.value) && !o.hidden && matchSearch(query, label(o)));
  if (!query) options.sort((a,b) => Number(b.selected) - Number(a.selected));
  usePickerViewport(useRef(dialog));
  usePickerListKeyboard(list);
  useLayoutEffect(() => { list.current!.scrollTop = 0; }, [query, tab]);

  const choose = async (option: HTMLOptionElement) => {
    if (busy || option.disabled || (!field.multiple && option.selected)) return;
    setBusy(true);
    try {
      option.selected = !option.selected;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      // 原生主书处理器在保存失败时会回滚 select。等它结束后再读取选中项。
      await window.jQuery!(field).triggerHandler('change');
    } finally {
      setBusy(false);
    }
  };
  return <div class="stm-bind-content" onKeyDown={e => {
    if (e.isComposing || e.keyCode === 229) return;
    const input = e.target instanceof HTMLInputElement;
    if (input && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (options[0]) void choose(options[0]);
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (!input && !list.current!.contains(e.target as Node)) return;
    e.preventDefault();
    e.stopPropagation();
    const rows = Array.from(list.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const i = rows.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === 'ArrowDown' ? Math.min(i + 1, rows.length - 1) : i < 0 ? rows.length - 1 : Math.max(0, i - 1);
    rows[next]?.focus();
  }}>
    <div class="stm-bind-heading"><i class="fa-solid fa-book-open" aria-hidden="true" />{name} · 绑定世界书</div>
    <TabStrip label="绑定类型" class="stn-tabs stm-bind-tabs" activeClass="active" value={tab} onSelect={id => { setTab(id); search(''); }}
      items={[{ id: 'primary', title: '主世界书' }, { id: 'extra', title: '附加世界书', count: fields.extra.selectedOptions.length }]} />
    <div class="stm-bind-info">{field.multiple ? '可多选，附加书不随角色卡导出。' : '单选，主世界书会随角色卡一起导出。'}</div>
    <SearchBox compact value={query} onSearch={search} placeholder={'搜索' + title} />
    <MenuList title={title} multiple={field.multiple} listRef={list} empty="没有匹配的世界书"
      items={options.map(o => ({ key: o.index, title: label(o), disabled: o.disabled || field.disabled,
        selected: o.selected, onPick: () => void choose(o) }))} />
  </div>;
}

/** 在宿主的角色世界书弹窗内就地显示。保留两个 select、原生保存回调和底栏。 */
export function installCharacterWorldPicker() {
  const enhance = (event: Event) => {
    if (!(event.target instanceof Element)) return;
    const dialog = event.target.closest<HTMLDialogElement>('dialog[open]');
    if (!dialog || dialog.classList.contains('stm-bind-dialog')) return;
    const form = dialog.querySelector<HTMLElement>('.character_world');
    if (!form || !window.jQuery) return;
    const primary = form.querySelector<HTMLSelectElement>('select.character_world_info_selector');
    const extra = form.querySelector<HTMLSelectElement>('select.character_extra_world_info_selector');
    if (!primary || !extra) return;
    const mount = document.createElement('div');
    mount.className = 'stm-bind-mount';
    form.after(mount);
    const classes = ['stm-bind-dialog', 'stn-scope', 'stm-api-v5-dialog', 'transparent_dialogue_popup'];
    dialog.classList.add(...classes);
    dialog.dataset.stnPart = 'dialog';
    render(<CharacterWorldPicker fields={{ primary, extra }} name={form.querySelector('.character_name')!.textContent!} dialog={dialog} />, mount);
    dialog.addEventListener('close', () => {
      render(null, mount);
      mount.remove();
      dialog.classList.remove(...classes);
      delete dialog.dataset.stnPart;
    }, { once: true });
  };
  document.addEventListener('toggle', enhance, true);
  document.addEventListener('focusin', enhance, true);
}
