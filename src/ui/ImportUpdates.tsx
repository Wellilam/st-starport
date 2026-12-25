import { render } from 'preact';
import { useState } from 'preact/hooks';
import { toast } from '../st/st';
import { ApiDialog } from './pages/ApiV5Parts';
import { CheckRow } from './common';
import './importUpdates.css';

interface Review {
  title: string;
  target: string;
  hint: string;
  rows: { label: string; detail?: string; before?: string; after?: string; blocked?: boolean; cover?: boolean }[];
  images?: [string, string];
  selected?: Set<number>;
  backup: () => Promise<void>;
  action: string;
  allowReplace?: boolean;
}
type Answer = Set<number> | 'replace' | null;

function ReviewDialog({ review, finish }: { review: Review; finish: (answer: Answer) => void }) {
  const [chosen, setChosen] = useState(new Set(review.selected));
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<number>();
  const backup = async () => {
    setBusy(true);
    try { await review.backup(); }
    catch (error) { toast('error', '备份失败，' + String(error)); }
    finally { setBusy(false); }
  };
  return <ApiDialog className="stm-import-review" title={review.title} onClose={() => finish(null)} busy={busy}
    headerAction={<button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={backup}>备份原件</button>}
    footer={<>
      {review.allowReplace && <button type="button" class="stn-btn stn-btn-ghost" disabled={busy} onClick={() => finish('replace')}>整套导入…</button>}
      <button type="button" class="stn-btn" disabled={busy} onClick={() => finish(null)}>取消</button>
      <button type="button" class="stn-btn stn-btn-primary" disabled={busy || !chosen.size} onClick={() => finish(chosen)}>
        {review.action} {chosen.size} 项
      </button>
    </>}>
    <div class="stm-update-note"><strong>{review.target}</strong><small>{review.hint}</small></div>
    {!review.rows.length && <div class="stn-muted">没有可更新的差异。</div>}
    {review.rows.map((row, i) => {
      const expanded = open === i;
      return <div key={i} class="stm-update-row">
        <div class="stm-update-head">
          {row.blocked
            ? <div class="stn-check-text"><span>{row.label}</span><small>{row.detail}</small></div>
            : <CheckRow label={row.label} detail={row.detail} checked={chosen.has(i)} onChange={checked => {
              const next = new Set(chosen);
              if (checked) next.add(i); else next.delete(i);
              setChosen(next);
            }} />}
          {!row.cover && (row.before != null || row.after != null) &&
            <button type="button" class="stn-btn stn-btn-ghost stn-btn-small" aria-expanded={expanded}
              aria-label={(expanded ? '收起' : '查看原文') + ' · ' + row.label} onClick={() => setOpen(expanded ? undefined : i)}>
              {expanded ? '收起' : '原文'}
            </button>}
        </div>
        {row.cover && review.images && <div class="stm-update-images">
          {review.images.map((src, j) => <div key={src}><img src={src} alt={j ? '新版封面' : '本地封面'} /><small>{j ? '新版' : '本地'}</small></div>)}
        </div>}
        {expanded && [row.before, row.after].map((value, j) => value != null && <div class="stm-update-text" key={j}>
          <strong>{j ? '新版' : '本地'}</strong>
          <div>{value || '（空）'}</div>
        </div>)}
      </div>;
    })}
  </ApiDialog>;
}

/** 缝合台和批量导入按需共用原生对话框，退出即卸载。 */
export function chooseUpdates(review: Review): Promise<Answer> {
  return new Promise(resolve => {
    const host = document.createElement('div');
    render(<ReviewDialog review={review} finish={answer => {
      render(null, host);
      resolve(answer);
    }} />, host);
  });
}
