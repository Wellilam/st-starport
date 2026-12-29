import { ctx } from '../../st/st';
import { apiVaultEntries, auxiliaryApiEntries, canReadApiKeys, findNaiConnection, getApiSourceMeta, isHttpApiUrl, readApiEntryKey, type ApiVaultEntry } from './apiVault';
import { looksLikeServiceAccount } from './vertex';

type KeyBinding = Pick<ApiVaultEntry, 'apiKey' | 'secretId' | 'source' | 'mode' | 'vertexAuth' | 'nativeProfileId'>;

/** The host can edit or remove a profile while the dialog is open. */
export function currentKeyBinding(entry: Partial<ApiVaultEntry>): boolean {
  const current = entry.source === 'novelai' && entry.id ? findNaiConnection(entry.id)
    : (entry.mode === 'cc' ? apiVaultEntries : auxiliaryApiEntries).value.find(item => item.nativeProfileId === entry.nativeProfileId);
  return !!current && current.source === entry.source && current.mode === entry.mode && current.url === entry.url
    && current.workersAccountId === entry.workersAccountId && current.azureDeployment === entry.azureDeployment
    && current.azureApiVersion === entry.azureApiVersion
    && current.secretId === entry.secretId && current.apiKey === entry.apiKey && current.vertexAuth === entry.vertexAuth;
}

/** Only expose the bound API key through the host's normal permission check. */
export async function readDisplayKey(entry: KeyBinding, signal?: AbortSignal): Promise<string> {
  if (entry.vertexAuth === 'full') return '';
  const owner = ctx().extensionSettings;
  // Native proxy passwords are stored inline rather than behind a secret ID.
  if (entry.nativeProfileId && entry.apiKey && !await canReadApiKeys(signal)) return '';
  const value = await readApiEntryKey(entry, signal);
  if (signal?.aborted || owner !== ctx().extensionSettings || looksLikeServiceAccount(value)
    || /[\r\n]|\*{3,}|•{3,}/.test(value)) return '';
  return value;
}

export const unsafeAddressMessage = '接口地址可能含凭证或无法确认安全。请取消勾选标记的连接，或检查地址中的账号、参数和片段后重试。';

/** Check the original address and decoded delimiters, never rewrite an endpoint for export. */
export function canExportApiUrl(url: string): boolean {
  if (!url) return true;
  if (!/^https?:\/\/[^/]/i.test(url) || /[\s\\?#]/.test(url) || !isHttpApiUrl(url)) return false;
  let decoded: string;
  try {
    decoded = decodeURIComponent(url).normalize('NFKC');
  } catch (error) {
    if (error instanceof URIError) return false;
    throw error;
  }
  // Some providers put an opaque key or UUID in a path segment.
  if (decoded.split('/').slice(3).some(part => /^[\w.+-]{24,}$/.test(part) && /[a-z]/i.test(part) && /\d/.test(part))) return false;
  // A remaining percent sign may hide another layer of encoding.
  return !/[?#%\\=\p{Cc}]/u.test(decoded) && !/^https?:\/\/[^/]*@/i.test(decoded)
    && !/\/(?:sk-|gsk_|xai-|ak-|AIza|(?:api[-_]?key|token|secret|password|bearer)[/: ])/i.test(decoded);
}

export async function apiExportText(entries: ApiVaultEntry[]) {
  const selected = entries.map(entry => ({ ...entry }));
  if (selected.some(entry => !canExportApiUrl(entry.url))) throw new Error(unsafeAddressMessage);
  const owner = ctx().extensionSettings;
  const blocks: string[] = [];
  let missing = 0;
  let includesSavedKey = false;
  for (const entry of selected) {
    const key = await readDisplayKey(entry);
    if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新导出。');
    if (key && (entry.nativeProfileId || !entry.apiKey)) includesSavedKey = true;
    const source = entry.source === 'novelai' ? 'NovelAI' : getApiSourceMeta(entry.source, entry.mode).label;
    const lines = [
      '名称：' + entry.name, '来源：' + source,
      entry.url && '接口地址：' + entry.url,
      entry.model && '模型：' + entry.model,
      entry.group && '分组：' + entry.group,
      entry.source === 'workers_ai' && entry.workersAccountId ? 'Cloudflare 账户 ID：' + entry.workersAccountId : '',
      entry.source === 'azure_openai' && entry.azureDeployment ? 'Azure 部署名称：' + entry.azureDeployment : '',
      entry.source === 'azure_openai' && entry.azureApiVersion ? 'Azure API 版本：' + entry.azureApiVersion : '',
      key ? 'API Key：' + key : entry.vertexAuth === 'full' ? '未导出服务账号' : entry.secretId || entry.apiKey ? '密钥不可读取' : '未绑定密钥',
    ];
    if (!key && (entry.secretId || entry.apiKey)) missing++;
    blocks.push(lines.filter(Boolean).map(line => line.replace(/[\r\n]+/g, ' ')).join('\r\n'));
  }
  // Access can change while later rows are being read. Discard the whole file on revocation.
  if (includesSavedKey && !await canReadApiKeys()) throw new Error('无法确认密钥读取权限，已取消导出。');
  if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新导出。');
  return { text: blocks.join('\r\n\r\n') + '\r\n', missing };
}
