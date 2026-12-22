import { useState } from 'preact/hooks';
import { settings } from '../../st/st';
import { readBackup, restoreBackup } from '../../tools/cards/worldRestore';
import { ActionFeedback } from '../common';

export function WorldBackupList() {
  const [preview, setPreview] = useState<{file: string; data: Awaited<ReturnType<typeof readBackup>>}>();
  const [active, setActive] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const backups = settings().worldBackups.slice().reverse();
  if (!backups.length) return <small class="stn-muted">还没有备份。</small>;
  return <>{backups.map((row) => {
    const date = new Date(row.at).toLocaleString();
    const open = preview?.file === row.file ? preview.data : undefined;
    return <div key={row.file + row.at} style={{overflowWrap:'anywhere'}}>
      <div class="stn-row" style={{flexWrap:'wrap'}}>
        <span>「{row.world}」</span><small class="stn-muted">{date}</small>
        <button type="button" class="stn-btn stn-btn-small" disabled={busy} aria-expanded={!!open} onClick={async () => {
          setError(''); setNotice(''); setPreview(undefined); setActive(row.file);
          if (open) return;
          setBusy(true);
          try { setPreview({file: row.file, data: await readBackup(row)}); }
          catch (e) { setError((e as Error).message); }
          finally { setBusy(false); }
        }}>{open ? '收起' : '查看'}</button>
      </div>
      {open && <>
        <small>{row.file}</small>
        {open.card ? <p>卡内书 · {open.source}。宿主仅支持合并角色字段，无法保证完整替换卡内书，仅供查看。</p> :
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => {
            setBusy(true); setError(''); setNotice('');
            try {
              if (await restoreBackup(open, date)) setNotice('已恢复「' + row.world + '」并核对内容。');
            } catch (e) { setError((e as Error).message); }
            finally { setBusy(false); }
          }}>恢复此版本</button>}
        <details><summary>查看完整内容 · {Object.keys(open.book.entries as object).length} 条</summary><div style={{whiteSpace:'pre-wrap', userSelect:'text'}}>{JSON.stringify(open.book, null, 2)}</div></details>
      </>}
      {active === row.file && <ActionFeedback tone={error ? 'error' : busy ? 'loading' : 'success'} text={error || (busy ? '正在处理备份…' : notice)} />}
    </div>;
  })}</>;
}
