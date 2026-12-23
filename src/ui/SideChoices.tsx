import { SearchField } from './SearchField';
import { PAPER_MEDIA } from '../core/paperViewport';
import { createPortal } from 'preact/compat';
import { paperProfile, paperShortcuts } from '../look/paperLayout';
import { legacyChoicePrefix } from '../look/legacyPaper';
import { cloneElement, isValidElement, toChildArray, type ComponentChildren, type VNode } from 'preact';
import { useState, useEffect, useRef, useLayoutEffect } from 'preact/hooks';
import './SideChoices.css';

type Side = 'left' | 'right';
type Node = VNode<{ children?: ComponentChildren; class?: string; title?: string; hidden?: boolean; 'data-side-name'?: string; 'data-side-id'?: string; 'data-side-art'?: string }>;
const paperInitial = { left: ['预设', 'API', '世界书', '人设', '美化', '正则', '扩展', '脚本'], right: ['本卡', '手账', '数据'] };
const nativeLeftMain = ['预设', 'API', '世界书', '人设', '美化', '正则', '扩展', '星航台'];
const nativeLeftStrip = ['星撰', '星绘', '星声', '星忆', '脚本'];

function text(c: ComponentChildren): string {
  return toChildArray(c).map(n => isValidElement(n) ? text((n as Node).props.children) : String(n)).join('').trim();
}
function findIcon(c: ComponentChildren): ComponentChildren | null {
  for (const n of toChildArray(c)) {
    if (!isValidElement(n)) continue;
    if (['i', 'img', 'svg'].includes(String(n.type))) return n;
    const nested = findIcon((n as Node).props.children);
    if (nested) return nested;
  }
  return null;
}

const remembered = new Map<string, string[]>();
function read(key: string) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(saved) && saved.every(x => typeof x === 'string')) return [...new Set<string>(saved)];
  } catch {}
  return remembered.get(key);
}

type ChoicesProps = {
  side: Side;
  extra?: VNode<{ children?: ComponentChildren }>;
  children: ComponentChildren;
  viewport?: Window;
  visible?: boolean;
  preview?: boolean;
  defaultIds?: readonly string[];
};

export function SideChoices(props: ChoicesProps) {
  const viewport = props.viewport ?? window;
  const [mobile, setMobile] = useState(() => viewport.matchMedia(PAPER_MEDIA).matches);
  useEffect(() => {
    const media = viewport.matchMedia(PAPER_MEDIA);
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [viewport]);
  const paperMode = Boolean(props.preview || (paperShortcuts.value && mobile));
  const { id, emptyStrip } = paperProfile.value;
  return (
    <ActiveChoices
      key={paperMode ? `paper:${id}:${emptyStrip}` : 'native'}
      {...props}
      paperMode={paperMode}
      paperId={id}
      emptyStrip={emptyStrip}
    />
  );
}

function ActiveChoices({
  side,
  children,
  extra,
  visible = true,
  preview = false,
  defaultIds,
  paperMode,
  paperId,
  emptyStrip,
}: ChoicesProps & { paperMode: boolean; paperId: string; emptyStrip: boolean }) {
  const left = side === 'left';
  const [lower, zone] = useState(false);
  const suffix = '.choices.v1.' + side;
  const key = paperMode
    ? (preview ? 'ff-demo' : 'st-starport.paper' + (paperId ? '.' + paperId : '')) + suffix
    : 'st-starport.shell' + suffix;
  const prior = paperMode && !preview ? legacyChoicePrefix(paperId) : '';
  const load = (tail = '') => read(key + tail) ?? (prior ? read(prior + suffix + tail) : undefined);
  const [saved, setSaved] = useState(() => load());
  const stripKey = key + '.strip';
  const [stripSaved, storeStrip] = useState<string[] | undefined>(() => left ? load('.strip') : undefined);
  const [stripDraft, editStrip] = useState<string[]>([]);
  const [draft, setMain] = useState<string[] | null>(null);
  const [query, setQuery] = useState('');
  const [stars, setStars] = useState(false);
  const [tip, setTip] = useState('');
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const modal = useRef<HTMLDialogElement>(null);

  const wrappers = toChildArray(children);
  const raw = left
    ? wrappers.flatMap(n => isValidElement(n) ? toChildArray((n as Node).props.children) : [])
    : [...wrappers, ...toChildArray(extra?.props.children)];

  const active = raw.length > 0 && raw.every(n => isValidElement(n) && n.type === 'button');
  const open = active && visible && draft !== null;
  useLayoutEffect(() => {
    const el = modal.current;
    if (open && !el?.open) el?.showModal();
    if (!open) {
      if (el?.open) el.close();
      if (draft) setMain(null);
    }
  }, [open]);
  useLayoutEffect(() => {
    const parent = anchor.current?.closest(left ? '.stm-left-sidebar' : '.stm-current');
    setSlot(parent?.querySelector<HTMLElement>('.ff-pen-slot') ?? null);
  }, [active, visible]);
  if (!active) return <>{children}</>;

  const items = (raw as Node[]).filter(n => !n.props.hidden).map((node, i) => {
    const p = node.props;
    const name = p['data-side-name'] || text(p.children).replace(/\s+\d+$/, '') || p.title || '模块 ' + (i + 1);
    const id = p['data-side-id'] || String(node.key ?? name);
    return { name, id, node };
  });
  const map = new Map(items.map(e => [e.id, e]));
  const entries = [...map.values()];
  const byNames = (names: readonly string[]) => names.map(n => entries.find(e => e.name === n)?.id).filter((id): id is string => !!id);

  const defaults = paperMode
    ? byNames(paperInitial[side])
    : left
      ? byNames(nativeLeftMain)
      : (defaultIds?.length ? defaultIds.filter(id => map.has(id)) : entries.slice(0, 6).map(e => e.id));

  const defaultStrip = !left
    ? []
    : paperMode
      ? (!preview && !emptyStrip ? byNames(['星航台', '星绘', '星声', '星忆']) : [])
      : [...byNames(nativeLeftStrip), ...entries.filter(e => e.id.startsWith('ext:')).map(e => e.id)];

  const maxMain = left ? 8 : (paperMode ? 5 : 7);
  const maxStrip = paperMode ? 5 : Math.max(8, defaultStrip.length);
  const max = left && lower ? maxStrip : maxMain;

  const available = (ids: string[], limit = max) => ids.flatMap(id => { const e = map.get(id); return e ? [e] : []; }).slice(0, limit);
  const selected = available(saved ?? defaults, maxMain);
  const editing = available(lower ? stripDraft : draft ?? [], max);
  // Older saves may have the same shortcut on both rows. Keep the large
  // icon and release its duplicate slot without touching unrelated settings.
  const mainIds = new Set(selected.map(e => e.id));
  const strip = available((stripSaved ?? defaultStrip).filter(id => !mainIds.has(id)), maxStrip);
  const setDraft = lower ? editStrip : setMain;
  function switchZone(value: boolean) {
    zone(value);
    setQuery('');
    setTip('');
    setStars(false);
    modal.current?.querySelector('.ff-choice-scroll')?.scrollTo(0, 0);
  }
  const ids = editing.map(e => e.id);
  function start() {
    switchZone(false);
    editStrip(strip.map(e => e.id));
    setMain(selected.map(e => e.id));
  }
  function save() {
    function persist(k: string, v: string[]) {
      remembered.set(k, v);
      try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    }
    const main = draft ?? [];
    persist(key, main);
    setSaved(main);
    if (left) {
      const next = stripDraft.filter(id => !main.includes(id));
      persist(stripKey, next);
      storeStrip(next);
    }
    setMain(null);
  }
  function move(i: number, step: number) {
    const next = ids.slice();
    next.splice(i + step, 0, ...next.splice(i, 1));
    setDraft(next);
    setTip('');
  }
  const inUse = new Set([...(draft ?? []), ...stripDraft]);
  const all = entries.filter(e => !inUse.has(e.id));
  const optional = (s: string) => paperMode && /^星[绘声忆撰航]/.test(s);
  const candidates = all.filter(e => query.trim()
    ? (e.name + ' ' + (e.node.props.title || '')).toLowerCase().includes(query.trim().toLowerCase())
    : stars || !optional(e.name));

  const mainButton = (e: typeof entries[number]) => {
    const p = e.node.props;
    const large = p.class?.split(' ').includes('stm-topbar-tile');
    const nextProps = { 'data-side-art': e.name, title: p.title || e.name };
    if (!left || large) return cloneElement(e.node, nextProps);
    return cloneElement(
      e.node,
      { ...nextProps, class: 'stm-topbar-tile ' + (p.class?.includes('active') ? 'active' : '') },
      <span class="stm-topbar-tile-ico">{findIcon(p.children) || '✧'}</span>,
      <span class="stm-topbar-tile-lbl">{e.name}</span>,
    );
  };

  const stripButton = (e: typeof entries[number]) => {
    const p = e.node.props;
    if (paperMode) {
      return cloneElement(e.node, { class: 'ff-mini-link', 'data-side-art': e.name, title: e.name }, <span>{e.name}</span>);
    }
    const alreadyMini = p.class?.split(' ').includes('stm-ext-mini-pill');
    if (alreadyMini) {
      return cloneElement(e.node, { 'data-side-art': e.name, title: p.title || e.name });
    }
    return cloneElement(
      e.node,
      { class: 'stm-ext-mini-pill ' + (p.class?.includes('active') ? 'active' : ''), 'data-side-art': e.name, title: p.title || e.name },
      findIcon(p.children) || <i class="fa-solid fa-sparkles fa-fw" aria-hidden="true" />,
      <span>{e.name}</span>,
    );
  };

  const edit = (
    <button
      type="button"
      class={paperMode ? 'ff-personalize' : 'ff-personalize stn-titlebar-btn'}
      data-side-art="自选"
      title={left ? '自选左栏模块' : '自选右栏模块'}
      aria-label={left ? '自选左栏模块' : '自选右栏模块'}
      onClick={start}
    >
      <span aria-hidden="true">✎</span>
    </button>
  );

  const lowerLabel = paperMode ? '下方纸带' : '下方快捷条';
  return (
    <>
      <span hidden class="ff-anchor" ref={anchor} />
      {slot ? createPortal(edit, slot) : edit}
      {left
        ? (selected.length > 0 && <div class="stm-topbar-bento ff-personal-grid">{selected.map(mainButton)}</div>)
        : selected.map(mainButton)}
      {left && strip.length > 0 && (
        paperMode
          ? <div class="ff-mini-strip" aria-label={lowerLabel}>{strip.map(stripButton)}</div>
          : <div class="stm-ext-pill-strip" aria-label="快捷直达与第三方顶栏扩展">{strip.map(stripButton)}</div>
      )}
      {open && (
        <dialog
          data-stn-part="dialog"
          ref={modal}
          class={paperMode ? 'ff-choices' : 'ff-choices ff-choices-native'}
          aria-label={left ? '左栏自选' : '右栏自选'}
          onCancel={() => setMain(null)}
          onClick={e => {
            if (e.target === e.currentTarget) {
              const r = e.currentTarget.getBoundingClientRect();
              if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setMain(null);
            }
          }}
        >
          <header>
            <strong>{left ? '左栏' : '右栏'}自选</strong>
            <small>{ids.length} / {max}</small>
            <button type="button" aria-label="取消" onClick={() => setMain(null)}>×</button>
          </header>
          {left && (
            <div class="ff-zones" data-stn-part="segments">
              <button type="button" aria-pressed={!lower} onClick={() => switchZone(false)}>大图标 {draft?.length}/{maxMain}</button>
              <button type="button" aria-pressed={lower} onClick={() => switchZone(true)}>{lowerLabel} {stripDraft.length}/{maxStrip}</button>
            </div>
          )}
          <div class="ff-choice-scroll">
            {editing.map((e, i) => (
              <div data-stn-part="subsection" class="ff-picked-tool" key={e.id}>
                <i data-side-art={e.name} />
                <b>{e.name}</b>
                <button type="button" disabled={!i} data-stn-part="icon" data-stn-intent="move" aria-label={'上移' + e.name} onClick={() => move(i, -1)}>↑</button>
                <button type="button" disabled={i === ids.length - 1} data-stn-part="icon" data-stn-intent="move" aria-label={'下移' + e.name} onClick={() => move(i, 1)}>↓</button>
                <button type="button" data-stn-part="icon" data-stn-intent="remove" aria-label={'收起' + e.name} onClick={() => { setDraft(ids.filter(id => id !== e.id)); setTip(''); }}>−</button>
              </div>
            ))}
            {!ids.length && <p>{lower ? `选好入口并保存，${lowerLabel}就会显示在最近对话上方。` : '点小铅笔，随时可以加回来。'}</p>}
            <SearchField type="search" aria-label="搜索入口" placeholder="搜索可添加的入口…" value={query} onSearch={setQuery} />
            <div class="ff-available">
              {candidates.map(e => (
                <button
                  data-stn-intent="add"
                  type="button"
                  class={paperMode ? undefined : 'stn-btn stn-btn-small'}
                  key={e.id}
                  aria-label={'添加' + e.name}
                  onClick={() => {
                    if (inUse.has(e.id)) return;
                    if (ids.length >= max) { setTip('已放满，先点减号收起一项。'); return; }
                    setDraft([...ids, e.id]);
                    setQuery('');
                    setTip('');
                  }}
                >
                  ＋ {e.name}
                </button>
              ))}
            </div>
            {!query && all.some(e => optional(e.name)) && (
              <button data-stn-part="fold-trigger" class="ff-tucked" type="button" aria-expanded={stars} onClick={() => setStars(!stars)}>
                {stars ? '收起其他模块 ▴' : '显示其他模块 ▾'}
              </button>
            )}
            {query && !candidates.length && <p>没有匹配的入口</p>}
          </div>
          <small role="status">{tip || (left ? '换位置时，先用减号收起，再去另一栏添加。' : '用箭头调整顺序，减号只收起入口。')}</small>
          <footer>
            <button
              data-stn-intent="reset"
              type="button"
              class={paperMode ? undefined : 'stn-btn'}
              onClick={() => {
                setDraft(lower ? defaultStrip.filter(id => !draft?.includes(id)) : defaults.filter(id => !stripDraft.includes(id)));
                setTip('');
                setStars(false);
                setQuery('');
              }}
            >
              恢复默认
            </button>
            <button data-stn-intent="save" type="button" class={paperMode ? undefined : 'stn-btn stn-btn-primary'} onClick={save}>保存</button>
          </footer>
        </dialog>
      )}
    </>
  );
}
