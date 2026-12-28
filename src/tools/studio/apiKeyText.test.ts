import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseApiBatch, parseApiPaste } from './apiImport';
import { apiExportText, readDisplayKey } from './apiKeyText';
import type { ApiVaultEntry } from './apiVault';

const profile: ApiVaultEntry = {
  id: 'profile-id', name: '测试站点', updatedAt: 1, source: 'custom', mode: 'cc',
  apiKey: '', url: 'https://relay.example/v1', model: 'gemini-2.5-pro', secretId: 'bound-id', group: '聊天',
};
const host = { extensionSettings: {} };
vi.mock('../../st/st', async importOriginal => ({
  ...await importOriginal<typeof import('../../st/st')>(), ctx: () => host,
}));
afterEach(() => vi.unstubAllGlobals());

describe('智能识别', () => {
  it('keeps the single-entry examples and does not infer a model from the key', () => {
    expect(parseApiPaste('【薄荷公益站】\n接口地址：https://mint.example/v1\nAPI Key：sk-gpt-example-not-a-real-key\n推荐模型：claude-sonnet-4-5'))
      .toMatchObject({ name: '薄荷公益站', url: 'https://mint.example/v1', apiKey: 'sk-gpt-example-not-a-real-key', model: 'claude-sonnet-4-5' });
    expect(parseApiPaste('火山方舟\n地址：https://ark.example/api/v3\n令牌：7f3a9c12-4b8e-4d21-9e0a-123456789abc\n模型：deepseek-r1-250120'))
      .toMatchObject({ name: '火山方舟', apiKey: '7f3a9c12-4b8e-4d21-9e0a-123456789abc' });
    expect(parseApiPaste('https://relay.example/v1 a8f9e2c4b6d103948576a1b2c3d4e5f6 gemini-2.5-pro'))
      .toMatchObject({ apiKey: 'a8f9e2c4b6d103948576a1b2c3d4e5f6', model: profile.model });
    expect(parseApiPaste('模型：my-long-123456-model-name')).not.toHaveProperty('apiKey');
    expect(parseApiPaste('sk-gpt-secret-value')).not.toHaveProperty('model');
  });

  it('deduplicates mixed tokens at a shared endpoint and never uses a second key as the name', () => {
    const items = parseApiBatch('https://relay.example/v1\nsk-first,sk-second；sk-first\nBearer opaque.test123456\n密钥：short\n模型：my-model');
    expect(items.map(i => i.apiKey)).toEqual(['sk-first', 'sk-second', 'opaque.test123456', 'short']);
    for (const item of items) expect(item).toMatchObject({ url: profile.url, model: 'my-model', name: 'relay.example' });
    expect(parseApiBatch('sk-first\nsk-second').every(i => !i.name && !i.url)).toBe(true);
  });

  it('keeps adjacent sites and their models separate even without blank lines', () => {
    const items = parseApiBatch('【甲】\nhttps://a.example/v1 sk-one gpt-4o\n【乙】\nhttps://b.example/v1 sk-one deepseek-chat\nhttps://c.example/v1 sk-three');
    expect(items.map(i => [i.name, i.url, i.model, i.apiKey])).toEqual([
      ['甲', 'https://a.example/v1', 'gpt-4o', 'sk-one'],
      ['乙', 'https://b.example/v1', 'deepseek-chat', 'sk-one'],
      ['c.example', 'https://c.example/v1', undefined, 'sk-three'],
    ]);
  });

  it('ignores masked keys and avoids treating URL paths as credentials', () => {
    expect(parseApiBatch('https://example.com/sk-longtoken-123456789\n密钥：********1234')).toEqual([]);
  });
});

describe('已存 Key 与 TXT 导出', () => {
  it('requests only the bound secret and never uses a current credential', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: true }))
      .mockResolvedValueOnce(Response.json({ value: 'sk-demo' }));
    vi.stubGlobal('fetch', fetch);
    expect(await readDisplayKey(profile)).toBe('sk-demo');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1][0]).toBe('/api/secrets/find');
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ key: 'api_key_custom', id: 'bound-id' });
  });

  it('reports inaccessible keys without leaking IDs or exporting service accounts', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: false }));
    vi.stubGlobal('fetch', fetch);
    const { text, missing } = await apiExportText([profile, { ...profile, source: 'vertexai', vertexAuth: 'full' }]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(missing).toBe(2);
    expect(text).toContain('密钥不可读取');
    expect(text).toContain('未导出服务账号');
    expect(text).not.toMatch(/bound-id|profile-id|API Key：/);
    expect(parseApiBatch(text)).toEqual([]);
  });

  it('exports readable entries with Chinese labels and separate blocks usable by smart paste', async () => {
    const keys = ['sk-demo-one', 'sk-demo-two'];
    const { text, missing } = await apiExportText(keys.map(apiKey => ({ ...profile, apiKey })));
    expect(missing).toBe(0);
    expect(text).toContain('名称：测试站点');
    expect(text).toContain('\r\n\r\n');
    const items = parseApiBatch(text);
    expect(items.map(i => i.apiKey)).toEqual(keys);
    expect(items[1]).toMatchObject({ url: profile.url, name: profile.name, group: profile.group, model: profile.model });
  });

  it('keeps official connections without URLs separate from relay keys', async () => {
    const { text } = await apiExportText([
      { ...profile, name: '官方', url: '', source: 'openai', apiKey: 'sk-official' },
      { ...profile, apiKey: 'sk-relay' },
    ]);
    const items = parseApiBatch(text);
    expect(items[0]).toMatchObject({ name: '官方', url: '', source: 'openai', apiKey: 'sk-official' });
    expect(items[1]).toMatchObject({ name: profile.name, url: profile.url, source: 'custom', apiKey: 'sk-relay' });
  });

  it('does not reveal a masked value or a key returned after the account changed', async () => {
    expect(await readDisplayKey({ ...profile, apiKey: '******abcd' })).toBe('');
    const pending = readDisplayKey({ ...profile, apiKey: 'sk-before' });
    host.extensionSettings = {};
    expect(await pending).toBe('');
  });
});
