import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { looksLikeServiceAccount, validateVertexAccount } from './vertex';

const dependency = vi.hoisted(() => ({
  context: {} as Record<string, any>,
  busy: false,
  legacy: [] as unknown[],
}));

vi.mock('../../st/st', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../st/st')>()),
  ctx: () => dependency.context,
  settings: () => {
    const es = (dependency.context.extensionSettings ??= {});
    const s = (es.starmap_tools ??= {});
    s.illust ??= {};
    s.profiles ??= {};
    s.cardLockPrefs ??= {};
    return s;
  },
  currentCharacter: () => undefined,
  loaded: {},
  chatBusy: () => dependency.busy,
  stModule: async () => null,
  toast: vi.fn(),
  saveSettings: vi.fn(),
  flushSettingsNow: vi.fn(async () => undefined),
}));
vi.mock('../model', () => ({
  withoutModelGuard: (run: () => Promise<unknown>) => run(),
}));
vi.mock('./idb', () => ({
  idbGet: async () => dependency.legacy,
  idbDel: async () => undefined,
}));

const current = {
  id: 'main', name: 'Current', mode: 'cc', api: 'custom',
  'api-url': 'https://current.example/v1', model: 'main-model', 'secret-id': 'active-key',
};
const embedding = {
  id: 'embed', name: 'Jina', mode: 'embed', source: 'jina', model: 'jina-embeddings-v3',
  'jina-dimensions': 768, 'jina-late-chunking': 'true', 'secret-id': 'jina-secret',
};

function mockSecretApi() {
  const calls: string[] = [];
  let active = 'active-key';
  const ids = ['active-key'];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    calls.push(url);
    const body = JSON.parse(String(init.body));
    if (url.endsWith('/read')) return Response.json({ api_key_custom: ids.map((id) => ({ id, active: id === active })) });
    if (url.endsWith('/write')) {
      active = 'new-key';
      ids.push(active);
      return Response.json({ id: active });
    }
    if (url.endsWith('/rotate')) {
      active = body.id;
      return Response.json({});
    }
    throw new Error(`Unexpected host request ${url}`);
  }));
  return { calls, active: () => active };
}

beforeEach(() => {
  vi.resetModules();
  dependency.busy = false;
  dependency.legacy = [];
  dependency.context = {
    mainApi: 'openai',
    onlineStatus: 'connected',
    chatCompletionSettings: { chat_completion_source: 'custom', custom_url: current['api-url'], custom_model: current.model },
    extensionSettings: { connectionManager: { profiles: [{ ...current }, { ...embedding }], selectedProfile: 'main' } },
    connectionProfiles: {
      list: () => dependency.context.extensionSettings.connectionManager.profiles.filter((p: any) => p.mode === 'cc'),
      embedding: { list: () => dependency.context.extensionSettings.connectionManager.profiles.filter((p: any) => p.mode === 'embed') },
    },
    saveSettings: vi.fn(async () => ({ ok: true })),
    saveSettingsDebounced: vi.fn(),
    eventSource: { on: vi.fn(), emit: vi.fn() },
    eventTypes: { CONNECTION_PROFILE_CREATED: 'created', CONNECTION_PROFILE_UPDATED: 'updated' },
  };
  vi.stubGlobal('document', { querySelector: vi.fn(() => null) });
  vi.stubGlobal('navigator', {});
});

afterEach(() => vi.unstubAllGlobals());

describe('V5 connection profiles', () => {
  const draft = { name:'新连接', group:'', source:'custom', model:'test', url:'https://demo.invalid/v1', apiKey:'' };

  it.each([
    { mode: 'cc', source: 'workers_ai', url: '', fields: { workersAccountId: 'account-a' } },
    { mode: 'embed', source: 'workers_ai', url: '', fields: { workersAccountId: 'account-b' } },
    { mode: 'cc', source: 'azure_openai', url: draft.url, fields: { azureDeployment: 'private-deploy', azureApiVersion: '2025-01-01-preview' } },
  ] as const)('retains $source settings through single and batch TXT import in $mode', async ({ mode, source, url, fields }) => {
    const { apiExportText, currentKeyBinding } = await import('./apiKeyText');
    const { apiBatchRows, parseApiBatch, parseApiPaste } = await import('./apiImport');
    const { saveApiVaultEntry } = await import('./apiVault');
    mockSecretApi();
    const { text } = await apiExportText([{ ...draft, id: 'original', updatedAt: 1, mode, source, url, ...fields, apiKey: 'synthetic.' }]);
    const single = parseApiPaste(text, mode);
    expect(single).toMatchObject({ source, url, ...fields, apiKey: 'synthetic.' });
    const [row] = apiBatchRows(parseApiBatch(text, mode), draft, mode, { saved: new Set(), unchecked: new Set() });
    for (const input of [{ ...draft, ...single, mode }, row.draft]) {
      const saved = await saveApiVaultEntry(input);
      expect(saved).toMatchObject({ source, mode, url, ...fields });
      expect(currentKeyBinding(saved)).toBe(true);
      for (const field of Object.keys(fields)) expect(currentKeyBinding({ ...saved, [field]: 'changed' })).toBe(false);
    }
    expect(dependency.context.extensionSettings.connectionManager.selectedProfile).toBe('main');
  });

  it('invalidates a display or export snapshot after the host changes the endpoint or key', async () => {
    const { ensureApiVaultLoaded, apiVaultEntries } = await import('./apiVault');
    const { currentKeyBinding } = await import('./apiKeyText');
    await ensureApiVaultLoaded();
    const entry = apiVaultEntries.value[0];
    expect(currentKeyBinding(entry)).toBe(true);
    for (const changed of [{ source: 'openai' }, { url: draft.url }, { secretId: 'other' }, { apiKey: 'inline' }]) {
      expect(currentKeyBinding({ ...entry, ...changed })).toBe(false);
    }
  });

  it('rejects queued saves from the previous account before writing any credential', async () => {
    const { saveApiVaultEntry } = await import('./apiVault');
    const { calls } = mockSecretApi();
    const pending = saveApiVaultEntry({ ...draft, apiKey: 'synthetic' });
    dependency.context.extensionSettings = { connectionManager: { profiles: [] } };
    await expect(pending).rejects.toThrow('账号已切换');
    expect(calls).toEqual([]);
    expect(dependency.context.saveSettings).not.toHaveBeenCalled();
  });

  it('does not write to a new account after reading the previous slot list', async () => {
    const { saveApiVaultEntry } = await import('./apiVault');
    const fetch = vi.fn(async () => {
      dependency.context.extensionSettings = { connectionManager: { profiles: [] } };
      return Response.json({});
    });
    vi.stubGlobal('fetch', fetch);
    await expect(saveApiVaultEntry({ ...draft, apiKey: 'synthetic' })).rejects.toThrow('账号已切换');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(dependency.context.saveSettings).not.toHaveBeenCalled();
  });

  it('waits for Luker persistence and verifies the host view before reporting a new connection', async () => {
    const host = dependency.context;
    vi.stubGlobal('Luker', { getContext:()=>host });
    let complete!: () => void;
    host.saveSettings.mockImplementation(() => new Promise(resolve=>{complete=()=>resolve({ok:true})}));
    const { saveApiVaultEntry } = await import('./apiVault');
    const pending = saveApiVaultEntry(draft);
    await vi.waitFor(()=>expect(host.saveSettings).toHaveBeenCalledOnce());
    expect(host.eventSource.emit).not.toHaveBeenCalled();
    complete();
    const result = await pending;
    expect(host.connectionProfiles.list()).toContainEqual(expect.objectContaining({
      id:result.nativeProfileId, name:draft.name, mode:'cc', api:'custom', model:draft.model,
    }));
    expect(host.eventSource.emit).toHaveBeenCalledWith('created',expect.objectContaining({id:result.nativeProfileId}));
  });

  it('does not hold the save lock for slow profile listeners, but preserves notification order', async () => {
    const host = dependency.context;
    let finish!: () => void;
    host.eventSource.emit.mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
    const { saveApiVaultEntry } = await import('./apiVault');
    const first = await saveApiVaultEntry(draft);
    await saveApiVaultEntry({...first, name:'新名称'});
    expect(host.saveSettings).toHaveBeenCalledTimes(2);
    expect(host.eventSource.emit).toHaveBeenCalledOnce();
    expect(host.eventSource.emit.mock.calls[0][1].name).toBe(draft.name);
    finish();
    await vi.waitFor(() => expect(host.eventSource.emit.mock.calls.map((c: string[]) => c[0])).toEqual(['created','updated']));
  });

  it('refuses a disconnected manager or unsupported provider before any key write', async () => {
    const host = dependency.context;
    const manager = host.extensionSettings.connectionManager;
    const secret = mockSecretApi();
    const { saveApiVaultEntry } = await import('./apiVault');
    const save = () => saveApiVaultEntry({...draft,apiKey:'synthetic-secret'});
    delete host.extensionSettings.connectionManager;
    await expect(save()).rejects.toThrow('原生连接库');
    expect(host.extensionSettings.connectionManager).toBeUndefined();
    host.extensionSettings.connectionManager = manager;
    vi.mocked(document.querySelector).mockImplementation((s:string)=>s==='#chat_completion_source' ? {options:[{value:'claude'}]} as any : null);
    await expect(save()).rejects.toThrow('服务来源');
    expect(secret.calls).toEqual([]);
    expect(host.saveSettings).not.toHaveBeenCalled();
  });

  it('never falls back to a local list when the native registry cannot see the record', async () => {
    const host = dependency.context;
    host.connectionProfiles.list = () => [{...current}];
    const { saveApiVaultEntry, apiVaultEntries } = await import('./apiVault');
    await expect(saveApiVaultEntry(draft)).rejects.toThrow('原生连接库');
    expect(host.saveSettings).not.toHaveBeenCalled();
    expect(apiVaultEntries.value.map(e=>e.id)).toEqual(['main']);
    expect(host.extensionSettings.connectionManager.profiles).toEqual([current,embedding]);
  });

  it.each(['failed','deferred','rejected'])('rolls back newly added and edited profiles if the host save is %s',async status=>{
    const host = dependency.context;
    host.saveSettings.mockImplementation(async()=>{
      if (status==='rejected') throw new Error('private host details');
      return {ok:false,status};
    });
    const { saveApiVaultEntry, apiVaultEntries, ensureApiVaultLoaded } = await import('./apiVault');
    await ensureApiVaultLoaded();
    const original = host.extensionSettings.connectionManager.profiles[0];
    await expect(saveApiVaultEntry(draft)).rejects.toThrow('未确认保存');
    await expect(saveApiVaultEntry({...apiVaultEntries.value[0],name:'重命名'})).rejects.toThrow('未确认保存');
    expect(host.extensionSettings.connectionManager.profiles[0]).toBe(original);
    expect(host.extensionSettings.connectionManager.profiles).toEqual([current,embedding]);
    expect(host.eventSource.emit).not.toHaveBeenCalled();
    expect(apiVaultEntries.value[0].name).toBe(current.name);
    expect(host.extensionSettings.starmap_api_connections_v5.profiles).toEqual({});
  });

  it('rejects an acknowledged settings snapshot that omitted the new native connection',async()=>{
    const host = dependency.context;
    host.saveSettings.mockResolvedValue({ok:true,payload:{extension_settings:{connectionManager:{profiles:[current]}}}});
    const {saveApiVaultEntry} = await import('./apiVault');
    await expect(saveApiVaultEntry(draft)).rejects.toThrow('原生连接库');
    expect(host.extensionSettings.connectionManager.profiles).toEqual([current,embedding]);
    expect(host.eventSource.emit).not.toHaveBeenCalled();
  });

  it('does not activate an alternate secret if a requested save-and-apply fails', async()=>{
    const host = mockSecretApi();
    dependency.context.saveSettings.mockResolvedValue({ok:false,status:'failed'});
    const {saveApiVaultEntry} = await import('./apiVault');
    await expect(saveApiVaultEntry({...draft,apiKey:'test-only'},{activate:true})).rejects.toThrow('未确认保存');
    expect(host.active()).toBe('active-key');
    expect(dependency.context.extensionSettings.connectionManager.selectedProfile).toBe('main');
  });

  it('keeps a committed profile if a native event listener rejects after onSaved',async()=>{
    const host = dependency.context;
    host.saveSettings.mockImplementation(async(_i:number,{onSaved}:any)=>{onSaved();throw new Error('listener failed');});
    const {saveApiVaultEntry} = await import('./apiVault');
    const result = await saveApiVaultEntry(draft);
    expect(host.connectionProfiles.list().map((p:any)=>p.id)).toContain(result.nativeProfileId);
  });

  it('does not forward a previous site credential to another site or create a deleted profile under a new id', async()=>{
    const {saveApiVaultEntry, ensureApiVaultLoaded, apiVaultEntries} = await import('./apiVault');
    await ensureApiVaultLoaded();
    const moved=await saveApiVaultEntry({...apiVaultEntries.value[0],url:draft.url});
    expect(moved.nativeProfileId).toBe('main');
    expect(moved.secretId).toBeFalsy();
    dependency.context.extensionSettings.connectionManager.profiles.shift();
    await expect(saveApiVaultEntry(moved)).rejects.toThrow('移除');
    expect(dependency.context.extensionSettings.connectionManager.profiles).toEqual([embedding]);
  });

  it('writes a server secret, restores the prior active secret and keeps the live connection selected', async () => {
    const host = mockSecretApi();
    const { saveApiVaultEntry } = await import('./apiVault');
    const entry = await saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'new-model',
      url: 'https://another.example/v1', apiKey: 'example-credential',
    });
    expect(host.calls).toEqual(['/api/secrets/read', '/api/secrets/write', '/api/secrets/rotate']);
    expect(host.active()).toBe('active-key');
    expect(entry.secretId).toBe('new-key');
    expect(dependency.context.extensionSettings.connectionManager.selectedProfile).toBe('main');
    expect(dependency.context.chatCompletionSettings.custom_url).toBe(current['api-url']);
    expect(JSON.stringify(dependency.context.extensionSettings)).not.toContain('example-credential');
  });

  it('skips a same-source key write during a chat generation', async () => {
    dependency.busy = true;
    const host = mockSecretApi();
    const { saveApiVaultEntry } = await import('./apiVault');
    await expect(saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'x',
      url: 'https://another.example/v1', apiKey: 'example-credential',
    })).rejects.toThrow('正在使用密钥');
    expect(host.calls).toEqual(['/api/secrets/read']);
  });

  it('activates the bound secret and stages the destination before the host switches', async () => {
    const host = mockSecretApi();
    const { saveApiVaultEntry, switchNativeProfile } = await import('./apiVault');
    const url = 'https://another.example/v1';
    const entry = await saveApiVaultEntry({
      name: 'Alternate', group: '', source: 'custom', model: 'x', url, apiKey: 'example-credential',
    });
    const nativeSwitch = vi.fn(() => {
      expect(host.active()).toBe(entry.secretId);
      expect(dependency.context.chatCompletionSettings.custom_url).toBe(url);
      dependency.context.extensionSettings.connectionManager.selectedProfile = entry.nativeProfileId;
      return entry.name;
    });
    dependency.context.SlashCommandParser = { commands: { profile: { callback: nativeSwitch } } };
    await expect(switchNativeProfile(entry.nativeProfileId!)).resolves.toBe(true);
    expect(nativeSwitch).toHaveBeenCalledOnce();
    expect(host.calls.filter(url => url.endsWith('/read'))).toHaveLength(2);
  });

  it('preserves unedited Luker provider fields and keeps auxiliary profiles out of chat', async () => {
    const { apiVaultEntries, auxiliaryApiEntries, ensureApiVaultLoaded, saveApiVaultEntry } = await import('./apiVault');
    await ensureApiVaultLoaded();
    await saveApiVaultEntry({ ...auxiliaryApiEntries.value[0], name: 'Jina multilingual' });
    expect(apiVaultEntries.value.map((item) => item.id)).toEqual(['main']);
    const [, saved] = dependency.context.extensionSettings.connectionManager.profiles;
    expect(saved).toEqual({ ...embedding, name: 'Jina multilingual' });
    expect(dependency.context.eventSource.emit).toHaveBeenCalledWith('updated', embedding, saved);
  });

  it('keeps the old ID of a migrated native configuration and blocks references to it', async () => {
    dependency.legacy = [{
      id: 'legacy-id', nativeProfileId: 'main', name: 'Current', source: 'custom', group: '',
      model: current.model, url: current['api-url'], apiKey: '', updatedAt: 7,
    }];
    dependency.context.extensionSettings.other = { selected: 'vault:legacy-id' };
    const { apiVaultEntries, migrateLegacyApiEntries, deleteApiVaultEntries } = await import('./apiVault');
    await expect(migrateLegacyApiEntries()).resolves.toEqual({ imported: 1, failed: [] });
    expect(apiVaultEntries.value[0].id).toBe('legacy-id');
    await expect(deleteApiVaultEntries(['legacy-id'])).rejects.toThrow('正在使用的主连接');
    dependency.context.extensionSettings.connectionManager.selectedProfile = '';
    await expect(deleteApiVaultEntries(['legacy-id'])).rejects.toThrow('仍被');
  });
});

describe('V5 connection checks', () => {
  it('lists live endpoint models separately from a test of the exact selected ID', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    const fetcher = vi.fn(async (url: string) => url.endsWith('/status')
      ? Response.json({ data: [{ id: 'from-this-site' }, { id: 'from-this-site' }] })
      : Response.json({ choices: [{ message: { content: 'OK' } }] }));
    vi.stubGlobal('fetch', fetcher);
    const { getLiveApiState, probeChatConfiguration } = await import('./apiVault');
    const live = getLiveApiState();
    const options = { useActiveCredentials: true };
    expect(await probeChatConfiguration(live, 'models', options)).toEqual(['from-this-site']);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await probeChatConfiguration({ ...live, model: 'typed-model' }, 'test', options);
    const [list, test] = fetcher.mock.calls as unknown as Array<[string, RequestInit]>;
    expect(list[0]).toMatch(/\/status$/);
    expect(JSON.parse(String(list[1].body))).toMatchObject({ custom_url: current['api-url'] });
    expect(test[0]).toMatch(/\/generate$/);
    expect(JSON.parse(String(test[1].body))).toMatchObject({ custom_url: current['api-url'], model: 'typed-model' });
    expect(dependency.context.chatCompletionSettings.custom_model).toBe(current.model);
  });

  it('reports a rejected reconnect without reapplying the saved profile or losing the live model', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    dependency.context.chatCompletionSettings.custom_model = 'live-model';
    const applyProfile = vi.fn();
    dependency.context.SlashCommandParser = { commands: { profile: { callback: applyProfile } } };
    const fetcher = vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toMatch(/\/status$/);
      expect(JSON.parse(String(init.body)).model).toBeUndefined();
      return new Response('unavailable', { status: 503 });
    });
    vi.stubGlobal('fetch', fetcher);
    const { reconnectLiveApi } = await import('./apiVault');
    await expect(reconnectLiveApi()).rejects.toThrow('HTTP 503');
    expect(applyProfile).not.toHaveBeenCalled();
    expect(dependency.context.chatCompletionSettings.custom_model).toBe('live-model');
  });

  it('preserves a 404 returned when the selected model cannot be reached', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('model not found', { status: 404 })));
    const { getLiveApiState, probeChatConfiguration } = await import('./apiVault');
    await expect(probeChatConfiguration(getLiveApiState(), 'test', { useActiveCredentials: true }))
      .rejects.toThrow('HTTP 404：model not found');
  });

  it('aborts an unresponsive reconnect at its deadline and can be retried', async () => {
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json' });
    const deadline = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(deadline.signal);
    const fetcher = vi.fn(async (_url: string, init: RequestInit) => new Promise<Response>((_resolve, reject) => {
      const signal = init.signal!;
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }));
    vi.stubGlobal('fetch', fetcher);
    try {
      const { reconnectLiveApi } = await import('./apiVault');
      const pending = reconnectLiveApi();
      const rejected = expect(pending).rejects.toThrow('站点在 10 秒内未响应');
      deadline.abort();
      await rejected;
      expect(timeout).toHaveBeenCalledWith(10000);
      fetcher.mockResolvedValueOnce(Response.json({ data: [{ id: 'live-model' }] }));
      await expect(reconnectLiveApi()).resolves.toContain('连接成功');
    } finally {
      timeout.mockRestore();
    }
  });
});

it('matches MVU and director keys without mixing sites, voices or protected database settings', async () => {
  const { scanPluginApis } = await import('./apiImport');
  const mvu = { api地址: 'https://one.example/v1', 密钥: 'alpha', customApiKey: 'alpha', 模型名称: 'one' };
  dependency.context.extensionSettings = {
    mvu_settings: { 额外模型解析配置: mvu, duplicate: {...mvu} },
    starmap_tools: {
      illust: {directorApiUrl:'https://two.example/v1', directorApiKey:'beta', directorModel:'two'},
      tts: {apiUrl:'https://voice.example/v1',apiKey:'ignored'},
    },
    vectors_enhanced: {apiUrl:'https://embed.example/v1',apiKey:'ignored',model:'Qwen3-Embedding-8B'},
    pictures: {naiApiUrl:'https://image.example',naiApiKey:'ignored'},
    AutoCardUpdater: {apiUrl:'https://protected.example/v1',apiKey:'ignored'},
  };
  expect(scanPluginApis().map(x=>x.apiKey)).toEqual(['alpha','beta']);
  expect(scanPluginApis(true).map(x => [x.plugin, x.apiKey, x.model])).toEqual([
    ['MVU','alpha','one'], ['星绘','beta','two'],
  ]);
});

describe('V5 remembered model catalogues', () => {
  it('shares a manual fetch with the editor and survives a settings reload without fetching on open', async () => {
    dependency.context.getRequestHeaders = () => ({});
    const fetcher = vi.fn(async (url: string) => {
      expect(url).toBe('/api/backends/chat-completions/status');
      return Response.json({ data: [{ id: 'model-b', details: 'not metadata' }, { id: 'model-a' }] });
    });
    vi.stubGlobal('fetch', fetcher);
    let v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual([]);
    await v.reconnectLiveApi();
    expect(dependency.context.saveSettingsDebounced).toHaveBeenCalled();
    const saved = JSON.stringify(dependency.context.extensionSettings.starmap_api_connections_v5);
    for (const text of [current['api-url'], current['secret-id'], 'not metadata']) expect(saved).not.toContain(text);
    vi.resetModules();
    dependency.context.extensionSettings = JSON.parse(JSON.stringify(dependency.context.extensionSettings));
    v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const expected = ['model-a', 'model-b'];
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(expected);
    expect(v.apiModelHistory(v.apiVaultEntries.value[0]).ids).toEqual(expected);
    expect(fetcher).toHaveBeenCalledOnce();
    fetcher.mockResolvedValueOnce(Response.json({ data: [] })).mockResolvedValueOnce(new Response('', { status: 503 }));
    await v.reconnectLiveApi();
    await expect(v.reconnectLiveApi()).rejects.toThrow('503');
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(expected);
    v.apiModelHistory(v.apiVaultEntries.value[0]).remember(['refreshed']);
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(['refreshed']);
  });

  it('separates profiles on the same site, skips unsaved changes and drops stale data after edits and deletion', async () => {
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const live = v.getLiveApiState();
    const main = v.apiVaultEntries.value[0];
    const history = v.apiModelHistory(main);
    history.remember(['main-only']);
    const alternate = await v.saveApiVaultEntry({ ...live, name: 'Alternate', group: '' });
    expect(v.apiModelHistory(alternate).ids).toEqual([]);
    v.apiModelHistory(alternate).remember(['alternate-only']);
    expect(v.apiModelHistory(live, true).ids).toEqual(['main-only']);
    const cm = dependency.context.extensionSettings.connectionManager;
    cm.selectedProfile = alternate.nativeProfileId;
    expect(v.apiModelHistory(live, true).ids).toEqual(['alternate-only']);
    for (const overrides of [{ url: 'https://other.example' }, { source: 'openai' }, { secretId: 'other' },
      { mode: 'embed' as const }, { azureDeployment: 'deployment' }, { workersAccountId: 'other' }]) {
      expect(v.apiModelHistory({ ...main, ...overrides }).ids).toEqual([]);
    }
    const temporary = v.apiModelHistory({ ...main, apiKey: 'different' });
    expect(temporary.ids).toEqual([]);
    expect(temporary.remember(['unsaved'])).toBe(false);
    expect(v.apiModelHistory(main).ids).toEqual(['main-only']);
    const renamed = await v.saveApiVaultEntry({ ...main, name: 'Renamed', model: 'changed-model' });
    expect(v.apiModelHistory(renamed).ids).toEqual(['main-only']);
    const moved = await v.saveApiVaultEntry({ ...renamed, url: 'https://other.example/v1' });
    history.remember(['old-slow-request']);
    expect(v.apiModelHistory(moved).ids).toEqual([]);
    expect(v.apiModelHistory(main).ids).toEqual([]);
    v.apiModelHistory(moved).remember(['new-site']);
    await v.deleteApiVaultEntry(main.id);
    expect(v.apiModelHistory(moved).ids).toEqual([]);
    expect(v.apiModelHistory(alternate).ids).toEqual(['alternate-only']);
  });

  it('only saves an editor draft under the final connection, and never stores a supplied secret or URL', async () => {
    mockSecretApi();
    const v = await import('./apiVault');
    const draft = {
      source: 'custom', url: 'https://mock.example/v1?client=sensitive', apiKey: 'mock-credential',
      name: 'Demo', group: '', model: 'model-a',
    };
    const ids = ['model-a', draft.apiKey, 'echo ' + draft.apiKey, 'https://mock.example/', 'Bearer secret', 'sk-not-a-real-credential'];
    v.apiModelHistory(draft).remember(ids);
    expect(v.apiModelHistory(draft).ids).toEqual([]);
    const saved = await v.saveApiVaultEntry(draft);
    v.apiModelHistory(saved).remember(ids, draft.apiKey);
    expect(v.apiModelHistory(saved).ids).toEqual(['model-a']);
    const stored = JSON.stringify(dependency.context.extensionSettings.starmap_api_connections_v5);
    expect(stored).not.toMatch(/sensitive|mock-credential|mock\.example|new-key|Bearer|sk-not/);
  });

  it('keeps the original live key separate after editing the selected profile without applying it', async () => {
    const host = mockSecretApi();
    let v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    v.apiModelHistory(v.getLiveApiState(), true).remember(['old-live']);
    const edited = await v.saveApiVaultEntry({ ...v.apiVaultEntries.value[0], apiKey: 'new-demo-credential' });
    expect(host.active()).toBe(current['secret-id']);
    expect(edited.secretId).toBe('new-key');
    v.apiModelHistory(edited).remember(['new-a', 'new-b']);
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(['old-live']);
    vi.resetModules();
    dependency.context.extensionSettings = JSON.parse(JSON.stringify(dependency.context.extensionSettings));
    v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const live = v.apiModelHistory(v.getLiveApiState(), true);
    expect(live.ids).toEqual(['old-live']);
    live.remember(['old-key-refresh']);
    expect(v.apiModelHistory(edited).ids).toEqual(['new-a', 'new-b']);
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(['old-key-refresh']);
    dependency.context.SlashCommandParser = { commands: { profile: { callback: () => edited.name } } };
    await v.switchNativeProfile(edited.nativeProfileId!);
    expect(host.active()).toBe('new-key');
    expect(v.apiModelHistory(v.getLiveApiState(), true).ids).toEqual(['new-a', 'new-b']);
    expect(live.remember(['late-old-key-refresh'])).toBe(false);
    expect(JSON.stringify(dependency.context.extensionSettings.starmap_api_connections_v5))
      .not.toMatch(/new-demo-credential|active-key|new-key/);
  });

  it('keeps live sources without a saved profile isolated by endpoint and account, even for late results', async () => {
    const v = await import('./apiVault');
    dependency.context.extensionSettings.connectionManager.selectedProfile = '';
    await v.ensureApiVaultLoaded();
    const live = v.getLiveApiState();
    const history = v.apiModelHistory(live, true);
    history.remember(['site-only']);
    expect(v.apiModelHistory(live, true).ids).toEqual(['site-only']);
    expect(v.apiModelHistory({ ...live, source: 'openai' }, true).ids).toEqual([]);
    expect(v.apiModelHistory({ ...live, url: 'https://elsewhere.example' }, true).ids).toEqual([]);
    expect(v.apiModelHistory(v.apiVaultEntries.value[0]).ids).toEqual([]);
    dependency.context.extensionSettings = { connectionManager: { profiles: [] } };
    history.remember(['too-late']);
    expect(v.apiModelHistory(live, true).ids).toEqual([]);
  });
});

describe('shared studio API references', () => {
  it('resolves old IDs against the same profile and rejects missing and incompatible destinations', async () => {
    dependency.context.extensionSettings.starmap_api_connections_v5 = { profiles:{}, legacyIds: {old:'main'} };
    const v = await import('./apiVault');
    const shared = await import('./sharedApi');
    await v.ensureApiVaultLoaded();
    const main = v.apiVaultEntries.value.find(e => e.nativeProfileId === 'main')!;
    expect(shared.sharedEntry('vault:old', 'director')).toBe(main);
    expect(shared.directorAddressChanged(main.url, main.url + '/chat/completions')).toBe(false);
    expect(shared.directorAddressChanged(main.url, 'https://changed.example/v1')).toBe(true);
    expect(shared.sharedEntry('vault:embed', 'voice')).toBeUndefined();
    expect(shared.sharedUrl({...main, url:'https://test.example/audio/speech'}, 'image')).toBe('');
    expect(shared.sharedUrl({...main, url:'https://test.example/v1?api_key=unsafe'}, 'director')).toBe('');
    expect(shared.sharedUrl({...main, url:'https://test.example/images/generations'}, 'voice')).toBe('');
    v.apiVaultEntries.value = [];
    await expect(shared.resolveSharedApi('vault:old', 'director')).rejects.toThrow(shared.missingShared);
  });

  it('limits a one-off credential to its original profile, endpoint and host without saving or rotating a secret', async () => {
    const v = await import('./apiVault');
    const shared = await import('./sharedApi');
    const fetch = vi.fn(async () => Response.json({allowKeysExposure:false}));
    vi.stubGlobal('fetch', fetch);
    await v.ensureApiVaultLoaded();
    const main = v.apiVaultEntries.value.find(e => e.nativeProfileId === 'main')!;
    shared.rememberSharedKey(main, 'session-only');
    for (const kind of ['image','voice','director'] as const) {
      expect(await shared.resolveSharedApi('vault:main', kind)).toMatchObject({apiKey:'session-only', temporary:true});
    }
    expect(fetch).not.toHaveBeenCalled();
    expect(JSON.stringify(dependency.context.extensionSettings)).not.toContain('session-only');
    for (const edit of [{url:'https://changed.example/v1'}, {secretId:'changed-secret'}]) {
      v.apiVaultEntries.value = [{...main, ...edit}];
      await expect(shared.resolveSharedApi('vault:main', 'image')).rejects.toThrow('不可读取');
    }
    v.apiVaultEntries.value = [main];
    dependency.context.extensionSettings = {...dependency.context.extensionSettings};
    await expect(shared.resolveSharedApi('vault:main', 'voice')).rejects.toThrow('不可读取');
    expect(await shared.resolveSharedApi('vault:main', 'director', true)).toMatchObject({apiKey:'', temporary:false});
    expect(fetch.mock.calls.every((call: unknown[]) => call[0] === '/api/secrets/settings')).toBe(true);
  });

  it('does not deliver a pending credential after an endpoint changes', async () => {
    const v = await import('./apiVault');
    const shared = await import('./sharedApi');
    await v.ensureApiVaultLoaded();
    const main = v.apiVaultEntries.value.find(e => e.nativeProfileId === 'main')!;
    vi.stubGlobal('fetch', vi.fn(async (url:string) => {
      if (url.endsWith('/settings')) return Response.json({allowKeysExposure:true});
      v.apiVaultEntries.value = [{...main, url:'https://changed.example/v1'}];
      return Response.json({value:'stale'});
    }));
    await expect(shared.resolveSharedApi('vault:main', 'voice')).rejects.toThrow('变更');
  });
});

describe('director preset tool transport boundaries', () => {
  const messages = [
    { role: 'system' as const, content: '分镜任务 presetId="bn_deepsea_mermaid"' },
    { role: 'user' as const, content: '正文：灯塔旁的海浪。最后一张加海螺。' },
  ];
  const guide = '【ToolCall引导】测试工具说明';
  const transport = {
    mergeSystemUser: true,
    toolCall: {
      enabled: true, nameMode: 'fixed' as const, fixedName: 'fixture_scene',
      choiceMode: 'auto' as const, contextMode: 'tool_desc' as const, desc: '测试工具',
      fields: [{ name: 'data_json', description: '分镜 JSON', required: true, wrapTag: '' }],
    },
    tailMessages: { enabled: true, messages: [{role: 'user' as const, content: '调用 %TOOL_NAME%'}] },
  };
  const checkTask = (text: string) => {
    for (const m of messages) expect(text.split(m.content)).toHaveLength(2);
  };

  it('划线缺项、旧 ID、去重隐藏、未加载和已删除连接都不投给其他渠道', async () => {
    const engine = await import('../illust/engine');
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const host = dependency.context;
    host.generateRaw = vi.fn();
    host.chat = [{mes:'合成选文'}];
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://chosen.invalid', model:'scene', key:'' });
    const draft = { messageId:0, selectedText:'合成选文' };
    expect(engine.resolveSubApiEndpoint('illust-custom')).toBeTruthy();
    for (const selectionChannelId of ['illust-custom','vault:loading','vault:embed','acu:old']) {
      engine.updateIllustConfig({selectionChannelId});
      expect(engine.getIllustConfig().selectionChannelId).toBe(selectionChannelId);
      await expect(engine.generateSelectionPlanDrafts(draft)).rejects.toThrow('重新选择连接');
    }
    engine.upsertDirectorChannel({name:'共享',url:current['api-url'],model:current.model,key:'',vaultRef:'vault:main'}, false);
    expect(engine.resolveSubApiEndpoint('vault:main')).toBeTruthy();
    expect(() => engine.selectionDirectorOptions('vault:main')).toThrow('重新选择连接');
    engine.updateIllustConfig({selectionChannelId:chosen.id});
    engine.deleteDirectorChannel(chosen.id);
    await expect(engine.generateSelectionPlanDrafts({...draft, instruction:'改词', passages:[
      {text:'一段'}, {text:'二段'},
    ]})).rejects.toThrow('重新选择连接');
    expect(fetch).not.toHaveBeenCalled();
    expect(host.generateRaw).not.toHaveBeenCalled();
  }, 15000);

  it('已选连接在兼容重试前失效时停止，不再发送选文', async () => {
    const engine = await import('../illust/engine');
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://chosen.invalid', model:'scene', key:'', stream:false });
    engine.updateIllustConfig({directorTransport:transport});
    dependency.context.getRequestHeaders = () => ({});
    const fetch = vi.fn(async () => {
      engine.deleteDirectorChannel(chosen.id);
      return new Response('Unsupported tools', {status:400});
    });
    vi.stubGlobal('fetch', fetch);
    await expect(engine.callDirectorModel('分镜', '选文', undefined, engine.selectionDirectorOptions(chosen.id)))
      .rejects.toThrow('重新选择连接');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('代理准备回落直连时若连接凭据已换，不能带旧凭据再发选文', async () => {
    const engine = await import('../illust/engine');
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://chosen.invalid', model:'scene', key:'old', stream:false });
    dependency.context.getRequestHeaders = () => ({});
    const fetch = vi.fn(async () => {
      engine.upsertDirectorChannel({...chosen, key:'changed'});
      return new Response('missing', {status:404});
    });
    vi.stubGlobal('fetch', fetch);
    await expect(engine.callDirectorModel('分镜', '选文', undefined, engine.selectionDirectorOptions(chosen.id)))
      .rejects.toThrow('重新选择连接');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('错误中仅提到推理参数，不得触发兼容重发', async () => {
    const { requestChatViaStProxy } = await import('./apiVault');
    dependency.context.getRequestHeaders = () => ({});
    const fetch = vi.fn(async () => new Response('invalid API key; request includes reasoning_effort', {status:400}));
    vi.stubGlobal('fetch', fetch);
    await expect(requestChatViaStProxy({messages,rawUrl:'https://side.invalid',apiKey:'',model:'scene',reasoningEffort:'high'}))
      .rejects.toThrow('invalid API key');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('同一预览的渠道被改绑到另一地址时必须重选', async () => {
    const engine = await import('../illust/engine');
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://first.invalid', model:'scene', key:'' });
    const selection = engine.selectionDirectorOptions(chosen.id);
    engine.upsertDirectorChannel({...chosen, url:'https://other.invalid'});
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await expect(engine.callDirectorModel('分镜', '选文', undefined, selection)).rejects.toThrow('重新选择连接');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(['st-main', 'auto-sub'])('主连接变化时停止长度与思考重试，新任务可以使用新连接 %s', async choice => {
    const engine = await import('../illust/engine');
    const host = dependency.context;
    host.extensionSettings.connectionManager.profiles = [];
    host.chatCompletionSettings.openai_model = 'gpt-4o';
    const calls: number[] = [];
    host.generateRaw = vi.fn(async ({ responseLength }) => {
      calls.push(responseLength);
      if (calls.length === 1) {
        host.chatCompletionSettings.custom_url = 'https://other.invalid';
        throw new Error('max_tokens out of range');
      }
      if (calls.length === 2) {
        host.chatCompletionSettings.custom_model = 'changed';
        return '<thinking>partial';
      }
      if (calls.length === 3) throw new Error('max_tokens out of range');
      return 'finished';
    });
    const call = (options: ReturnType<typeof engine.selectionDirectorOptions>) =>
      engine.callDirectorModel('分镜', '选文', undefined, {...options, requireCompletePlan:true});
    await expect(call(engine.selectionDirectorOptions(choice))).rejects.toThrow('重新选择连接');
    const second = engine.selectionDirectorOptions(choice);
    await expect(call(second)).resolves.toContain('<thinking>');
    await expect(call(second)).rejects.toThrow('重新选择连接');
    await expect(call(engine.selectionDirectorOptions(choice))).resolves.toBe('finished');
    expect(calls).toEqual([8192,8192,8192,4096]);
  });

  it.each([{tools:[{type:'function',function:{name:'custom'}}]}, {tool_choice:'required'}])(
    '附加请求体明确覆盖工具协议时，不改写或原样重发 %j', async customBody => {
      const engine = await import('../illust/engine');
      const chosen = engine.upsertDirectorChannel({name:'选定',url:'https://side.invalid',model:'scene',key:'',
        stream:false,customBody:JSON.stringify(customBody)});
      engine.updateIllustConfig({directorTransport:transport});
      dependency.context.getRequestHeaders = () => ({});
      const fetch = vi.fn(async (_url: string, init: RequestInit) => {
        expect(JSON.parse(JSON.parse(String(init.body)).custom_include_body)).toMatchObject(customBody);
        return new Response('Unsupported tools', {status:400});
      });
      vi.stubGlobal('fetch', fetch);
      await expect(engine.callDirectorModel('分镜', '选文', undefined, engine.selectionDirectorOptions(chosen.id)))
        .rejects.toThrow('Unsupported tools');
      expect(fetch).toHaveBeenCalledTimes(1);
    });

  it.each(['json', 'stream', 'stream-json', 'text'])('仅解包真实工具参数后报告工具返回 %s', async mode => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const onToolResult = vi.fn();
    const message = mode === 'text' ? {content:'ordinary tool_calls'} :
      {tool_calls:[{function:{arguments:JSON.stringify({data_json:'{"scenes":[]}'})}}]};
    const body = JSON.stringify({choices:[{message}]});
    dependency.context.getRequestHeaders = () => ({});
    vi.stubGlobal('fetch', vi.fn(async () => new Response(mode === 'stream' ? 'data: ' + body + '\n\n' : body)));
    const result = await requestChatViaStProxy({messages, rawUrl:'https://side.invalid', model:'test', apiKey:'',
      toolCallConfig:transport.toolCall, stream:mode.startsWith('stream'), onToolResult});
    expect(result).toContain(mode === 'text' ? 'ordinary' : 'scenes');
    expect(onToolResult).toHaveBeenCalledTimes(mode === 'text' ? 0 : 1);
  });

  it.each(['none', 'current-preset'] as const)('星撰共用传输不因普通 400 重发 %s', async presetMode => {
    const { upsertDirectorChannel } = await import('../illust/engine');
    const { dispatchWriterSubApiChat, updateXingZhuanPrefs, applyWriterTransportPreset } = await import('../xingzhuan/engine');
    const channel = upsertDirectorChannel({name:'写卡',url:'https://side.invalid',key:'',model:'scene',stream:true});
    updateXingZhuanPrefs({channelId:channel.id, presetMode});
    applyWriterTransportPreset('heavy', true);
    dependency.context.getRequestHeaders = () => ({});
    const fetch = vi.fn(async () => new Response('upstream_error: unrecognized model', {status:400}));
    vi.stubGlobal('fetch', fetch);
    await expect(dispatchWriterSubApiChat(messages, new AbortController().signal)).rejects.toThrow('unrecognized model');
    expect(fetch).toHaveBeenCalledTimes(1);
  }, 30_000);

  it('副 API 只对明确工具错误降级，第二次遇到普通错误立即停下', async () => {
    const engine = await import('../illust/engine');
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://chosen.invalid', model:'scene', key:'', stream:false });
    engine.updateIllustConfig({directorTransport:{...transport, toolCall:{...transport.toolCall, choiceMode:'required'}}});
    dependency.context.getRequestHeaders = () => ({});
    const choices: unknown[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      choices.push(JSON.parse(String(init.body)).tool_choice);
      return new Response(choices.length === 1 ? 'Unsupported tools' : 'unrecognized model', {status:400});
    }));
    await expect(engine.callDirectorModel('分镜', '选文', undefined, engine.selectionDirectorOptions(chosen.id)))
      .rejects.toThrow('unrecognized model');
    expect(choices).toEqual(['required','auto']);
    expect(engine.getDirectorTransport().toolCall.choiceMode).toBe('required');
  });

  it.each(['director','writer'])('流式已经输出过的请求不因后续错误重放 %s', async caller => {
    const engine = await import('../illust/engine');
    const chosen = engine.upsertDirectorChannel({ name:'选定', url:'https://chosen.invalid', model:'scene', key:'', stream:true });
    engine.updateIllustConfig({directorTransport:transport});
    dependency.context.getRequestHeaders = () => ({});
    const fetch = vi.fn(async () => new Response('data: {"choices":[{"delta":{"content":"partial"}}]}\n\ndata: {"error":{"message":"Unsupported tools"}}\n'));
    vi.stubGlobal('fetch', fetch);
    if (caller === 'director') {
      await expect(engine.callDirectorModel('分镜', '选文', undefined, engine.selectionDirectorOptions(chosen.id)))
        .rejects.toThrow('Unsupported tools');
    } else {
      const writer = await import('../xingzhuan/engine');
      writer.updateXingZhuanPrefs({channelId:chosen.id, presetMode:'none'});
      writer.applyWriterTransportPreset('heavy', true);
      await expect(writer.dispatchWriterSubApiChat(messages, new AbortController().signal)).rejects.toThrow('Unsupported tools');
    }
    expect(fetch).toHaveBeenCalledTimes(1);
  }, 15000);

  it.each(['tool_desc', 'preset guide'])('keeps the whole task in generateRaw without tools (%s)', async mode => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const host = dependency.context;
    host.generateRaw = vi.fn(async () => '{"scenes":[]}');
    host.chatCompletionSettings = {
      prompts: [{ identifier: 'before', content: '预设前文' }, { identifier: 'guide', content: guide }],
      prompt_order: [{ order: [{ identifier: 'before' }, { identifier: 'guide', enabled: mode === 'preset guide' }] }],
    };
    await requestChatViaStPreset({
      presetMode: 'current-preset', messages, directorTransport: mode === 'tool_desc' ? transport : undefined,
    });
    const {prompt} = host.generateRaw.mock.calls[0][0];
    const text = prompt.map((m: {content: string}) => m.content).join('\n');
    checkTask(text);
    expect(text).toContain('预设前文');
    expect(text).not.toMatch(/fixture_scene|【ToolCall引导】/);
    if (mode === 'tool_desc') expect(prompt).toEqual([{role: 'user', content: expect.any(String)}]);
  });

  it('keeps non-tool tails on the text-only fallback', async () => {
    const { requestChatViaStPreset } = await import('./apiVault');
    dependency.context.generateRaw = vi.fn(async () => '{"scenes":[]}');
    await requestChatViaStPreset({
      presetMode: 'current-preset', messages,
      directorTransport: {
        ...transport, toolCall: {...transport.toolCall, enabled: false},
        tailMessages: {enabled: true, messages: [{role: 'user', content: '保留文本尾注'}]},
      },
    });
    expect(dependency.context.generateRaw.mock.calls[0][0].prompt.at(-1).content).toContain('保留文本尾注');
  });

  it.each(['occupied', 'occupied with guide', 'free'])('preserves the task with TavernHelper tools: %s', async mode => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const events = new Map<string,(arg: unknown) => void>();
    dependency.context.eventSource = {
      on: (name: string, fn: (arg: unknown) => void) => events.set(name,fn),
      off: (name: string) => events.delete(name),
    };
    vi.stubGlobal('fetch', vi.fn());
    const occupied = mode !== 'free';
    const native = [{type: 'function', function: {name: 'native_lookup', description: '预设工具'}}];
    const choice = {type: 'function', function: {name: 'native_lookup'}};
    vi.stubGlobal('TavernHelper', {generate: async ({user_input}: {user_input: string}) => {
      const chat = [
        {role: 'system', content: '预设前文'},
        ...(mode === 'occupied with guide' ? [{role: 'system', content: guide}] : []),
        {role: 'user', content: user_input},
      ];
      events.get('chat_completion_prompt_ready')!({chat});
      const payload = {messages: chat, tools: occupied ? native : [], tool_choice: occupied ? choice : undefined};
      events.get('chat_completion_settings_ready')!(payload);
      const text = payload.messages.map(m => m.content).join('\n');
      expect(text).not.toContain('STM_DIR_REQ:');
      if (occupied) {
        expect(payload.tools).toBe(native);
        expect(payload.tool_choice).toBe(choice);
        checkTask(text);
        expect(text).not.toMatch(/fixture_scene|【ToolCall引导】/);
      } else {
        checkTask(payload.tools[0].function.description);
        expect(payload.tools[0].function.name).toBe('fixture_scene');
        expect(text).toContain('调用 fixture_scene');
      }
      return '{"scenes":[]}';
    }});
    await requestChatViaStPreset({presetMode: 'current-preset', messages, directorTransport: transport});
    expect(events.size).toBe(0);
  });

  it('still sends the task in the supplied tool for a custom channel without TavernHelper', async () => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const reply = '{"scenes":[]}';
    const post = vi.fn(async (_url: string, init: RequestInit) => {
      const request = JSON.parse(String(init.body));
      checkTask(request.tools[0].function.description);
      expect(request.messages.at(-1).content).toBe('调用 fixture_scene');
      return Response.json({choices:[{message:{tool_calls:[{function:{
        name:'fixture_scene', arguments:JSON.stringify({data_json:reply}),
      }}]}}]});
    });
    vi.stubGlobal('fetch', post);
    await expect(requestChatViaStPreset({
      presetMode: 'current-preset', messages, directorTransport: transport,
      customChannel: { rawUrl: 'https://fixture.invalid/v1', apiKey: '', model: 'mock' },
    })).resolves.toBe(reply);
    expect(post).toHaveBeenCalledOnce();
  });

  it('forwards customSecretId into payload.secret_id and isolates headers when TavernHelper runs under preset mode', async () => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const events = new Map<string, (arg: unknown) => void>();
    dependency.context.eventSource = {
      on: (name: string, fn: (arg: unknown) => void) => events.set(name, fn),
      off: (name: string) => events.delete(name),
    };
    vi.stubGlobal('fetch', vi.fn());
    let capturedPayload: Record<string, unknown> | null = null;
    vi.stubGlobal('TavernHelper', {
      generate: async ({ user_input, custom_api }: { user_input: string; custom_api?: Record<string, unknown> }) => {
        expect(custom_api?.secret_id).toBe('sec-vault-sub');
        const chat = [
          { role: 'system', content: '预设前文' },
          { role: 'user', content: user_input },
        ];
        events.get('chat_completion_prompt_ready')!({ chat });
        // 模拟 JS-Slash-Runner 忽略 secret_id 且残留主聊天 custom_include_headers 的真实行为
        const payload: Record<string, unknown> = {
          messages: chat,
          chat_completion_source: 'custom',
          custom_url: 'https://main-chat.invalid/v1',
          custom_include_headers: 'Authorization: Bearer leaked-main-key',
          tools: [],
        };
        events.get('chat_completion_settings_ready')!(payload);
        capturedPayload = payload;
        return '{"scenes":[]}';
      },
    });
    await expect(
      requestChatViaStPreset({
        presetMode: 'current-preset',
        messages,
        customChannel: {
          rawUrl: 'https://sub-director.example/v1',
          apiKey: '',
          customSecretId: 'sec-vault-sub',
          model: 'gemini-2.5-flash',
        },
      }),
    ).resolves.toBe('{"scenes":[]}');
    expect(capturedPayload).toMatchObject({
      chat_completion_source: 'custom',
      custom_url: 'https://sub-director.example/v1',
      secret_id: 'sec-vault-sub',
      custom_include_headers: '',
    });
  });

  it('预设渠道拒绝推理强度时仅补发一次，保留手动长度且不修改渠道配置', async () => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const generate = vi.fn().mockRejectedValue(new Error('HTTP 422: unsupported parameter reasoning_effort'));
    vi.stubGlobal('TavernHelper', { generate });
    const customChannel = { rawUrl:'https://side.invalid/v1', model:'side', apiKey:'', reasoningEffort:'high' };
    await expect(requestChatViaStPreset({presetMode:'current-preset', messages, customChannel,
      directorMaxTokens:24576, directorTransport:transport })).rejects.toThrow(/reasoning_effort/);
    expect(generate).toHaveBeenCalledTimes(2);
    expect(generate.mock.calls[0][0].custom_api.custom_include_body.reasoning_effort).toBe('high');
    expect(generate.mock.calls[1][0].custom_api.max_tokens).toBe(24576);
    expect(generate.mock.calls[1][0].custom_api.custom_include_body).toBeUndefined();
    expect(customChannel.reasoningEffort).toBe('high');
  });

  it('手动长度被拒绝时，即使开启工具和尾消息也只调用一次导演', async () => {
    const { callDirectorModel, updateIllustConfig } = await import('../illust/engine');
    const generate = vi.fn().mockRejectedValue(new Error('HTTP 400: max_tokens out of range'));
    vi.stubGlobal('TavernHelper', { generate });
    updateIllustConfig({directorSource:'st', directorPresetMode:'current-preset', directorMaxTokens:32768,
      directorTransport:transport});
    await expect(callDirectorModel('导演', '正文', undefined, {requireCompletePlan:true,channelChoiceId:'st-main'}))
      .rejects.toThrow(/max_tokens/);
    expect(generate).toHaveBeenCalledTimes(1);
  }, 15000);

  it('lets callDirectorModel use a Luker vault sub-API under current-preset mode when allowKeysExposure is false', async () => {
    const subProfile = {
      id: 'sub-fast',
      name: '黄金乡快渠道',
      mode: 'cc',
      api: 'custom',
      'api-url': 'https://llm.windfarbey.cc.cd/v1',
      model: 'gemini-2.5-flash',
      'secret-id': 'sub-secret-uuid',
    };
    dependency.context.extensionSettings.connectionManager.profiles.push(subProfile);
    const events = new Map<string, (arg: unknown) => void>();
    dependency.context.eventSource = {
      on: (name: string, fn: (arg: unknown) => void) => events.set(name, fn),
      off: (name: string) => events.delete(name),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.endsWith('/api/secrets/settings')) return Response.json({ allowKeysExposure: false });
        if (url.endsWith('/api/secrets/read')) {
          return Response.json({
            api_key_custom: [
              { id: 'active-key', active: true },
              { id: 'sub-secret-uuid', active: false },
            ],
          });
        }
        throw new Error(`Unexpected fetch ${url}`);
      }),
    );
    let sentPayload: Record<string, unknown> | null = null;
    vi.stubGlobal('TavernHelper', {
      generate: async ({ user_input }: { user_input: string }) => {
        const chat = [{ role: 'user', content: user_input }];
        events.get('chat_completion_prompt_ready')!({ chat });
        const payload: Record<string, unknown> = {
          messages: chat,
          chat_completion_source: 'custom',
          custom_url: 'https://llm.windfarbey.cc.cd/v1',
          custom_include_headers: 'Authorization: Bearer wrong-main-header',
          tools: [],
        };
        events.get('chat_completion_settings_ready')!(payload);
        sentPayload = payload;
        return '{"scenes":[{"captionZh":"通过"}]}';
      },
    });
    const { callDirectorModel, updateIllustConfig } = await import('../illust/engine');
    updateIllustConfig({
      directorSource: 'custom',
      directorPresetMode: 'current-preset',
      directorApiRef: 'vault:sub-fast',
      directorApiUrl: 'https://llm.windfarbey.cc.cd/v1',
      directorApiKey: '',
      directorModel: 'gemini-2.5-flash',
    });
    updateIllustConfig({ directorMaxTokens: 32768 });
    await expect(callDirectorModel('导演系统指令', '剧情正文')).resolves.toContain('通过');
    expect(sentPayload).toMatchObject({ max_tokens: 16384 });
    await expect(callDirectorModel('导演系统指令', '剧情正文', undefined, { requireCompletePlan: true })).resolves.toContain('通过');
    expect(sentPayload).toMatchObject({
      max_tokens: 32768,
      chat_completion_source: 'custom',
      custom_url: 'https://llm.windfarbey.cc.cd/v1',
      secret_id: 'sub-secret-uuid',
      custom_include_headers: '',
    });
  }, 15_000);

  it('lets dispatchWriterSubApiChat combine current-preset mode with Writer ToolCall + Tail transport while preserving <xz_field> protocol reminder', async () => {
    const subProfile = {
      id: 'writer-sub',
      name: '写卡副渠道',
      mode: 'cc',
      api: 'custom',
      'api-url': 'https://llm.windfarbey.cc.cd/v1',
      model: 'claude-sonnet-4-5',
      'secret-id': 'writer-secret-uuid',
    };
    dependency.context.extensionSettings.connectionManager.profiles.push(subProfile);
    const events = new Map<string, (arg: unknown) => void>();
    dependency.context.eventSource = {
      on: (name: string, fn: (arg: unknown) => void) => events.set(name, fn),
      off: (name: string) => events.delete(name),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.endsWith('/api/secrets/settings')) return Response.json({ allowKeysExposure: false });
        if (url.endsWith('/api/secrets/read')) {
          return Response.json({
            api_key_custom: [
              { id: 'active-key', active: true },
              { id: 'writer-secret-uuid', active: false },
            ],
          });
        }
        throw new Error(`Unexpected fetch ${url}`);
      }),
    );

    const captured: { payload: Record<string, unknown> | null } = { payload: null };
    vi.stubGlobal('TavernHelper', {
      generate: async ({ user_input }: { user_input: string }) => {
        const chat = [
          { role: 'system', content: '【用户预设前置背景】' },
          { role: 'user', content: user_input },
          { role: 'system', content: '【用户预设尾置框架】' },
        ];
        events.get('chat_completion_prompt_ready')!({ chat });
        const payload: Record<string, unknown> = {
          messages: chat,
          chat_completion_source: 'custom',
          custom_url: 'https://llm.windfarbey.cc.cd/v1',
          tools: [],
        };
        events.get('chat_completion_settings_ready')!(payload);
        captured.payload = payload;
        return {
          choices: [
            {
              finish_reason: 'tool_calls',
              message: {
                role: 'assistant',
                tool_calls: [
                  {
                    type: 'function',
                    function: {
                      name: 'agw_writer_1234',
                      arguments: JSON.stringify({
                        task_record: 'card_studio_authoring',
                        thought_and_payload:
                          '<thinking>构思暗黑怪谈设定</thinking>\n<context>我们先立住主角的夜班档案：\n<xz_field name="description">陆渊，旧港区夜巡司守夜人。</xz_field></context>',
                      }),
                    },
                  },
                ],
              },
            },
          ],
        };
      },
    });

    const { applyWriterTransportPreset, dispatchWriterSubApiChat, updateXingZhuanPrefs } = await import(
      '../xingzhuan/engine'
    );
    updateXingZhuanPrefs({
      channelId: 'vault:writer-sub',
      presetMode: 'current-preset',
    });
    applyWriterTransportPreset('heavy', true);

    const ctrl = new AbortController();
    const out = await dispatchWriterSubApiChat(
      [
        { role: 'system', content: '你是写卡搭档星仔。' },
        { role: 'user', content: '帮我搭一张怪谈悬疑向角色卡' },
      ],
      ctrl.signal,
      0.7,
    );

    expect(out).toContain('我们先立住主角的夜班档案：');
    expect(out).toContain('<xz_field name="description">陆渊，旧港区夜巡司守夜人。</xz_field>');
    expect(captured.payload).toBeTruthy();
    expect(captured.payload?.secret_id).toBe('writer-secret-uuid');
    expect(Array.isArray(captured.payload?.tools) && (captured.payload!.tools as unknown[]).length).toBe(1);
    const wireText = JSON.stringify(captured.payload?.messages ?? []);
    expect(wireText).toContain('【用户预设前置背景】');
    expect(wireText).toContain('OFFLINE CARD AUTHORING WORKBENCH REMINDER');
    expect(wireText).not.toContain('Follow the illustration director protocol');

    // 验证一键读取智绘姬 (st-chatu8) ToolCall/Tail + 柏宝绘前置破限词并在发送时置顶生效
    (dependency.context.extensionSettings as Record<string, unknown>)['st-chatu8'] = {
      tool_call_config: {
        enabled: false,
        nameMode: 'fixed',
        fixedName: 'zhj_writer_bridge',
        choiceMode: 'auto',
        desc: '智绘姬直读工具 %TOOL_NAME%',
        fields: [
          { name: 'thought_and_context', description: '主输出槽', required: true, wrapTag: '' },
          { name: 'user_requirements', description: '辅助槽', required: true, wrapTag: '' },
        ],
      },
      tail_messages_config: {
        enabled: false,
        messages: [{ role: 'user', content: '【智绘姬直读末尾引导 %TOOL_NAME%】' }],
      },
      llm_profiles: {
        默认渠道: {
          channel_type: 'openai',
          api_url: 'https://api.writer-test.example/v1',
          api_key: '',
          model: 'claude-3-7-sonnet',
          merge_system_user: true,
        },
      },
    };
    (dependency.context.extensionSettings as Record<string, unknown>).baibai_image = {
      autoTag: {
        prompts: {
          jailbreak: '【玩家自定义前置破限字段】',
        },
      },
    };

    const { syncWriterJailbreakFromBaiBai, syncWriterTransportFromChatu8 } = await import(
      '../xingzhuan/engine'
    );
    const c8Sync = syncWriterTransportFromChatu8();
    expect(c8Sync).toEqual({
      found: true,
      syncedTool: true,
      syncedTail: true,
      syncedMerge: true,
    });
    const bbiSync = syncWriterJailbreakFromBaiBai();
    expect(bbiSync).toEqual({ found: true, synced: true });

    await dispatchWriterSubApiChat(
      [
        { role: 'system', content: '你是写卡搭档星仔。' },
        { role: 'user', content: '测试直读智绘姬与自定义前置破限' },
      ],
      ctrl.signal,
      0.7,
    );

    const directWire = JSON.stringify(captured.payload ?? {});
    expect(directWire).toContain('zhj_writer_bridge');
    expect(directWire).toContain('【智绘姬直读末尾引导 zhj_writer_bridge】');
    expect(directWire).toContain('【玩家自定义前置破限字段】');
  }, 15_000);
});

describe('Astra secondary connections', () => {
  beforeEach(() => {
    vi.stubGlobal('__ASTRA_HOST__', { isAstraHost: true, hasCapability: (key: string) => key.startsWith('secret-relay-') });
    dependency.context.getRequestHeaders = () => ({ 'Content-Type': 'application/json', 'X-CSRF-Token': 'local-only' });
  });

  it('uses the selected provider and slot for models and test chat without reading a key', async () => {
    const { probeChatConfiguration } = await import('./apiVault');
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      calls.push(url);
      const body = JSON.parse(String(init.body));
      expect(body).toMatchObject({ provider:'deepseek', secretId:'side', apiUrl:'https://api.deepseek.com/v1' });
      expect(body.apiKey).toBeUndefined();
      expect(init.body).not.toContain('local-only');
      return Response.json(url.endsWith('models') ? { data:[{id:'side-model'}] } : {choices:[{message:{content:'ok'}}]});
    });
    const entry = { source:'deepseek', secretId:'side', apiKey:'', model:'side-model', url:'' };
    expect(await probeChatConfiguration(entry,'models')).toEqual(['side-model']);
    await probeChatConfiguration(entry,'test');
    expect(calls).toEqual(['/api/astra/relay/models','/api/astra/relay/chat']);
  });

  it('导演手动长度优先，超出接口范围不静默降到 4096，清空后恢复自动', async () => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const opts = { rawUrl:'https://side.invalid/v1', apiKey:'', model:'deepseek-flash',
      messages:[{role:'user',content:'test'}], requireCompletePlan:true };
    const fetch = vi.fn().mockResolvedValueOnce(new Response('max_tokens out of range', { status:400 }))
      .mockResolvedValueOnce(Response.json({choices:[{message:{content:'ok'}}]}));
    vi.stubGlobal('fetch', fetch);
    await expect(requestChatViaStProxy({...opts, directorMaxTokens:24576, customBody:{max_tokens:512}})).rejects.toThrow(/max_tokens/);
    expect(fetch).toHaveBeenCalledTimes(1);
    await requestChatViaStProxy(opts);
    expect(fetch.mock.calls.map(([,init]) => {
      const body = JSON.parse(init.body);
      return (body.payload ?? body).max_tokens;
    })).toEqual([24576,8192]);
  });

  it.each([400, 422])('手动长度下仅移除被拒绝的推理强度，保留工具和上限 HTTP %s', async status => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const fetch = vi.fn().mockResolvedValueOnce(new Response('unsupported parameter: reasoning_effort', { status }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content:'ok' } }] }));
    vi.stubGlobal('fetch', fetch);
    const tools = [{ type:'function', function:{ name:'plan' } }];
    const customBody = { reasoning_effort:'high', top_p:0.7 };
    await requestChatViaStProxy({rawUrl:'https://side.invalid/v1', apiKey:'', model:'deepseek-flash',
      messages:[{role:'user',content:'test'}], tools, requireCompletePlan:true,
      directorMaxTokens:24576, reasoningEffort:'high', customBody });
    const payloads = fetch.mock.calls.map(([,init]) => JSON.parse(init.body).payload);
    expect(payloads).toHaveLength(2);
    expect(payloads[0].reasoning_effort).toBe('high');
    expect(payloads[1]).not.toHaveProperty('reasoning_effort');
    expect(payloads[1]).toMatchObject({ max_tokens:24576, tools, top_p:0.7 });
    expect(customBody.reasoning_effort).toBe('high');
  });

  it.each([false, true])('Gemini 原生 MAX_TOKENS 提示本次请求上限，流式 %s', async stream => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const data = { candidates: [{ finishReason: 'MAX_TOKENS' }] };
    const fetch = vi.fn().mockResolvedValueOnce(stream
      ? new Response('data: ' + JSON.stringify(data) + '\n\n')
      : Response.json(data));
    vi.stubGlobal('fetch', fetch);
    await expect(requestChatViaStProxy({
      rawUrl: 'https://side.invalid/v1', apiKey: '', model: 'gemini-2.5-flash',
      messages: [{ role: 'user', content: 'test' }], stream, requireCompletePlan: true, directorMaxTokens: 32768,
    })).rejects.toThrow(/输出上限.*32768 Token/);
    expect(fetch).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect((body.payload ?? body).max_tokens).toBe(32768);
  });

  it.each([false, true])('有推理字段也保留真实停止原因，流式 %s', async stream => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const opts = { rawUrl:'https://side.invalid/v1', apiKey:'', customSecretId:'slot', model:'side',
      messages:[{role:'user',content:'test'}], stream, requireCompletePlan:true, directorMaxTokens:16384 };
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    for (const finish of ['length', 'content_filter', 'stop']) {
      const msg = { reasoning_content: '分析完毕' };
      const data = { choices: [{ message: msg, finish_reason: finish }] };
      const body = stream ? 'data: ' + JSON.stringify({ choices: [{ delta: msg }] }) +
        '\n\ndata: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: finish }] }) + '\n\n' : JSON.stringify(data);
      fetch.mockResolvedValueOnce(new Response(body));
      await expect(requestChatViaStProxy(opts)).rejects.toThrow(
        finish === 'length' ? /输出上限.*16384 Token/ : finish === 'content_filter' ? /content_filter/ : /没有返回正文/);
    }
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('preserves streaming, tools and the caller abort signal, with no direct retry on a missing relay', async () => {
    const { requestChatViaStProxy } = await import('./apiVault');
    const controller = new AbortController();
    const updates: string[] = [];
    const f = vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toBe('/api/astra/relay/chat');
      expect(init.signal).toBe(controller.signal);
      expect(JSON.parse(String(init.body))).toMatchObject({ secretId:'slot', headers:{'X-Test':'test'},
        payload:{stream:true,model:'side',tools:[{type:'function'}],top_p:0.6,reasoning_effort:'low'} });
      return new Response('data: {"choices":[{"delta":{"content":"A"}}]}\n\ndata: {"choices":[{"delta":{"content":"B"}}]}\n\ndata: [DONE]\n\n',
        {headers:{'Content-Type':'text/event-stream'}});
    });
    vi.stubGlobal('fetch',f);
    const opts = {rawUrl:'https://side.invalid/v1', apiKey:'',customSecretId:'slot',model:'side',messages:[{role:'user',content:'test'}],
      signal:controller.signal, stream:true, tools:[{type:'function'}], customBody:{top_p:0.6},customHeaders:{'X-Test':'test'},reasoningEffort:'low',
      onStreamText:(text:string)=>updates.push(text)};
    expect(await requestChatViaStProxy(opts)).toBe('AB');
    expect(updates).toEqual(['A','AB']);
    f.mockResolvedValueOnce(new Response('missing',{status:404}));
    await expect(requestChatViaStProxy(opts)).rejects.toThrow('404');
    controller.abort();
    await expect(requestChatViaStProxy(opts)).rejects.toMatchObject({name:'AbortError'});
    expect(f).toHaveBeenCalledTimes(2);
  });

  it('routes only a marked TavernHelper director request, preserving unrelated concurrent chat', async () => {
    const { requestChatViaStPreset } = await import('./apiVault');
    const events = new Map<string,(arg:unknown)=>void>();
    dependency.context.eventSource = {on:(n:string,f:(arg:unknown)=>void)=>events.set(n,f),off:(n:string)=>events.delete(n)};
    const normal = '/api/backends/chat-completions/generate';
    const f = vi.fn(async (_url:string, _init?:RequestInit)=>Response.json({choices:[{message:{content:'ok'}}]}));
    vi.stubGlobal('fetch',f);
    vi.stubGlobal('TavernHelper',{generate:async ({user_input}:{user_input:string})=>{
      const chat = [{role:'system',content:'preset'}, {role:'user',content:user_input}];
      events.get('chat_completion_prompt_ready')!({chat});
      const p = {messages:chat,custom_include_headers:'main-only',secret_id:'main-id',top_p:0.75};
      events.get('chat_completion_settings_ready')!(p);
      await fetch(normal,{method:'POST',body:JSON.stringify({messages:chat})});
      const result = await fetch(normal,{method:'POST',body:JSON.stringify(p)});
      return (await result.json()).choices[0].message.content;
    }});
    expect(await requestChatViaStPreset({presetMode:'current-preset', directorMaxTokens:24576, messages:[{role:'user',content:'illustration request'}],
      customChannel:{rawUrl:'https://side.invalid/v1',apiKey:'',provider:'deepseek',customSecretId:'director',model:'side'}})).toBe('ok');
    expect(f.mock.calls.map(c=>c[0])).toEqual([normal,'/api/astra/relay/chat']);
    const wire = String(f.mock.calls[1][1]?.body);
    expect(JSON.parse(wire)).toMatchObject({provider:'deepseek', secretId:'director', payload:{model:'side',top_p:0.75,max_tokens:24576}});
    expect(wire).not.toMatch(/main-only|main-id|astraDirectorId|STM_DIR_REQ/);
  });
});

describe('Vertex service accounts and manual models', () => {
  const account = JSON.stringify({
    type: 'service_account', project_id: 'test-project', client_id: '123', client_email: 'example@example.invalid',
    private_key: '-----BEGIN PRIVATE KEY-----\nfake-test-material\n-----END PRIVATE KEY-----',
  });
  it('识别单份服务账号文本，不拼接多个账号或暴露错误内容', () => {
    for (const raw of [account, '服务账号：\n```json\n' + account + '\n```', '\uFEFF' + account]) {
      expect(looksLikeServiceAccount(raw)).toBe(true);
      expect(validateVertexAccount(raw)).toBe(account);
    }
    expect(() => validateVertexAccount(account + account)).toThrow('服务账号 JSON 格式有误');
    expect(() => validateVertexAccount(account.slice(0, -1))).toThrow('服务账号 JSON 格式有误');
  });
  const draft = {
    name: 'Vertex', source: 'vertexai', vertexAuth: 'full' as const, vertexRegion: 'global',
    url: '', apiKey: '', model: 'gemini-example', group: '', manualModels: [' gemini-example ', 'other-id', 'other-id'],
  };

  it.each(['TRT', 'Luker', 'ST'])('%s stores only the secret ID and applies mode, region and manual model', async host => {
    const c = dependency.context;
    c.getRequestHeaders = () => ({});
    if (host === 'Luker') vi.stubGlobal('Luker', { getContext: () => c });
    else {
      delete c.connectionProfiles;
      if (host === 'TRT') vi.stubGlobal('__TAURITAVERN__', { abiVersion: 2 });
      const select = { options: [] as any[], append(option: any) { this.options.push(option); } };
      vi.stubGlobal('Option', class { constructor(public text: string, public value: string) {} });
      vi.stubGlobal('document', { createElement: () => ({}), querySelector: (sel: string) => sel === '#connection_profiles' ? select : null });
    }
    let saved = false;
    vi.stubGlobal('fetch', vi.fn(async (path: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      if (path.endsWith('/read')) return Response.json({vertexai_service_account_json: saved ? [{id:'account-id',active:true}] : []});
      if (path.endsWith('/write')) {
        expect(body).toMatchObject({key:'vertexai_service_account_json', value:account});
        saved = true;
        return Response.json({id:'account-id'});
      }
      expect(path).toMatch(/chat-completions\/status$/);
      expect(body).toMatchObject({secret_id:'account-id',vertexai_region:'global',vertexai_auth_mode:'full'});
      expect(JSON.stringify(body)).not.toContain('fake-test-material');
      return Response.json({publisherModels:[{name:'publishers/google/models/gemini-example'}]});
    }));
    const v = await import('./apiVault');
    const entry = await v.saveApiVaultEntry(draft, {serviceAccountJson: account});
    expect(entry).toMatchObject({secretId:'account-id', apiKey:'', vertexAuth:'full', vertexRegion:'global', manualModels:['gemini-example','other-id']});
    if (host === 'Luker') {
      expect(c.extensionSettings.connectionManager.profiles.at(-1)).toMatchObject({
        'vertexai-auth-mode': 'full', 'api-url': 'global', 'proxy-url': '', 'secret-id': 'account-id',
      });
    }
    expect(JSON.stringify(c.extensionSettings)).not.toContain('fake-test-material');
    expect(await v.activeVertexAccountId()).toBe('account-id');
    c.SlashCommandParser = { commands: { profile: { callback: () => {
      c.extensionSettings.connectionManager.selectedProfile = entry.nativeProfileId;
      return entry.name;
    } } } };
    expect(await v.switchNativeProfile(entry.nativeProfileId!)).toBe(true);
    expect(c.chatCompletionSettings).toMatchObject({vertexai_model:draft.model, vertexai_region:'global', vertexai_auth_mode:'full',proxy_password:''});
    expect(await v.probeChatConfiguration(entry,'models')).toEqual(['gemini-example']);
    v.apiModelHistory(entry).remember(['from-site']);
    expect(v.findApiVaultEntry(entry.id)?.manualModels).toEqual(['gemini-example','other-id']);
  });

  it.each([
    ['full', 'vertexai_service_account_json', 'global'],
    ['express', 'api_key_vertexai', 'eu'],
  ])('repairs legacy Luker %s profiles before native discovery, keeping the same credential', async (auth, key, region) => {
    const c = dependency.context;
    const cm = c.extensionSettings.connectionManager;
    const profile = { id:'old', mode:'cc', api:'vertexai', name:'Vertex', model:draft.model, 'secret-id':'bound', 'proxy-url':'' };
    cm.profiles.push(profile);
    c.extensionSettings.starmap_api_connections_v5 = {
      profiles: { old: { managed:true, vertexAuth:auth, vertexRegion:region } }, legacyIds:{},
    };
    vi.stubGlobal('Luker', { getContext: () => c });
    c.getRequestHeaders = () => ({});
    vi.stubGlobal('fetch', vi.fn(async (path: string) => {
      expect(path).toMatch(/secrets\/read$/);
      return Response.json({ [key]: [{id:'bound',active:true}] });
    }));
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const before = { ...profile };
    c.SlashCommandParser = { commands: { profile: { callback: () => '' } } };
    expect(await v.switchNativeProfile(profile.id)).toBe(false);
    expect(profile).toStrictEqual(before);
    let native;
    c.SlashCommandParser = { commands: { profile: { callback: () => {
      native = { ...profile };
      cm.selectedProfile = profile.id;
      return profile.name;
    } } } };
    expect(await v.switchNativeProfile(profile.id)).toBe(true);
    expect(native).toMatchObject({ 'vertexai-auth-mode':auth, 'api-url':region, 'secret-id':'bound' });
    expect(c.chatCompletionSettings).toMatchObject({ vertexai_auth_mode:auth, vertexai_region:region, reverse_proxy:'' });
    expect(c.saveSettingsDebounced).toHaveBeenCalled();
  });

  it('reads the Luker native Vertex region separately from a reverse proxy URL', async () => {
    const cm = dependency.context.extensionSettings.connectionManager;
    cm.profiles.push({ id:'native', name:'Vertex', mode:'cc', api:'vertexai', 'vertexai-auth-mode':'full', 'api-url':'global' });
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    expect(v.findApiVaultEntry('native')).toMatchObject({ url:'', vertexAuth:'full', vertexRegion:'global' });
  });

  it('rejects malformed accounts and proxy mixing before any network request', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const v = await import('./apiVault');
    await expect(v.saveApiVaultEntry(draft,{serviceAccountJson:'{broken'})).rejects.toThrow('格式');
    await expect(v.saveApiVaultEntry({...draft,url:'https://example.invalid'},{serviceAccountJson:account})).rejects.toThrow('直连');
    await expect(v.probeChatConfiguration({...draft,apiKey:account},'models')).rejects.toThrow('服务账号');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('uses the Gemini host root and normalizes only Google model names', async () => {
    dependency.context.getRequestHeaders = () => ({});
    const request = vi.fn(async (_path: string, init: RequestInit) => {
      expect(JSON.parse(String(init.body)).reverse_proxy).toBe('https://generativelanguage.googleapis.com');
      return Response.json({models:[{name:'models/gemini-test'},{name:'models/embed',supportedGenerationMethods:['embedContent']}]});
    });
    vi.stubGlobal('fetch',request);
    const v = await import('./apiVault');
    expect(await v.probeChatConfiguration({...draft,source:'makersuite',apiKey:'fake'},'models')).toEqual(['gemini-test']);
  });
});

describe('API 连接的模型保存与切换', () => {
  it('同源连接切回时恢复各自的模型，更新原条目且不动密钥、预设和其他排除项', async () => {
    const c = dependency.context;
    const cm = c.extensionSettings.connectionManager;
    const first = cm.profiles[0];
    Object.assign(first, { preset: '原预设', exclude: ['model', 'regex-preset'] });
    const second = { ...current, id: 'other', name: 'Other', model: 'other-model' };
    cm.profiles.push(second);
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    c.SlashCommandParser = { commands: { profile: { callback: (_: unknown, name: string) => {
      cm.selectedProfile = name === second.name ? second.id : first.id;
      return name; // Simulate a host retaining the old model during discovery.
    } } } };
    c.chatCompletionSettings.custom_model = 'new-model';
    await v.saveConnectionModel(v.getActiveApiEntry()!, 'new-model');
    expect(cm.profiles).toHaveLength(3);
    expect(first).toEqual({ ...current, model: 'new-model', preset: '原预设', exclude: ['regex-preset'] });
    expect(c.saveSettings).toHaveBeenCalledOnce();
    expect(c.eventSource.emit).toHaveBeenCalledWith('updated', expect.objectContaining({model:current.model}), expect.objectContaining({model:'new-model'}));
    expect(await v.switchNativeProfile(second.id)).toBe(true);
    expect(c.chatCompletionSettings.custom_model).toBe('other-model');
    expect(await v.switchNativeProfile(first.id)).toBe(true);
    expect(c.chatCompletionSettings.custom_model).toBe('new-model');
    expect(v.getActiveApiEntry()?.model).toBe('new-model');
  });

  it('星港连接只更新全局模型，保留本卡专用模型和手动列表', async () => {
    const c = dependency.context;
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const entry = await v.saveApiVaultEntry({ name: '自建', group: '常用', source: 'custom',
      url: current['api-url'], model: 'old', apiKey: '', manualModels: ['a', 'b'] });
    const cm = c.extensionSettings.connectionManager;
    cm.selectedProfile = entry.nativeProfileId;
    c.chatCompletionSettings.custom_model = 'card';
    const live = v.getLiveApiState();
    expect(v.connectionModelToSave(live, true, null)).toBe('');
    expect(v.connectionModelToSave(live, true, { source: 'openai', model: 'other' })).toBe('');
    const model = v.connectionModelToSave(live, true, { source: 'custom', model: 'global' });
    await v.saveConnectionModel(entry, model);
    expect(c.chatCompletionSettings.custom_model).toBe('card');
    expect(v.getActiveApiEntry()).toMatchObject({ model: 'global', manualModels: ['a', 'b'], group: '常用' });
    c.SlashCommandParser = { commands: { profile: { callback: () => entry.name } } };
    expect(await v.switchNativeProfile(entry.nativeProfileId!)).toBe(true);
    expect(c.chatCompletionSettings.custom_model).toBe('global');
  });

  it('保存失败时保留旧配置，切换地址或连接后拒绝写入', async () => {
    const c = dependency.context;
    const cm = c.extensionSettings.connectionManager;
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const active = v.getActiveApiEntry()!;
    c.saveSettings.mockResolvedValueOnce(false);
    await expect(v.saveConnectionModel(active, 'new')).rejects.toThrow('未确认保存');
    expect(cm.profiles[0]).toEqual(current);
    c.chatCompletionSettings.custom_url = 'https://elsewhere.invalid';
    await expect(v.saveConnectionModel(active, 'new')).rejects.toThrow('连接已变化');
    c.chatCompletionSettings.custom_url = current['api-url'];
    cm.selectedProfile = 'other';
    await expect(v.saveConnectionModel(active, 'new')).rejects.toThrow('连接已变化');
    expect(c.saveSettings).toHaveBeenCalledOnce();
    expect(cm.profiles[0]).toEqual(current);
  });
});

describe('星港按连接记住最后一次主动选用的模型', () => {
  it.each([false, true])('同地址连接分别记忆，重载后仍生效，保留酒馆默认值 managed=%s', async managed => {
    const c = dependency.context;
    const cm = c.extensionSettings.connectionManager;
    const other = { ...current, id: 'other', name: 'Other', model: 'default-B' };
    cm.profiles.push(other);
    if (managed) {
      mockSecretApi();
      c.extensionSettings.starmap_api_connections_v5 = {profiles:{main:{managed},other:{managed}},legacyIds:{}};
    }
    c.SlashCommandParser = {commands:{profile:{callback: (_: unknown, name: string) => {
      const target = cm.profiles.find((p: any) => p.name === name);
      cm.selectedProfile = target.id;
      c.chatCompletionSettings.custom_model = target.model;
      return name;
    }}}};
    const v = await import('./apiVault');
    const a = v.connectionForModelPick('custom')!;
    expect(a.nativeProfileId).toBe('main');
    v.rememberConnectionModel(a, 'last-A');
    await v.ensureApiVaultLoaded();
    expect(await v.switchNativeProfile('other')).toBe(true);
    expect(c.chatCompletionSettings.custom_model).toBe('default-B');
    v.rememberConnectionModel(a, 'late-result');
    v.rememberConnectionModel(v.getActiveApiEntry()!, 'last-B');
    expect(cm.profiles[0]).toEqual(current);
    expect(other.model).toBe('default-B');
    expect(c.saveSettings).not.toHaveBeenCalled();
    vi.resetModules();
    const fresh = await import('./apiVault');
    await fresh.ensureApiVaultLoaded();
    for (const [id, model] of [['main', 'last-A'], ['other', 'last-B']]) {
      expect(await fresh.switchNativeProfile(id)).toBe(true);
      expect(c.chatCompletionSettings.custom_model).toBe(model);
    }
    fresh.rememberConnectionModel(fresh.getActiveApiEntry()!, 'default-B');
    expect(fresh.connectionModel(fresh.getActiveApiEntry()!)).toBe('default-B');
  });

  it('编辑默认模型或更换地址会使旧选择失效，保存失败则保留选择', async () => {
    const c = dependency.context;
    const v = await import('./apiVault');
    await v.ensureApiVaultLoaded();
    const a = v.getActiveApiEntry()!;
    v.rememberConnectionModel(a, 'remembered');
    c.saveSettings.mockResolvedValueOnce(false);
    await expect(v.saveConnectionModel(a, 'remembered')).rejects.toThrow();
    expect(v.connectionModel(a)).toBe('remembered');
    expect(v.connectionModel({...a,url:'https://elsewhere.invalid'})).toBe(current.model);
    expect(v.connectionModel({...a,secretId:'another'})).toBe(current.model);
    const edited = await v.saveApiVaultEntry({...a,model:'new-default'});
    expect(v.connectionModel(edited)).toBe('new-default');
    v.rememberConnectionModel(edited, 'new-choice');
    await v.saveConnectionModel(edited, 'new-choice');
    expect(c.extensionSettings.starmap_api_connections_v5.profiles.main.lastChoice).toBeUndefined();
    expect(v.getActiveApiEntry()?.model).toBe('new-choice');
  });
});
