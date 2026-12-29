import { useState } from 'preact/hooks';
import { toast } from '../../st/st';
import { apiBatchRows, apiPasteId, type ApiBatchDefaults, type ApiBatchProgress, type ApiPasteItem } from '../../tools/studio/apiImport';
import { getApiSourceMeta, isHttpApiUrl, saveApiVaultEntry, type ApiMode } from '../../tools/studio/apiVault';
import { getAvailableApiSources } from '../../tools/studio/apiSources';
import { rememberSharedKey } from '../../tools/studio/sharedApi';
import { ApiDialog } from './ApiV5Parts';

export function ApiBatchDialog({ items, defaults, mode, progress, onChange, current, onBack, onDone }: {
  items: ApiPasteItem[]; defaults: ApiBatchDefaults;
  mode: ApiMode; progress: ApiBatchProgress; onChange: (progress: ApiBatchProgress) => void; current: () => boolean;
  onBack: (url: string, model: string) => void; onDone: () => void;
}) {
  const [rows, setRows] = useState(items);
  const [url, setUrl] = useState(defaults.url);
  const [model, setModel] = useState(defaults.model);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const sources = getAvailableApiSources(mode);
  const preview = apiBatchRows(rows, { ...defaults, url, model }, mode, progress).map(row => {
    const { draft, def } = row;
    const supported = sources.some(s => s.value === draft.source) && Boolean(def.secretKey || def.proxyKey)
      && (draft.url ? def.urlMode !== 'hidden' && isHttpApiUrl(draft.url) : def.urlMode !== 'required');
    const issue = !supported ? '请检查来源是否支持密钥和接口地址是否有效'
      : draft.source === 'workers_ai' && !draft.workersAccountId?.trim()
        ? '缺少 Cloudflare 账户 ID。请返回编辑，选择 Cloudflare Workers AI 并补填账户 ID。' : '';
    return { ...row, issue };
  });
  const selected = preview.filter(row => row.checked);
  function select(indices: number[], checked: boolean) {
    const unchecked = new Set(progress.unchecked);
    for (const index of indices) {
      const id = apiPasteId(rows[index]);
      if (checked) unchecked.delete(id);
      else unchecked.add(id);
    }
    onChange({ ...progress, unchecked });
  }
  const back = () => onBack(url, model);
  async function save() {
    if (busy) return;
    setBusy(true);
    const saved = new Set<string>();
    let failed = 0;
    try {
      for (const { draft, id } of selected) {
        if (!current()) return;
        let entry;
        try {
          entry = await saveApiVaultEntry(draft);
        } catch {
          // Report the count without exposing a host error containing the key.
          failed++;
          continue;
        }
        if (!current()) return;
        saved.add(id);
        if (mode === 'cc' && entry.source === 'custom') rememberSharedKey(entry, draft.apiKey, 'stored');
      }
      if (!current()) return;
      if (saved.size) toast('success', `已新增 ${saved.size} 条 API 配置`);
      if (saved.size === selected.length) onDone();
      else {
        onChange({ ...progress, saved: new Set([...progress.saved, ...saved]) });
        setRows(preview.filter(row => !saved.has(row.id)).map(row => rows[row.index]));
        setProblem('还有 ' + failed + ' 条未保存，请核对来源和地址后重试。密钥可能已存入酒馆密钥库。');
      }
    } finally { setBusy(false); }
  }
  return <ApiDialog title={'批量识别 · ' + preview.length + ' 个 Key'} busy={busy} onClose={back} problem={problem}
    footer={<>
      <button type="button" disabled={busy} onClick={back}>返回编辑</button>
      <button type="button" data-stn-intent="import" class="primary" onClick={() => void save()}
        disabled={busy || !selected.length || selected.some(row => row.issue)}>
        {busy ? '导入中…' : `导入所选（${selected.length}）`}
      </button>
    </>}>
    <p class="stm-api-v5-note">{preview.length ? '请核对每个 Key 的来源和地址。每项新增一条连接，同名自动编号，不切换当前连接。' : '这些配置已在本批次保存。'}</p>
    <fieldset disabled={busy} class="stm-api-v5-fields">
      {rows.some(row => row.url === undefined) && getApiSourceMeta(defaults.source, mode).urlMode !== 'hidden' &&
        <label>共用接口地址（仅补全缺失项）<input type="url" value={url} placeholder="https://api.example.com/v1" onInput={e => setUrl(e.currentTarget.value)} /></label>}
      {rows.some(row => !row.model) && <label>缺省模型（选填）<input value={model} onInput={e => setModel(e.currentTarget.value)} /></label>}
      <button type="button" disabled={!preview.length} class="link" onClick={() => select(preview.map(row => row.index), selected.length !== preview.length)}>
        {selected.length === preview.length ? '取消全选' : '全选'}
      </button>
    </fieldset>
    {preview.map(({ index, checked, draft, issue, def }) => <label key={index} class="stm-api-v5-row">
      <span class="stm-api-v5-info">
        <b>{index + 1}. {draft.name} · ••••{draft.apiKey.length > 8 ? draft.apiKey.slice(-4) : ''}</b>
        <small style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{def.label} · {def.urlMode === 'hidden' ? '官方直连' : draft.url || '默认地址'}</small>
        {draft.model && <small>{draft.model}</small>}
        {draft.workersAccountId && <small>账户 ID · {draft.workersAccountId}</small>}
        {draft.source === 'azure_openai' && <small>部署 · {draft.azureDeployment || draft.model} · {draft.azureApiVersion || '默认版本'}</small>}
        {issue && <small role="alert">{issue}</small>}
      </span>
      <input type="checkbox" data-stn-part="check" checked={checked} disabled={busy}
        onChange={() => select([index], !checked)} />
    </label>)}
  </ApiDialog>;
}
