import { useState } from 'preact/hooks';
import { ctx, toast } from '../../st/st';
import type { ApiPasteItem } from '../../tools/studio/apiImport';
import { getApiSourceMeta, inferApiGroup, isHttpApiUrl, saveApiVaultEntry, type ApiMode, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { getAvailableApiSources } from '../../tools/studio/apiSources';
import { rememberSharedKey } from '../../tools/studio/sharedApi';
import { ApiDialog } from './ApiV5Parts';

export function ApiBatchDialog({ items, defaults, mode, onBack, onDone }: {
  items: ApiPasteItem[]; defaults: Pick<ApiVaultEntry, 'source' | 'url' | 'name' | 'group' | 'model'>;
  mode: ApiMode; onBack: () => void; onDone: () => void;
}) {
  const [rows, setRows] = useState(() => items.map((item, index) => ({ item, index, checked: true })));
  const [url, setUrl] = useState(defaults.url);
  const [model, setModel] = useState(defaults.model);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const sources = getAvailableApiSources(mode);
  const preview = rows.map(({ item, index, checked }) => {
    const source = mode === 'cc' && item.source ? item.source : defaults.source;
    const def = getApiSourceMeta(source, mode);
    const address = item.url ?? url.trim();
    const name = item.name || defaults.name.trim() || (isHttpApiUrl(address) ? new URL(address).hostname : def.short);
    const modelId = item.model || model.trim();
    const group = defaults.group.trim() || (item.source || item.model ? item.group : undefined) || inferApiGroup(source, modelId, name);
    const valid = sources.some(s => s.value === source) && Boolean(def.secretKey || def.proxyKey)
      && (address ? isHttpApiUrl(address) : def.urlMode !== 'required');
    return { index, checked, valid, def, draft: {
      mode, name, group, source, url: address, model: modelId, apiKey: item.apiKey,
    } };
  });
  const selected = preview.filter(row => row.checked);
  async function save() {
    if (busy) return;
    setBusy(true);
    const owner = ctx().extensionSettings;
    const saved = new Set<number>();
    try {
      for (const { draft, index } of selected) {
        if (owner !== ctx().extensionSettings) break;
        try {
          const entry = await saveApiVaultEntry(draft);
          saved.add(index);
          if (mode === 'cc' && entry.source === 'custom') rememberSharedKey(entry, draft.apiKey, 'stored');
        } catch { /* Keep failed rows for retry without printing a host response containing a key. */ }
      }
      if (saved.size) toast('success', `已新增 ${saved.size} 条 API 配置`);
      if (saved.size === selected.length) onDone();
      else {
        setRows(rows.filter(row => !saved.has(row.index)));
        setProblem(`还有 ${selected.length - saved.size} 条未保存，请核对来源和地址后重试。`);
      }
    } finally { setBusy(false); }
  }
  return <ApiDialog title={`批量识别 · ${rows.length} 个 Key`} busy={busy} onClose={onBack} problem={problem}
    footer={<>
      <button type="button" disabled={busy} onClick={onBack}>返回编辑</button>
      <button type="button" data-stn-intent="import" class="primary" onClick={() => void save()}
        disabled={busy || !selected.length || selected.some(row => !row.valid)}>
        {busy ? '导入中…' : `导入所选（${selected.length}）`}
      </button>
    </>}>
    <p class="stm-api-v5-note">请核对每个 Key 的来源和地址。每项新增一条连接，同名自动编号，不切换当前连接。</p>
    <fieldset disabled={busy} class="stm-api-v5-fields">
      {rows.some(row => row.item.url === undefined) && getApiSourceMeta(defaults.source, mode).urlMode !== 'hidden' &&
        <label>共用接口地址（仅补全缺失项）<input type="url" value={url} placeholder="https://api.example.com/v1" onInput={e => setUrl(e.currentTarget.value)} /></label>}
      {rows.some(row => !row.item.model) && <label>缺省模型（选填）<input value={model} onInput={e => setModel(e.currentTarget.value)} /></label>}
      <button type="button" class="link" onClick={() => setRows(rows.map(row => ({ ...row, checked: selected.length !== rows.length })))}>
        {selected.length === rows.length ? '取消全选' : '全选'}
      </button>
    </fieldset>
    {preview.map(({ index, checked, draft, valid, def }) => <label key={index} class="stm-api-v5-row">
      <span class="stm-api-v5-info">
        <b>{index + 1}. {draft.name} · ••••{draft.apiKey.length > 8 ? draft.apiKey.slice(-4) : ''}</b>
        <small style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{def.label} · {def.urlMode === 'hidden' ? '官方直连' : draft.url || '默认地址'}</small>
        {draft.model && <small>{draft.model}</small>}
        {!valid && <small role="alert">请检查来源是否支持密钥和接口地址是否有效</small>}
      </span>
      <input type="checkbox" data-stn-part="check" checked={checked} disabled={busy}
        onChange={() => setRows(rows.map(row => row.index === index ? { ...row, checked: !checked } : row))} />
    </label>)}
  </ApiDialog>;
}
