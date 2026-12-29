import { ctx } from '../../st/st';
import { API_SOURCES, getApiSourceMeta, inferApiGroup, isHttpApiUrl, type ApiVaultEntry } from './apiVault';
import { type ApiMode, getAvailableApiSources } from './apiSources';
import { looksLikeServiceAccount } from './vertex';

const URL = /https?:\/\/[^\s"'<>，。；）),;]+/i;
const MODEL = /\b(?:claude-|gemini-|deepseek-|gpt-|grok-|o[134]-|qwen)[\w.\/-]+\b/i;
const LABELLED_MODEL = /(?:推荐模型|默认模型|模型(?:[ \t]*(?:id|名称))?|model(?:[ \t]*id)?)[ \t]*[:：=][ \t]*([\w.:/-]+)/i;

export function parseApiPaste(raw: string, mode: ApiMode = 'cc'): Partial<ApiVaultEntry> {
  if (TXT_RECORD.test(raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'))) return parseApiBatch(raw, mode)[0] ?? {};
  const { keys, metadata } = extractKeys(raw);
  const parsed = parseMetadata(metadata, keys[0]);
  if (mode !== 'cc') delete parsed.source;
  return parsed;
}

function parseMetadata(raw: string, apiKey = ''): Partial<ApiVaultEntry> {
  const url = (raw.match(URL)?.[0] ?? '').replace(/[.,;，。；]+$/, '');
  const model = raw.match(LABELLED_MODEL)?.[1] || raw.match(MODEL)?.[0] || '';
  const host = isHttpApiUrl(url) ? new globalThis.URL(url).hostname.toLowerCase() : '';
  const sourceLabel = raw.match(/^来源[：:][ \t]*(.+)$/m)?.[1]?.trim();
  const declared = API_SOURCES.find(item => item.label === sourceLabel)?.value;
  const source = declared || ({
    'api.openai.com': 'openai', 'api.anthropic.com': 'claude',
    'generativelanguage.googleapis.com': 'makersuite', 'api.deepseek.com': 'deepseek',
    'api.x.ai': 'xai', 'openrouter.ai': 'openrouter', 'api.siliconflow.cn': 'siliconflow',
  } as Record<string, string>)[host] || 'custom';
  const label = raw.match(/^[ \t]*(?:站点|名称|名字|渠道|name)[ \t]*[:：=][ \t]*([^\r\n]+)/im)?.[1]?.trim();
  const cleanLine = raw.split(/\r?\n/).map((line) => line.trim()).find((line) =>
    /[\p{L}\p{N}]/u.test(line) && line.length <= 28 && !URL.test(line) && !(apiKey && line.includes(apiKey))
    && !(model && line.includes(model)) && !/^(?:api|地址|接口|base|模型|model|密钥|key|分组|来源|[0-9]+[.、:：]?$)/i.test(line),
  );
  const name = (label && !(apiKey && label.includes(apiKey)) ? label : '') || cleanLine?.replace(/^[【[「]|[】\]」]$/g, '') || host;
  const group = raw.match(/^分组[：:][ \t]*(.+)$/m)?.[1]?.trim();
  if (!url && !apiKey && !model) return {};
  return {
    ...(name ? { name } : {}), ...(url || declared ? { url, source } : {}), ...(apiKey ? { apiKey } : {}),
    ...(model ? { model } : {}), group: group || inferApiGroup(source, model, name),
  };
}

const KEY_LABEL = /(?:api[ _-]*keys?|access[ _-]*key|secret|password|密码|密钥|\bkeys?|\btoken|令牌)[ \t]*[:：=][ \t]*(?:Bearer[ \t]+)?["']?([^\s"',;<>，。；）)\]]+)/gi;
const KEY_TOKEN = /(?:Bearer[ \t]+)?([\w.=+/-]+)(?=$|[\s,，;；"'[\]。)）])/i;
const PREFIX = /^(?:sk-[\w.-]+|AIza[\w-]{20,}|gsk_[\w-]{16,}|xai-[\w-]{16,}|ak-[\w-]{16,})$/i;

const BOUNDARY = /(?:^|[\s,，;；"'\[\]：(（:、])/;
const CANDIDATE = new RegExp(`${URL.source}|${BOUNDARY.source}(?:${KEY_LABEL.source}|${KEY_TOKEN.source})`, 'gi');

function extractKeys(text: string) {
  const keys: string[] = [];
  const model = text.match(LABELLED_MODEL)?.[1];
  // Strip credentials before deriving names or models. A second key must never become a profile label.
  const metadata = text.replace(CANDIDATE, (match, labelled?: string, token?: string) => {
    if (URL.test(match)) return match;
    const key = (labelled || token || '').replace(/\.$/, '');
    const bare = key !== model && key.length >= 18 && /[a-z]/i.test(key) && /\d/.test(key) && !MODEL.test(key);
    if (!labelled && !PREFIX.test(key) && !/\bBearer\s/i.test(match) && !bare) return match;
    if (key && !/[*•]{3,}/.test(key)) keys.push(key);
    return ' ';
  });
  return { keys, metadata };
}

export type ApiPasteItem = Partial<ApiVaultEntry> & { apiKey: string };

// Only a complete export record owns the whole key line, including punctuation and spaces.
const TXT_RECORD = /^名称：(.*)\n来源：(.+)\n(?:接口地址：(.*)\n)?(?:模型：(.*)\n)?(?:分组：(.*)\n)?(?:Cloudflare 账户 ID：(.*)\n)?(?:Azure 部署名称：(.*)\n)?(?:Azure API 版本：(.*)\n)?(?:API Key：(.*)|未导出服务账号|密钥不可读取|未绑定密钥)$/m;

export function apiPasteId(item: ApiPasteItem): string {
  return JSON.stringify([item.source, item.url, item.model, item.apiKey,
    item.workersAccountId?.trim(), item.azureDeployment?.trim(), item.azureApiVersion?.trim()]);
}

export function parseApiBatch(raw: string, mode: ApiMode = 'cc'): ApiPasteItem[] {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const items: ApiPasteItem[] = [];
  let start = 0;
  for (const record of text.matchAll(new RegExp(TXT_RECORD.source, 'gm'))) {
    items.push(...parseFreeText(text.slice(start, record.index), mode));
    start = record.index + record[0].length;
    const [, name, label, url = '', model = '', group = '', workersAccountId, azureDeployment, azureApiVersion, apiKey] = record;
    if (!apiKey || /[*•]{3,}/.test(apiKey) || looksLikeServiceAccount(apiKey)) continue;
    const sources = mode === 'cc' ? API_SOURCES : getAvailableApiSources(mode);
    const source = label === 'NovelAI' ? 'novelai' : sources.find(item => item.label === label)?.value;
    if (source) items.push({ name, source, url, model, group, apiKey,
      ...(source === 'workers_ai' && workersAccountId ? { workersAccountId } : {}),
      ...(source === 'azure_openai' ? { azureDeployment, azureApiVersion } : {}),
    });
  }
  items.push(...parseFreeText(text.slice(start), mode));
  const unique = new Map<string, ApiPasteItem>();
  for (const item of items) {
    const id = apiPasteId(item);
    if (!unique.has(id)) unique.set(id, item);
  }
  return [...unique.values()];
}

/** Split repeated endpoint records, retaining a shared address/model for lists of keys. */
function parseFreeText(raw: string, mode: ApiMode): ApiPasteItem[] {
  const blocks: string[] = [];
  let block = '';
  let hasUrl = false;
  let hasHeading = false;
  const multipleUrls = (raw.match(new RegExp(URL.source, 'gi')) ?? []).length > 1;
  const lines = raw.replace(/[ \t,，;；]+(?=https?:\/\/)/gi, '\n').split(/\r?\n/);
  for (const line of lines) {
    const address = URL.test(line);
    const heading = /^(?:【|(?:名称|站点|名字|渠道|name)\s*[:：=])/i.test(line.trim());
    if ((heading && (hasHeading || (hasUrl && multipleUrls))) || (hasUrl && (address || (multipleUrls && !line.trim())))) {
      blocks.push(block);
      block = '';
      hasUrl = false;
      hasHeading = false;
    }
    hasHeading ||= heading;
    block += line + '\n';
    hasUrl ||= address;
  }
  blocks.push(block);

  const results: ApiPasteItem[] = [];
  for (const part of blocks) {
    const { keys, metadata } = extractKeys(part);
    if (!keys.length) continue;
    const parsed = parseMetadata(metadata, keys[0]);
    if (mode !== 'cc') delete parsed.source;
    for (const apiKey of keys) {
      results.push({ ...parsed, apiKey });
    }
  }
  return results;
}

export interface ApiBatchProgress {
  saved: Set<string>;
  unchecked: Set<string>;
}

export type ApiBatchDefaults = Pick<ApiVaultEntry, 'source' | 'url' | 'model' | 'group' | 'name'
  | 'workersAccountId' | 'azureDeployment' | 'azureApiVersion'>;

export function apiBatchRows(items: ApiPasteItem[], defaults: ApiBatchDefaults,
  mode: ApiMode, progress: ApiBatchProgress) {
  const seen = new Set(progress.saved);
  return items.flatMap((item, index) => {
    const source = item.source ?? defaults.source;
    const def = getApiSourceMeta(source, mode);
    const url = item.url ?? defaults.url.trim();
    const name = item.name || defaults.name.trim() || (isHttpApiUrl(url) ? new globalThis.URL(url).hostname : def.short);
    const model = item.model || defaults.model.trim() || (mode === 'cc' ? '' : def.defaultModel ?? '');
    const group = defaults.group.trim() || (item.source || item.model ? item.group : undefined) || inferApiGroup(source, model, name);
    const draft = { mode, name, group, source, url, model, apiKey: item.apiKey,
      ...(source === 'workers_ai' ? {
        workersAccountId: item.workersAccountId ?? (defaults.source === source ? defaults.workersAccountId : undefined),
      } : {}),
      ...(source === 'azure_openai' ? {
        azureDeployment: item.source ? item.azureDeployment : defaults.azureDeployment,
        azureApiVersion: item.source ? item.azureApiVersion : defaults.azureApiVersion,
      } : {}),
    };
    const id = apiPasteId(draft);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ index, id, def, draft, checked: !progress.unchecked.has(apiPasteId(item)) }];
  });
}

export interface ScannedApi extends Pick<ApiVaultEntry, 'name' | 'url' | 'apiKey' | 'model' | 'source' | 'group'> {
  id: string;
  plugin: string;
}

const NORMALIZED_URL = /(?:api(?:base)?url|(?:base|endpoint|proxy|server)url|endpoint|url|接口地址|反代地址|api地址)$/i;
const NORMALIZED_KEY = /(?:apikey|proxy(?:password|accesskey)|access(?:token|key)|secret(?:key)?|密钥|key)$/i;
const NORMALIZED_MODEL = /(?:model(?:name|id)?|模型(?:名称)?)$/i;

export function scanPluginApis(knownOnly = false): ScannedApi[] {
  const found: ScannedApi[] = [];
  const seen = new WeakSet<object>();
  const candidates = new Set<string>();
  const ignored = new Set(['connectionManager', 'starmap_api_connections_v5']);
  function visit(value: unknown, plugin: string): void {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    let fields: [string, unknown][];
    try { fields = Object.entries(value); } catch { return; }
    const strings = fields.filter((field): field is [string, string] => typeof field[1] === 'string')
      .map(([key, raw]) => [key.replace(/[ _-]/g, '').toLowerCase(), raw.trim()] as const);
    const keys = strings.filter(([key, val]) => NORMALIZED_KEY.test(key)
      && val && !/^\*+|^https?:\/\//i.test(val) && !/secretid$/i.test(key));
    const urls = strings.filter(([key, val]) => NORMALIZED_URL.test(key) && isHttpApiUrl(val)
      && !/(?:\/audio\/|image|\/embeddings(?:\/|$)|\/rerank(?:\/|$))/i.test(new globalThis.URL(val).pathname));
    for (const [field, url] of urls) {
      const prefix = field.replace(NORMALIZED_URL, '');
      const matching = keys.find(([key]) => key.replace(NORMALIZED_KEY, '') === prefix);
      const apiKey = matching?.[1] ?? (keys.length === 1 && urls.length === 1 ? keys[0][1] : '');
      if (!apiKey) continue;
      const model = strings.find(([key]) => NORMALIZED_MODEL.test(key) && key.replace(NORMALIZED_MODEL, '') === prefix)?.[1]
        ?? strings.find(([key]) => NORMALIZED_MODEL.test(key))?.[1] ?? '';
      if (/^(nai|novelai|tts|voice|image|embedding|rerank)/i.test(prefix)
        || /(?:embed(?:ding)?s?|rerank(?:er)?|nai-diffusion)(?:[-_/.]|$)/i.test(model)) continue;
      const fingerprint = JSON.stringify([url.replace(/\/+$/, ''), model, apiKey]);
      if (candidates.has(fingerprint)) continue;
      candidates.add(fingerprint);
      const name = strings.find(([key]) => /^(name|title|名称)$/.test(key))?.[1] || new globalThis.URL(url).hostname;
      found.push({ id: `scan-${found.length}`, name, url, apiKey, model, plugin, source: 'custom', group: inferApiGroup('custom', model, name) });
    }
    for (const [name, child] of fields) {
      if (/^(tts|voice|audio|images?|embedding|rerank|backup|snapshots)/i.test(name)) continue;
      visit(child, plugin);
    }
  }
  const c = ctx();
  for (const [plugin, value] of Object.entries(c.extensionSettings ?? {})) {
    if (knownOnly && plugin !== 'starmap_tools' && !/mvu|magvar/i.test(plugin)) continue;
    if (ignored.has(plugin) || /^(acu(?:_|$)|autocardupdater|shujuku)/i.test(plugin)) continue;
    if (knownOnly && plugin === 'starmap_tools') {
      visit((value as {illust?: unknown} | null)?.illust, '星绘');
      continue;
    }
    visit(value, /mvu|magvar/i.test(plugin) ? 'MVU' : plugin === 'starmap_tools' ? '星港' : plugin);
  }
  visit(c.chatCompletionSettings?.proxies, '酒馆反代');
  return found;
}

export function apiAddressLabel(entry: Pick<ApiVaultEntry, 'url' | 'source' | 'mode'>): string {
  const url = entry.url.replace(/^https?:\/\//, '');
  return [getApiSourceMeta(entry.source, entry.mode).label, url].filter(Boolean).join(' · ');
}
