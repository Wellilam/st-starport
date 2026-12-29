import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiBatchRows, apiPasteId, parseApiBatch, parseApiPaste } from './apiImport';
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
  it.each([
    '?key=marker', '?route=a&API_Key=marker', '?%61ccess%5Ftoken=marker', '?unknown=marker',
    '#marker', '#/login?Token=marker', '%3FKEY%3dmarker', '%2523TOKEN%253Dmarker',
    '/%73k-marker', '/;token=marker', '/bad%zz', '/%0d%0amarker', '\\marker',
    '/a8f9e2c4b6d103948576a1b2c3d4e5f6/v1', '/%37f3a9c12-4b8e-4d21-9e0a-123456789abc',
  ])('blocks ambiguous or credential-bearing addresses before reading any selected key (%s)', async suffix => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const url = profile.url + suffix;
    const unsafe = { ...profile, url };
    const result = apiExportText([profile, unsafe]);
    await expect(result).rejects.toThrow(/地址/);
    await expect(result).rejects.not.toThrow(/marker|relay\.example/);
    expect(fetch).not.toHaveBeenCalled();
    expect(unsafe.url).toBe(url);
  });

  it.each(['https://user:marker@relay.example', 'HTTPS://marker@relay.example/v1',
    'https://user%3Amarker%40relay.example', 'not a URL', '//relay.example/marker'])(
    'rejects invalid or authenticated NAI endpoints without a key lookup (%s)', async url => {
      const fetch = vi.fn();
      vi.stubGlobal('fetch', fetch);
      await expect(apiExportText([{ ...profile, source: 'novelai', url }])).rejects.toThrow(/地址/);
      expect(fetch).not.toHaveBeenCalled();
    });

  it('preserves ordinary URLs exactly and exports the inaccessible marker when exposure is off', async () => {
    const fetch = vi.fn(async () => Response.json({ allowKeysExposure: false }));
    vi.stubGlobal('fetch', fetch);
    const url = 'HTTPS://[::1]:8080/%E7%BB%84%20A/a,b;v1/';
    const { text } = await apiExportText([{ ...profile, url }]);
    expect(text).toContain('接口地址：' + url + '\r\n');
    expect(text).toContain('密钥不可读取');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('/api/secrets/settings', expect.anything());
  });

  it('uses only the checked address while waiting for the host', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ allowKeysExposure: false })));
    const entry = { ...profile };
    const pending = apiExportText([entry]);
    entry.url += '?token=marker';
    const { text } = await pending;
    expect(text).toContain('接口地址：' + profile.url + '\r\n');
    expect(text).not.toContain('marker');
  });

  it('round-trips complete TXT fields without applying prose or URL heuristics', async () => {
    const keys = ['test-key-123456789.', 'mock.,;）]>+==', 'Bearer fake/with spaces.', 'https://key.invalid/test.', ' last. '];
    const data = keys.map(apiKey => ({ ...profile, apiKey, name: 'sk-name-1234567890', group: '测试，二组',
      url: 'https://demo.invalid/a,b;v1', model: 'sk-model.1 试用版' }));
    const { text } = await apiExportText(data);
    const copied = '\uFEFF' + text.replaceAll('\r\n', '\n');
    expect(parseApiBatch(copied + '\n' + text)).toEqual(data.map(({ name, group, source, url, model, apiKey }) =>
      ({ name, group, source, url, model, apiKey })));
    expect(parseApiPaste(copied).apiKey).toBe(keys[0]);
    expect(parseApiPaste('请使用 API Key：test-key-123456789.').apiKey).toBe('test-key-123456789');
  });

  it('keeps surrounding prose and skips masked or inaccessible records without borrowing a neighbouring model', async () => {
    const { text } = await apiExportText([{ ...profile, name: 'sk-not-a-key', secretId: '', model: 'secret-model' },
      { ...profile, apiKey: 'synthetic.' }]);
    const masked = text.replace('synthetic.', '***abcd');
    const parsed = parseApiBatch('https://first.invalid sk-one gpt-4o\n' + masked + text + '\nhttps://last.invalid sk-two');
    expect(parsed.map(item => [item.apiKey, item.model])).toEqual([['sk-one', 'gpt-4o'], ['synthetic.', profile.model], ['sk-two', undefined]]);
    expect(parseApiPaste(masked)).toEqual({});
  });

  it('never reads the active credential or reveals stored proxy passwords when exposure is off', async () => {
    const fetch = vi.fn(async () => Response.json({ allowKeysExposure: false }));
    vi.stubGlobal('fetch', fetch);
    const stored = { ...profile, nativeProfileId: 'saved', source: 'openai', apiKey: 'synthetic-proxy' };
    expect(await readDisplayKey(stored)).toBe('');
    expect(await readDisplayKey({ ...profile, secretId: '' })).toBe('');
    const { text, missing } = await apiExportText([stored]);
    expect(missing).toBe(1);
    expect(text).not.toContain(stored.apiKey);
    expect(fetch.mock.calls).toHaveLength(2);
    expect(fetch).toHaveBeenCalledWith('/api/secrets/settings', expect.anything());
  });

  it('does not issue a lookup when accounts change during permission checks', async () => {
    const fetch = vi.fn(async () => Response.json({ allowKeysExposure: true }));
    vi.stubGlobal('fetch', fetch);
    const pending = readDisplayKey(profile);
    host.extensionSettings = {};
    expect(await pending).toBe('');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('rejects an export when accounts change during a lookup', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: true }))
      .mockImplementationOnce(() => { host.extensionSettings = {}; return Response.json({ value: 'late' }); });
    vi.stubGlobal('fetch', fetch);
    await expect(apiExportText([profile, profile])).rejects.toThrow('账号已切换');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('cancels the entire file if key access is revoked during a batch', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: true }))
      .mockResolvedValueOnce(Response.json({ value: 'synthetic-first' }))
      .mockResolvedValueOnce(Response.json({ allowKeysExposure: false }))
      .mockResolvedValueOnce(Response.json({ allowKeysExposure: false }));
    vi.stubGlobal('fetch', fetch);
    await expect(apiExportText([profile, { ...profile, secretId: 'second' }])).rejects.toThrow(/权限/);
    expect(fetch.mock.calls.map(([url]) => url.split('/').pop())).toEqual(['settings', 'find', 'settings', 'settings']);
  });

  it('discards inline passwords when accounts change during the final check', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: true }))
      .mockImplementationOnce(() => { host.extensionSettings = {}; return Response.json({ allowKeysExposure: true }); });
    vi.stubGlobal('fetch', fetch);
    await expect(apiExportText([{ ...profile, nativeProfileId: 'saved', apiKey: 'synthetic-proxy' }])).rejects.toThrow('账号已切换');
  });

  it('uses only the bound NAI slot and retains the dedicated source', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ allowKeysExposure: true }))
      .mockResolvedValueOnce(Response.json({ value: 'synthetic-nai.' }))
      .mockResolvedValueOnce(Response.json({ allowKeysExposure: true }));
    vi.stubGlobal('fetch', fetch);
    const { text } = await apiExportText([{ ...profile, source: 'novelai', model: '', secretId: 'nai-slot' }]);
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ key: 'api_key_novel', id: 'nai-slot' });
    expect(parseApiBatch(text)).toMatchObject([{ source: 'novelai', apiKey: 'synthetic-nai.' }]);
  });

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
    expect(await readDisplayKey({ ...profile, apiKey: '{"type":"service_account"}' })).toBe('');
    expect(await readDisplayKey({ ...profile, apiKey: '******abcd' })).toBe('');
    const pending = readDisplayKey({ ...profile, apiKey: 'sk-before' });
    host.extensionSettings = {};
    expect(await pending).toBe('');
  });
});

describe('批量重试', () => {
  const input = 'sk-alpha\nsk-beta\nsk-skip';
  const empty = () => ({ saved: new Set<string>(), unchecked: new Set<string>() });
  it('distinguishes accounts, deployments and versions sharing the same key across retries', async () => {
    const common = { ...profile, apiKey: 'synthetic.' };
    const workers = { ...common, source: 'workers_ai', url: '', workersAccountId: 'account-a' };
    const azure = { ...common, source: 'azure_openai', azureDeployment: 'blue', azureApiVersion: '2025-01-01-preview' };
    const entries = [workers, { ...workers, workersAccountId: 'account-b' }, azure,
      { ...azure, azureDeployment: 'green' }, { ...azure, azureApiVersion: '2025-02-01' }];
    const { text } = await apiExportText([...entries, workers, azure]);
    const items = parseApiBatch('\uFEFF' + text);
    expect(items).toHaveLength(5);
    const progress = empty();
    const rows = apiBatchRows(items, profile, 'cc', progress);
    expect(rows).toHaveLength(5);
    progress.saved.add(rows[0].id);
    progress.saved.add(rows[2].id);
    progress.unchecked.add(apiPasteId(items[3]));
    const retry = apiBatchRows(parseApiBatch(text).reverse(), profile, 'cc', progress);
    expect(retry.map(row => [row.draft.workersAccountId, row.draft.azureDeployment, row.draft.azureApiVersion, row.checked]))
      .toEqual([[undefined, 'blue', '2025-02-01', true], [undefined, 'green', azure.azureApiVersion, false],
        ['account-b', undefined, undefined, true]]);
  });

  it('keeps older TXT readable and uses only matching provider defaults for missing fields', () => {
    const legacy = '名称：旧版\n来源：Cloudflare Workers AI\n模型：@cf/test\nAPI Key：stub.\n\n'
      + '名称：部署\n来源：Azure OpenAI\n接口地址：https://test.invalid\n模型：demo\nAPI Key：stub.';
    const items = parseApiBatch(legacy);
    expect(parseApiPaste(legacy)).toMatchObject({ source: 'workers_ai', apiKey: 'stub.' });
    expect(items[1]).toMatchObject({ source: 'azure_openai', model: 'demo', apiKey: 'stub.' });
    const defaults = { ...profile, source: 'workers_ai', workersAccountId: 'manual' };
    const [worker, azure] = apiBatchRows(items, defaults, 'cc', empty());
    expect(worker.draft.workersAccountId).toBe('manual');
    expect(azure.draft.workersAccountId).toBeUndefined();
    expect(azure.draft.azureDeployment).toBeUndefined();
    const keys = parseApiBatch('sk-first\nsk-second');
    const azureDefaults = { ...profile, source: 'azure_openai', azureDeployment: 'private', azureApiVersion: 'custom' };
    for (const { draft } of apiBatchRows(keys, azureDefaults, 'cc', empty())) {
      expect(draft).toMatchObject({ azureDeployment: 'private', azureApiVersion: 'custom' });
    }
  });

  it('remembers successes and unchecked rows across re-parses, corrections and reordering only within this edit', () => {
    const progress = empty();
    const items = parseApiBatch(input);
    const [a] = apiBatchRows(items, profile, 'cc', progress);
    progress.unchecked.add(apiPasteId(items[2]));
    progress.saved.add(a.id);
    const retry = (raw: string) => apiBatchRows(parseApiBatch(raw), profile, 'cc', progress)
      .filter(row => row.checked).map(row => row.draft.apiKey);
    expect(retry(input)).toEqual(['sk-beta']);
    expect(retry('sk-skip\nsk-alpha\nsk-corrected')).toEqual(['sk-corrected']);
    expect(retry('sk-alpha')).toEqual([]);
    expect(apiBatchRows(items, profile, 'cc', empty()).filter(row => row.checked)).toHaveLength(3);
  });

  it('deduplicates effective bindings and treats changed addresses, models, sources and keys independently', () => {
    const progress = empty();
    const items = parseApiBatch('名称：第一条\nsk-alpha\n名称：第二条\nhttps://relay.example/v1 sk-alpha gemini-2.5-pro');
    expect(items).toHaveLength(2);
    const rows = apiBatchRows(items, profile, 'cc', progress);
    expect(rows).toHaveLength(1);
    progress.saved.add(rows[0].id);
    for (const change of [{ model: 'other' }, { source: 'openai' }, { url: 'https://other.invalid' }]) {
      expect(apiBatchRows(items, { ...profile, ...change }, 'cc', progress)).toHaveLength(1);
    }
    expect(apiBatchRows(items, profile, 'cc', progress)).toEqual([]);
  });
});
