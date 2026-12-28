import { ctx } from '../../st/st';
import { getApiSourceMeta, readApiEntryKey, type ApiVaultEntry } from './apiVault';
import { looksLikeServiceAccount } from './vertex';

type KeyBinding = Pick<ApiVaultEntry, 'apiKey' | 'secretId' | 'source' | 'mode' | 'vertexAuth'>;

/** Only expose the bound API key through the host's normal permission check. */
export async function readDisplayKey(entry: KeyBinding, signal?: AbortSignal): Promise<string> {
  if (entry.vertexAuth === 'full') return '';
  const owner = ctx().extensionSettings;
  const value = await readApiEntryKey(entry, signal);
  if (signal?.aborted || owner !== ctx().extensionSettings || looksLikeServiceAccount(value)
    || /[\r\n]|\*{3,}|•{3,}/.test(value)) return '';
  return value;
}

export async function apiExportText(entries: ApiVaultEntry[]) {
  const owner = ctx().extensionSettings;
  const blocks: string[] = [];
  let missing = 0;
  for (const entry of entries) {
    const key = await readDisplayKey(entry);
    if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新导出。');
    const source = entry.source === 'novelai' ? 'NovelAI' : getApiSourceMeta(entry.source, entry.mode).label;
    const lines = [
      '名称：' + entry.name, '来源：' + source,
      entry.url && '接口地址：' + entry.url,
      entry.model && '模型：' + entry.model,
      entry.group && '分组：' + entry.group,
      key ? 'API Key：' + key : entry.vertexAuth === 'full' ? '未导出服务账号' : entry.secretId ? '密钥不可读取' : '未绑定密钥',
    ];
    if (!key && (entry.secretId || entry.apiKey)) missing++;
    blocks.push(lines.filter(Boolean).map(line => line.replace(/[\r\n]+/g, ' ')).join('\r\n'));
  }
  return { text: blocks.join('\r\n\r\n') + '\r\n', missing };
}
