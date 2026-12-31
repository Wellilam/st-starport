import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { labels, rowKey, type Hit, type Kind } from '../core/drawerSearch';
import { searchModule } from '../core/searchModule';
import { toast } from '../st/st';
import { ModuleArt } from '../ui/ModuleArt';
import { jumpToHit, KIND_ICONS, useUnifiedSearch } from './unifiedSearch';

function Mark({ text, query }: { text: string; query: string }) {
  const first = query.trim().split(/\s+/).filter(Boolean)[0] ?? query;
  const i = first ? text.toLowerCase().indexOf(first.toLowerCase()) : -1;
  return i === -1 ? <>{text}</> : <>{text.slice(0, i)}<mark>{text.slice(i, i + first.length)}</mark>{text.slice(i + first.length)}</>;
}

export default function DrawerSearch({ query, onDone }: { query: string; onDone: () => void }) {
  const [filter, setFilter] = useState<Kind | ''>('');
  const [bodyQuery, setBodyQuery] = useState('');
  const [limit, setLimit] = useState(35);
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const list = useRef<HTMLDivElement>(null);
  const deep = bodyQuery === query;
  const {
    results,
    ordered,
    selectedPreset,
    detailsReady,
    detailsPending,
    booksPending,
    detailsFailed,
    booksFailed,
  } = useUnifiedSearch(query, deep);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  useLayoutEffect(() => { setFilter(''); setBodyQuery(''); setLimit(35); }, [query]);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query, filter]);

  const kinds = [...new Set(ordered.map(r => r.kind))];
  const filtered = filter && kinds.includes(filter) ? results.filter(r => r.kind === filter) : ordered;

  const select = async (item: Hit) => {
    if (busy) return;
    setBusy(true);
    try {
      if (await jumpToHit(item, () => active.current, '搜索结果') && active.current) onDone();
    } catch {
      toast('warning', '未能打开这个结果，请刷新后重试。');
    } finally {
      if (active.current) setBusy(false);
    }
  };

  return <div class="stm-dsearch">
    {kinds.length > 0 && <div data-stn-part="segments" class="stm-dsearch-filters" role="group" aria-label="筛选匹配结果">
      {(['', ...kinds] as (Kind | '')[]).map(kind => <button type="button" key={kind}
        aria-pressed={kind === filter} onClick={() => { setFilter(kind); setLimit(35); }}>
        {kind ? labels[kind] : '全部 ' + results.length}
      </button>)}
    </div>}
    <div class="stm-dsearch-body" data-stn-results="" ref={list}>
      {filtered.slice(0, limit).map(hit => <button key={hit.row ? rowKey(hit.row) : JSON.stringify([hit.kind, hit.parent, hit.id])}
        class="stm-dsearch-hit" type="button" data-stn-part="option" data-module={searchModule(hit.kind, hit.tab, hit.shortcut)} disabled={busy} onClick={() => void select(hit)}>
        <ModuleArt fallback={hit.icon ?? KIND_ICONS[hit.kind]} />
        <span><strong data-stn-part="option-label"><Mark text={hit.title} query={query} /></strong>
          <small>{labels[hit.kind]}{hit.note ? ' · ' + hit.note : ''}</small>
        </span>
        <em>{hit.row ? '定位' : hit.kind === 'preset' || hit.kind === 'prompt'
          ? ((hit.parent ?? hit.id) === selectedPreset ? '编辑' : '切换后编辑') : '打开'}</em>
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>)}
      {filtered.length > limit && <button type="button" class="stn-recent-showmore" onClick={() => setLimit(limit + 35)}>显示更多（还有 {filtered.length - limit} 项）</button>}
      {!results.length && detailsReady && !detailsPending && !detailsFailed && !booksPending && !booksFailed && <div class="stn-recent-empty">没有匹配结果</div>}
      {bodyQuery !== query && <button type="button" data-stn-part="list-row" class="stm-dsearch-deep" onClick={() => { setFilter(''); setBodyQuery(query); }}>
        <i class="fa-solid fa-magnifying-glass" /> 在预设和世界书正文里找 <i class="fa-solid fa-chevron-right" />
      </button>}
      {(detailsPending || booksPending) && <small role="status">{deep ? '正在查找正文…' : detailsPending ? '正在查找预设条目和脚本等…' : '正在查找世界书条目…'}</small>}
      {detailsFailed && <small role="status">部分条目暂时未能读取</small>}
      {booksFailed > 0 && <small role="status">{booksFailed} 本世界书暂时未能读取</small>}
    </div>
  </div>;
}
