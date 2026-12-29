import { useState } from 'preact/hooks';
import { saveSingleBlob } from '../../st/saveFile';
import { toast } from '../../st/st';
import { apiExportText, canExportApiUrl, currentKeyBinding, unsafeAddressMessage } from '../../tools/studio/apiKeyText';
import type { ApiVaultEntry } from '../../tools/studio/apiVault';
import { ApiDialog, useApiDialogOwner } from './ApiV5Parts';

export function ApiExportDialog({ entries, onClose }: { entries: ApiVaultEntry[]; onClose: () => void }) {
  const [selected, setSelected] = useState(entries);
  const current = useApiDialogOwner(onClose, () => selected.every(currentKeyBinding));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const unsafe = new Set(entries.filter(entry => !canExportApiUrl(entry.url)));
  const blocked = selected.some(entry => unsafe.has(entry));
  async function download() {
    if (busy || !selected.length || !current()) return;
    setBusy(true);
    try {
      const { text, missing } = await apiExportText(selected);
      if (!current()) return;
      await saveSingleBlob(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }), '星港-API.txt', 'txt');
      if (missing) toast('warning', `有 ${missing} 条配置未导出密钥，已在文件内标注。`);
      onClose();
    } catch { setProblem('已取消导出，请检查当前账号、密钥读取权限和文件保存权限。'); }
    finally { setBusy(false); }
  }
  return <ApiDialog title="导出 API 配置" onClose={onClose} busy={busy} problem={blocked ? unsafeAddressMessage : problem} footer={<>
    <button type="button" disabled={busy} onClick={onClose}>取消</button>
    <button type="button" data-stn-intent="export" class="primary" disabled={busy || blocked || !selected.length} onClick={() => void download()}>
      {busy ? '导出中…' : `导出 TXT（${selected.length}）`}
    </button>
  </>}>
    <p class="stm-api-v5-note">文件含明文 API Key，请妥善保管，勿分享。无法读取的密钥会标注，服务账号私钥不会导出。</p>
    <button type="button" class="link" disabled={busy} onClick={() => setSelected(selected.length === entries.length ? [] : entries)}>
      {selected.length === entries.length ? '取消全选' : '全选当前结果'}
    </button>
    {entries.map(entry => <label key={entry.id} class="stm-api-v5-row">
      <span class="stm-api-v5-info"><b>{entry.name}</b><small>{unsafe.has(entry) ? '地址待检查，无法导出' : entry.model || entry.url}</small></span>
      <input type="checkbox" data-stn-part="check" disabled={busy} checked={selected.includes(entry)}
        onChange={e => setSelected(e.currentTarget.checked ? [...selected, entry] : selected.filter(item => item !== entry))} />
    </label>)}
  </ApiDialog>;
}
