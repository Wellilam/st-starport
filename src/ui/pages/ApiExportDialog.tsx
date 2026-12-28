import { useState } from 'preact/hooks';
import { saveSingleBlob } from '../../st/saveFile';
import { toast } from '../../st/st';
import { apiExportText } from '../../tools/studio/apiKeyText';
import type { ApiVaultEntry } from '../../tools/studio/apiVault';
import { ApiDialog } from './ApiV5Parts';

export function ApiExportDialog({ entries, onClose }: { entries: ApiVaultEntry[]; onClose: () => void }) {
  const [selected, setSelected] = useState(entries);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  async function download() {
    if (busy || !selected.length) return;
    setBusy(true);
    try {
      const { text, missing } = await apiExportText(selected);
      await saveSingleBlob(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }), '星港-API.txt', 'txt');
      if (missing) toast('warning', `有 ${missing} 条配置未导出密钥，已在文件内标注。`);
      onClose();
    } catch { setProblem('导出失败，请检查当前账号和文件保存权限后重试。'); }
    finally { setBusy(false); }
  }
  return <ApiDialog title="导出 API 配置" onClose={onClose} busy={busy} problem={problem} footer={<>
    <button type="button" disabled={busy} onClick={onClose}>取消</button>
    <button type="button" data-stn-intent="export" class="primary" disabled={busy || !selected.length} onClick={() => void download()}>
      {busy ? '导出中…' : `导出 TXT（${selected.length}）`}
    </button>
  </>}>
    <p class="stm-api-v5-note">文件含明文 API Key，请妥善保管，勿分享。无法读取的密钥会标注，服务账号私钥不会导出。</p>
    <button type="button" class="link" disabled={busy} onClick={() => setSelected(selected.length === entries.length ? [] : entries)}>
      {selected.length === entries.length ? '取消全选' : '全选当前结果'}
    </button>
    {entries.map(entry => <label key={entry.id} class="stm-api-v5-row">
      <span class="stm-api-v5-info"><b>{entry.name}</b><small>{entry.model || entry.url}</small></span>
      <input type="checkbox" data-stn-part="check" disabled={busy} checked={selected.includes(entry)}
        onChange={e => setSelected(e.currentTarget.checked ? [...selected, entry] : selected.filter(item => item !== entry))} />
    </label>)}
  </ApiDialog>;
}
