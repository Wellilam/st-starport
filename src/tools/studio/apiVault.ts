import { signal } from '@preact/signals';
import { normalizeOpenAiBaseUrl } from '../../core/illust';
import { ctx, toast, type Any } from '../../st/st';
import { idbGet, idbSet } from './idb';

const VAULT_KEY = 'starmap_api_vault_v1';

export interface ApiSourceDef {
  value: string;
  label: string;
  short: string;
  secretKey: string;
  keySel: string;
  modelSel: string;
  modelField: string;
}

export const API_SOURCES: ApiSourceDef[] = [
  { value: 'custom', label: '自定义 (OpenAI 兼容反代)', short: '反代', secretKey: 'api_key_custom', keySel: '#api_key_custom', modelSel: '#custom_model_id', modelField: 'custom_model_id' },
  { value: 'makersuite', label: 'Google AI Studio (Gemini)', short: 'Gemini', secretKey: 'api_key_makersuite', keySel: '#api_key_makersuite', modelSel: '#model_google_select', modelField: 'google_model' },
  { value: 'claude', label: 'Claude (Anthropic)', short: 'Claude', secretKey: 'api_key_claude', keySel: '#api_key_claude', modelSel: '#model_claude_select', modelField: 'claude_model' },
  { value: 'openai', label: 'OpenAI 官方', short: 'OpenAI', secretKey: 'api_key_openai', keySel: '#api_key_openai', modelSel: '#model_openai_select', modelField: 'openai_model' },
  { value: 'openrouter', label: 'OpenRouter', short: 'OpenRouter', secretKey: 'api_key_openrouter', keySel: '#api_key_openrouter', modelSel: '#model_openrouter_select', modelField: 'openrouter_model' },
  { value: 'deepseek', label: 'DeepSeek', short: 'DeepSeek', secretKey: 'api_key_deepseek', keySel: '#api_key_deepseek', modelSel: '#model_deepseek_select', modelField: 'deepseek_model' },
  { value: 'xai', label: 'xAI (Grok)', short: 'Grok', secretKey: 'api_key_xai', keySel: '#api_key_xai', modelSel: '#model_xai_select', modelField: 'xai_model' },
  { value: 'vertexai', label: 'Google Vertex AI', short: 'Vertex', secretKey: 'api_key_vertexai', keySel: '#api_key_vertexai', modelSel: '#model_vertexai_select', modelField: 'vertexai_model' },
];

export interface ApiVaultEntry {
  id: string;
  name: string;
  group: string;
  source: string;
  url: string;
  apiKey: string;
  model: string;
  updatedAt: number;
}

export interface NativeConnProfile {
  id: string;
  name: string;
  active: boolean;
}

export const apiVaultEntries = signal<ApiVaultEntry[]>([]);
export const apiVaultLoaded = signal(false);
export const activeVaultId = signal<string>('');

export function getApiSourceMeta(src: string): ApiSourceDef {
  return API_SOURCES.find((s) => s.value === src) ?? API_SOURCES[0];
}

export function inferApiGroup(source: string, model: string, name: string): string {
  const s = `${source} ${model} ${name}`.toLowerCase();
  if (/gemini|makersuite|vertex/.test(s)) return 'Gemini';
  if (/claude|anthropic|sonnet|opus|haiku/.test(s)) return 'Claude';
  if (/deepseek/.test(s)) return 'DeepSeek';
  if (/openrouter/.test(s)) return 'OpenRouter';
  if (/gpt|openai|o1-|o3-|o4-/.test(s)) return 'OpenAI';
  return '通用反代';
}

export async function ensureApiVaultLoaded(): Promise<void> {
  if (apiVaultLoaded.value) return;
  const raw = await idbGet<ApiVaultEntry[]>(VAULT_KEY);
  if (Array.isArray(raw)) {
    apiVaultEntries.value = raw.filter((x) => x && typeof x.id === 'string');
  }
  apiVaultLoaded.value = true;
}

export async function saveApiVaultEntry(entry: Omit<ApiVaultEntry, 'id' | 'updatedAt'> & { id?: string }): Promise<ApiVaultEntry> {
  await ensureApiVaultLoaded();
  const clean: ApiVaultEntry = {
    id: entry.id || `api_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: entry.name.trim() || '未命名接口',
    group: entry.group.trim() || inferApiGroup(entry.source, entry.model, entry.name),
    source: entry.source || 'custom',
    url: entry.url.trim(),
    apiKey: entry.apiKey.trim(),
    model: entry.model.trim(),
    updatedAt: Date.now(),
  };
  const prev = apiVaultEntries.value;
  const exists = prev.some((x) => x.id === clean.id);
  const next = exists ? prev.map((x) => (x.id === clean.id ? clean : x)) : [clean, ...prev];
  apiVaultEntries.value = next;
  await idbSet(VAULT_KEY, next);
  return clean;
}

export async function deleteApiVaultEntry(id: string): Promise<void> {
  await ensureApiVaultLoaded();
  const next = apiVaultEntries.value.filter((x) => x.id !== id);
  apiVaultEntries.value = next;
  if (activeVaultId.value === id) activeVaultId.value = '';
  await idbSet(VAULT_KEY, next);
}

export function getLiveApiState(): {
  source: string;
  meta: ApiSourceDef;
  url: string;
  model: string;
} {
  const c = ctx();
  const oai: Any = c.chatCompletionSettings ?? {};
  const srcEl = document.querySelector<HTMLSelectElement>('#chat_completion_source');
  const source = srcEl?.value || String(oai.chat_completion_source || 'custom');
  const meta = getApiSourceMeta(source);

  const url = source === 'custom'
    ? String(document.querySelector<HTMLInputElement>('#custom_api_url_text')?.value || oai.custom_url || '').trim()
    : String(document.querySelector<HTMLInputElement>('#openai_reverse_proxy')?.value || oai.reverse_proxy || '').trim();

  let model = String(document.querySelector<HTMLInputElement | HTMLSelectElement>(meta.modelSel)?.value || '').trim();
  if (!model && oai[meta.modelField]) model = String(oai[meta.modelField]).trim();
  if (!model && source === 'custom') {
    model = String(document.querySelector<HTMLSelectElement>('#model_custom_select')?.value || '').trim();
  }
  return { source, meta, url, model };
}

export function getNativeConnectionProfiles(): NativeConnProfile[] {
  const out: NativeConnProfile[] = [];
  try {
    const c = ctx();
    const cm: Any = c.extensionSettings?.connectionManager;
    const selectedId = String(cm?.selectedProfile ?? '');
    if (Array.isArray(cm?.profiles)) {
      for (const p of cm.profiles) {
        if (!p?.id) continue;
        out.push({
          id: String(p.id),
          name: String(p.name || p.id),
          active: String(p.id) === selectedId,
        });
      }
    }
  } catch { /* ignore */ }
  return out;
}

function dispatchValue(el: HTMLElement | null, val: string): void {
  if (!el) return;
  if (el.tagName === 'SELECT') {
    const sel = el as HTMLSelectElement;
    let opt = Array.from(sel.options).find((o) => o.value === val);
    if (!opt && val) {
      opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      sel.append(opt);
    }
    if (opt) {
      sel.value = opt.value;
      opt.selected = true;
    }
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  } else {
    const inp = el as HTMLInputElement;
    inp.value = val;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

export async function switchNativeProfile(profileId: string): Promise<boolean> {
  try {
    const sel = document.querySelector<HTMLSelectElement>('#connection_profiles');
    if (sel) {
      dispatchValue(sel, profileId);
      toast('success', '已切换酒馆连接预设');
      return true;
    }
    const c = ctx();
    const cmd = c.SlashCommandParser?.commands?.['profile'];
    if (typeof cmd?.callback === 'function') {
      await cmd.callback({}, profileId);
      toast('success', '已切换酒馆连接预设');
      return true;
    }
  } catch { /* ignore */ }
  toast('warning', '未找到酒馆连接预设选择器');
  return false;
}

async function writeSecretKey(secretKey: string, keySel: string, rawKey: string): Promise<void> {
  const clean = rawKey.trim();
  if (!clean) return;
  let wrote = false;
  try {
    const c = ctx();
    const cmd = c.SlashCommandParser?.commands?.['secret-write'];
    if (typeof cmd?.callback === 'function') {
      await cmd.callback({ key: secretKey }, clean);
      wrote = true;
    }
  } catch { /* fallback below */ }

  dispatchValue(document.querySelector<HTMLElement>(keySel), clean);

  if (!wrote) {
    try {
      const c = ctx();
      const headers = typeof c.getRequestHeaders === 'function'
        ? c.getRequestHeaders()
        : { 'Content-Type': 'application/json' };
      await fetch('/api/secrets/write', {
        method: 'POST',
        headers,
        body: JSON.stringify({ key: secretKey, value: clean }),
      });
    } catch { /* ignore */ }
  }
}

export async function applyApiVaultEntry(rec: ApiVaultEntry): Promise<boolean> {
  const c = ctx();
  const oai: Any = c.chatCompletionSettings ?? null;
  const meta = getApiSourceMeta(rec.source);
  try {
    const mainApiEl = document.querySelector<HTMLSelectElement>('#main_api');
    if (mainApiEl && mainApiEl.value !== 'openai') dispatchValue(mainApiEl, 'openai');

    const srcEl = document.querySelector<HTMLSelectElement>('#chat_completion_source');
    if (srcEl && srcEl.value !== meta.value) dispatchValue(srcEl, meta.value);
    if (oai) oai.chat_completion_source = meta.value;

    await new Promise((r) => setTimeout(r, 80));

    if (rec.url) {
      if (meta.value === 'custom') {
        dispatchValue(document.querySelector<HTMLElement>('#custom_api_url_text'), rec.url);
        if (oai) oai.custom_url = rec.url;
      } else {
        dispatchValue(document.querySelector<HTMLElement>('#openai_reverse_proxy'), rec.url);
        if (oai) oai.reverse_proxy = rec.url;
      }
    }

    if (rec.apiKey) {
      await writeSecretKey(meta.secretKey, meta.keySel, rec.apiKey);
    }

    if (rec.model) {
      dispatchValue(document.querySelector<HTMLElement>(meta.modelSel), rec.model);
      if (meta.value === 'custom') {
        dispatchValue(document.querySelector<HTMLElement>('#model_custom_select'), rec.model);
      }
      if (oai && meta.modelField) oai[meta.modelField] = rec.model;
    }

    c.saveSettingsDebounced?.();
    const connBtn = document.querySelector<HTMLElement>('#api_button_openai');
    if (connBtn) setTimeout(() => { try { connBtn.click(); } catch { /* ignore */ } }, 100);

    activeVaultId.value = rec.id;
    toast('success', `已切换至 API「${rec.name}」`);
    return true;
  } catch (err) {
    toast('warning', `切换 API 失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

function extractModelIds(payload: Any): string[] {
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.models)
      ? payload.models
      : Array.isArray(payload)
        ? payload
        : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const id = String(typeof item === 'string' ? item : item?.id ?? item?.name ?? '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}

/**
 * 拉取任意 OpenAI 兼容端点的模型列表：
 * - 优先走酒馆服务端 `/api/backends/chat-completions/status` 代转发，彻底绕开火山方舟、天翼云等国内云厂商浏览器的 CORS 预检 404 与 `Access-Control-Allow-Origin: *,*` 拦截，且不会改写酒馆当前聊天配置或全局密钥；
 * - 若处于无酒馆后端的离线预览环境，再回退浏览器直连 `GET <base>/models`。
 */
export async function fetchModelsFromEndpoint(rawUrl: string, apiKey: string, source = 'openai'): Promise<string[]> {
  const base = normalizeOpenAiBaseUrl(rawUrl);
  if (!base) throw new Error('请先填写接口地址（如 https://.../v1）');
  const cleanKey = apiKey.trim();
  const c = ctx();

  let proxyErrMsg = '';
  if (typeof c?.getRequestHeaders === 'function') {
    try {
      const proxyBody: Record<string, unknown> = cleanKey
        ? {
            chat_completion_source: 'openai',
            reverse_proxy: base,
            proxy_password: cleanKey,
          }
        : source === 'custom'
          ? {
              chat_completion_source: 'custom',
              custom_url: base,
            }
          : {
              chat_completion_source: source || 'openai',
              reverse_proxy: base,
            };

      const resp = await fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify(proxyBody),
      });
      if (resp.ok) {
        const data: Any = await resp.json();
        const parsed = extractModelIds(data);
        if (!data?.error && parsed.length > 0) return parsed;
        if (!data?.error && (Array.isArray(data?.data) || Array.isArray(data?.models))) return parsed;
        if (data?.error) {
          proxyErrMsg = String(
            data?.message ||
              '接口拒绝了拉取请求（最常见是 API Key 填错/已失效返回 401，或 Base URL 路径不对返回 404；可点 Key 右侧「显示」核对密钥，或点「测试连接」查看上游详细报错）',
          );
        }
      } else if (resp.status !== 404) {
        const detail = (await resp.text().catch(() => '')).slice(0, 140);
        proxyErrMsg = `HTTP ${resp.status}${detail ? `：${detail}` : ''}`;
      }
    } catch {
      // 回退浏览器直连尝试
    }
  }

  const endpoint = /\/models$/i.test(base) ? base : `${base}/models`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`;
  try {
    const res = await fetch(endpoint, { method: 'GET', headers });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 140);
      throw new Error(`HTTP ${res.status}${detail ? `：${detail}` : ''}`);
    }
    const json: Any = await res.json();
    return extractModelIds(json);
  } catch (err) {
    if (proxyErrMsg) throw new Error(proxyErrMsg);
    const msg = (err as Error)?.message || '';
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      throw new Error('接口拒绝浏览器跨域直连，且服务端代转发未成功（请核对接口地址与 API Key）');
    }
    throw err;
  }
}

/**
 * 通过酒馆服务端 `/api/backends/chat-completions/generate` 代转发调用独立 OpenAI 兼容对话渠道（无酒馆后端时自动回退浏览器直连）：
 * - 规避火山方舟、天翼云等云厂商无浏览器 CORS 导致的 `Failed to fetch`；
 * - 固定携带 `tool_choice: 'none'`，避免第三方前端拦截脚本将严格协议请求改写成工具调用；
 * - 不写入酒馆 secrets，也不污染主界面当前聊天模型。
 */
export async function requestChatViaStProxy(opts: {
  rawUrl: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: string; content: unknown }>;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const base = normalizeOpenAiBaseUrl(opts.rawUrl);
  if (!base) throw new Error('尚未填写 API 地址');
  const cleanKey = opts.apiKey.trim();
  const model = opts.model.trim() || 'gpt-4o-mini';
  const c = ctx();

  if (typeof c?.getRequestHeaders === 'function') {
    const resp = await fetch('/api/backends/chat-completions/generate', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({
        chat_completion_source: 'openai',
        reverse_proxy: base,
        proxy_password: cleanKey,
        model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.4,
        max_tokens: opts.maxTokens ?? 4096,
        stream: false,
        tool_choice: 'none',
        presence_penalty: 0,
        frequency_penalty: 0,
      }),
    });
    if (resp.status !== 404) {
      if (!resp.ok) {
        const detail = (await resp.text().catch(() => '')).slice(0, 180);
        throw new Error(`HTTP ${resp.status}${detail ? `：${detail}` : ''}`);
      }
      const data: Any = await resp.json();
      if (data?.error) {
        const errMsg = typeof data.error === 'string' ? data.error : data.error?.message || JSON.stringify(data.error).slice(0, 160);
        throw new Error(errMsg);
      }
      const content = data?.choices?.[0]?.message?.content ?? data?.content;
      if (!content) throw new Error('返回内容为空');
      return typeof content === 'string' ? content : JSON.stringify(content);
    }
  }

  const endpoint = `${base}/chat/completions`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: opts.temperature ?? 0.4,
      stream: false,
      messages: opts.messages,
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 180);
    throw new Error(`HTTP ${res.status}${detail ? `：${detail}` : ''}`);
  }
  const data: Any = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('返回内容为空');
  return String(content);
}
