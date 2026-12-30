import { ApiSearch } from '../SearchField';
export { ApiSearch } from '../SearchField';
import { CardDialog } from '../CardDialog';
import { ActionFeedback } from '../common';
import { TitleBar } from '../TitleBar';
import { type ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ctx } from '../../st/st';
import { apiLiveTick } from '../../tools/studio/apiVault';

/** A dialog, including its unsaved text, belongs to the account that opened it. */
export function useApiDialogOwner(close: () => void, valid?: () => boolean) {
  const [owner] = useState(() => ctx().extensionSettings);
  const tick = apiLiveTick.value;
  function current() {
    if (ctx().extensionSettings === owner && (!valid || valid())) return true;
    close();
    return false;
  }
  useLayoutEffect(() => { current(); }, [tick, ctx().extensionSettings]);
  return current;
}

export function ApiDialog({ title, children, footer, onClose, busy = false, headerAction, studioSheet, problem, className }: {
  className?: string;
  headerAction?: ComponentChildren; studioSheet?: boolean; problem?: string;
  title: string; children: ComponentChildren; footer?: ComponentChildren; onClose: () => void; busy?: boolean;
}) {
  return (
    <CardDialog viewport={studioSheet} className={`stm-api-v5-dialog${className ? ' ' + className : ''}${studioSheet ? ' sp-illustration-sheet' : ''}`}
      title={title} busy={busy} onClose={onClose}>
      <div class="stm-api-v5-dialog-inner">
        <TitleBar dialog title={title} disabled={busy} onClose={onClose}>{headerAction}</TitleBar>
        <div class="stm-api-v5-dialog-body">{children}</div>
        {(footer || problem) && <footer data-stn-part="tools" class="stm-api-v5-actions stn-dialog-actions">
          {problem && <ActionFeedback tone="error" text={problem} />}
          {footer}
        </footer>}
      </div>
    </CardDialog>
  );
}

/** Keep the editor mounted while browsing long source and model lists. */
export function ApiChoiceField({ title, options, value, placeholder, onPick, filter, searchable }: {
  filter?: boolean;
  searchable?: boolean;
  title: string;
  options: readonly { value: string; label: string; searchText?: string }[];
  value: string;
  placeholder?: string;
  onPick: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = options.find(o => o.value === value);
  const close = () => {
    setOpen(false);
    setQuery('');
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
  const results = open ? options.filter(o => {
    if (!terms.length) return true;
    const text = (o.label + ' ' + (o.searchText ?? o.value)).normalize('NFKC').toLowerCase();
    return terms.every(q => text.includes(q));
  }) : [];
  return <>
    <button data-stn-part={filter ? 'filter' : 'field'} class="mem-api-choice" type="button" ref={trigger} aria-haspopup="dialog" aria-expanded={open}
      aria-label={title + '，' + (selected?.label || placeholder || value)} onClick={() => setOpen(true)}>
      <span>{selected?.label || placeholder || value}</span><span aria-hidden="true">›</span>
    </button>
    {open && <ApiDialog title={title} onClose={close}>
      {(searchable || options.length > 5) && <ApiSearch value={query} onChange={setQuery} placeholder={'搜索' + title}/>}
      <div data-stn-part="options" class="mem-api-results">
        {results.map(o => <button data-stn-part="option" key={o.value} class="mem-api-choice" type="button" aria-pressed={o.value === value}
          onClick={() => { if (o.value !== value) onPick(o.value); close(); }}>
          <span>{o.label}</span>{o.value === value && <span aria-hidden="true">✓</span>}
        </button>)}
        {!results.length && <p role="status" class="stm-api-v5-empty">没有匹配项，换个关键词试试。</p>}
      </div>
    </ApiDialog>}
  </>;
}
