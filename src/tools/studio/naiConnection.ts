import { lukerNaiV5, lukerNaiStatusSecretId, lukerCachedVibeOnly, usesAstraNai, naiOfficial } from '../../core/naiTransport';
import { proxyLoginConflict } from '../../core/tavernProxyAuth';
import { buildNaiEndpointUrl, buildNaiRootUrl } from '../../core/illust';
import { ctx, type IllustConfig } from '../../st/st';
import { bindIndependentNaiKey, ensureLukerNaiUrlMirrored, naiConnectionUrl, matchesActiveNaiSecret, NAI_OFFICIAL_URL, isLukerApiHost, verifyApiSecretBinding, type ApiVaultEntry } from './apiVault';
import { naiCredentialVersion, resolveSharedApi, sharedEntry, sharedUrl, vaultRef, missingShared } from './sharedApi';

type NaiConfig = Pick<IllustConfig, 'naiApiRef' | 'naiApiUrl' | 'naiApiKey' | 'naiTransport'>;
export const naiKeyHint = '请在星绘的 NovelAI 连接里补填密钥。';

export function naiBinding(entry: ApiVaultEntry): Partial<IllustConfig> {
  const url = sharedUrl(entry, 'nai');
  if (!url) throw new Error(missingShared);
  return { naiApiRef:vaultRef(entry), naiApiUrl:url, naiApiKey:'', naiMode:'st-proxy' };
}

/** Read-only projection for all consumers. Secret material stays out of saved settings. */
export function projectNaiConnection<T extends NaiConfig>(cfg: T): T {
  if (!cfg.naiApiRef) return cfg;
  const entry = sharedEntry(cfg.naiApiRef, 'nai');
  return { ...cfg, naiApiUrl:entry ? sharedUrl(entry, 'nai') : '', naiApiKey:'' };
}

export function supportsNaiSecretId(): boolean {
  return lukerNaiV5.peek() || lukerCachedVibeOnly() || isLukerApiHost() || Boolean(globalThis.document?.getElementById?.('luker_update_controls')
    || globalThis.document?.querySelector?.('script[src*="luker-toast"],link[href*="luker-"]'));
}

// /status only knows the active NovelAI account on legacy hosts, while Luker 9722c8f9a+
// accepts explicit secret_id + custom novel_url (mirrored in extension_settings.sd).
export async function resolveNaiQuotaAccess<T extends NaiConfig>(cfg:T, signal:AbortSignal) {
  const rootUrl = buildNaiRootUrl(cfg.naiApiUrl);
  const statusWithId = !usesAstraNai(cfg) && cfg.naiTransport !== 'direct' && lukerNaiStatusSecretId.value
    && !!naiConnectionUrl(cfg.naiApiUrl || NAI_OFFICIAL_URL);
  if (statusWithId && cfg.naiApiRef) {
    const owner = ctx().extensionSettings;
    const version = naiCredentialVersion(cfg.naiApiRef);
    const selected = await resolveSharedApi(cfg.naiApiRef, 'nai', true, signal);
    if (selected.url !== cfg.naiApiUrl) throw new Error('NAI 连接地址已变化，请重新选择后再试。');
    const secretId = (!selected.temporary || selected.stored) ? selected.entry.secretId || '' : '';
    if (secretId) {
      await verifyApiSecretBinding(selected.entry.source, secretId, signal);
      if (!naiOfficial({ naiApiUrl: selected.url })) {
        await ensureLukerNaiUrlMirrored(selected.url, signal);
      }
      const assertCurrent = () => {
        signal.throwIfAborted();
        if (owner !== ctx().extensionSettings || naiCredentialVersion(cfg.naiApiRef) !== version)
          throw new Error('NAI 连接已更换，请重新查询。');
      };
      assertCurrent();
      return { cfg: { ...cfg, naiApiUrl: selected.url, naiApiKey: '' }, secretId, assertCurrent };
    }
  }
  if (usesAstraNai(cfg) || cfg.naiTransport === 'direct' || rootUrl !== NAI_OFFICIAL_URL
      || (!cfg.naiApiRef && !cfg.naiApiKey.trim())) {
    if (statusWithId && !cfg.naiApiRef && cfg.naiApiKey.trim()) {
      const needNative = cfg.naiTransport === 'server' || Boolean(await proxyLoginConflict());
      if (needNative) {
        const owner = ctx().extensionSettings;
        const assertCurrent = () => {
          signal.throwIfAborted();
          if (owner !== ctx().extensionSettings) throw new Error('酒馆账号已切换，请重新查询。');
        };
        const secretId = await bindIndependentNaiKey(rootUrl, cfg.naiApiKey, assertCurrent, signal);
        if (rootUrl !== NAI_OFFICIAL_URL) await ensureLukerNaiUrlMirrored(rootUrl, signal);
        assertCurrent();
        return { cfg: { ...cfg, naiApiKey: '' }, secretId, assertCurrent };
      }
    }
    const base = await resolveNaiAccess(cfg, false, signal);
    return { ...base, secretId: '' };
  }
  const owner = ctx().extensionSettings;
  const version = naiCredentialVersion(cfg.naiApiRef);
  const selected = cfg.naiApiRef ? await resolveSharedApi(cfg.naiApiRef, 'nai', true, signal) : null;
  if (selected && selected.url !== cfg.naiApiUrl) throw new Error('NAI 连接地址已变化，请重新选择后再试。');
  const id = selected?.entry.source === 'novelai' && (!selected.temporary || selected.stored)
    ? selected.entry.secretId || '' : '';
  const token = (selected?.apiKey ?? cfg.naiApiKey).trim();
  const native = await matchesActiveNaiSecret(id, token, signal).catch(() => false);
  const assertCurrent = () => {
    signal.throwIfAborted();
    if (owner !== ctx().extensionSettings || naiCredentialVersion(cfg.naiApiRef) !== version)
      throw new Error('NAI 连接已更换，请重新查询。');
  };
  assertCurrent();
  if (!native && statusWithId && !cfg.naiApiRef && token && (cfg.naiTransport === 'server' || Boolean(await proxyLoginConflict()))) {
    const secretId = await bindIndependentNaiKey(rootUrl, token, assertCurrent, signal);
    assertCurrent();
    return { cfg: { ...cfg, naiApiKey: '' }, secretId, assertCurrent };
  }
  if (!native && !token) throw new Error(naiKeyHint);
  return { cfg:{...cfg, naiApiKey:native ? '' : token}, secretId: '', assertCurrent };
}

export function canUseLukerImageKey(cfg:Pick<NaiConfig,'naiTransport'|'naiApiUrl'>, cachedVibe=false) {
  return (lukerNaiV5.value || (cachedVibe && lukerCachedVibeOnly())) && !usesAstraNai(cfg) && cfg.naiTransport !== 'direct'
    && !!naiConnectionUrl(cfg.naiApiUrl || NAI_OFFICIAL_URL)
    && buildNaiEndpointUrl(cfg.naiApiUrl) === buildNaiRootUrl(cfg.naiApiUrl) + '/ai/generate-image';
}

/** Quota checks and standalone Vibe encoding must never create credentials. */
export async function resolveNaiAccess<T extends NaiConfig>(cfg: T, nativeImage: boolean | 'cachedVibe' = false, signal?: AbortSignal, check?:()=>void) {
  if (!cfg.naiApiRef && nativeImage && cfg.naiApiKey.trim() && canUseLukerImageKey(cfg,nativeImage==='cachedVibe')) {
    const owner = ctx().extensionSettings;
    const assertCurrent = () => {
      signal?.throwIfAborted();
      if (ctx().extensionSettings !== owner) throw Error('酒馆账号已切换，请重新选择。');
      check?.();
    };
    assertCurrent();
    // Luker 对非官方自定义 URL 的已保存密钥（secret_id）会强制校验 settings.json 白名单；
    // 独立填写的明文密钥改走 reverse_proxy + proxy_password 直接代发，不写 secrets.json 也不触发 403。
    if (!naiOfficial(cfg)) {
      return { cfg, secretId:'', proxyAuth:true, assertCurrent };
    }
    let secretId = '';
    try {
      secretId = await bindIndependentNaiKey(buildNaiRootUrl(cfg.naiApiUrl),cfg.naiApiKey,assertCurrent,signal);
    } catch (err) {
      assertCurrent();
      if (cfg.naiTransport !== 'auto') throw err;
      // No generation has been submitted. Auto can still use the typed key.
    }
    assertCurrent();
    return {cfg,secretId,proxyAuth:false,assertCurrent};
  }
  if (!cfg.naiApiRef) return { cfg, secretId:'', proxyAuth:false, assertCurrent:()=>signal?.throwIfAborted() };
  const owner = ctx().extensionSettings;
  const revision = naiCredentialVersion(cfg.naiApiRef);
  const relay = usesAstraNai(cfg);
  const allowId = nativeImage && cfg.naiTransport !== 'direct' && supportsNaiSecretId()
    && buildNaiEndpointUrl(cfg.naiApiUrl) === buildNaiRootUrl(cfg.naiApiUrl) + '/ai/generate-image';
  const { entry, url, apiKey, temporary, stored } = await resolveSharedApi(cfg.naiApiRef, 'nai', relay || allowId, signal);
  if (url !== cfg.naiApiUrl) throw new Error('NAI 连接地址已变化，请重新选择后再试。');
  const secretId = !relay && allowId && (!temporary || stored) ? entry.secretId || '' : '';
  if (secretId) {
    await verifyApiSecretBinding(entry.source, secretId, signal);
    if (!naiOfficial({ naiApiUrl: url })) {
      await ensureLukerNaiUrlMirrored(url, signal);
    }
  }
  const proxyAuth = Boolean(!relay && !secretId && apiKey.trim() && nativeImage
    && canUseLukerImageKey({ naiTransport: cfg.naiTransport, naiApiUrl: url }, nativeImage === 'cachedVibe'));
  const naiRelayAuth = relay && !apiKey && entry.secretId ? { provider: entry.source, secretId: entry.secretId } : undefined;
  if (!secretId && !apiKey && !naiRelayAuth) throw new Error(naiKeyHint);
  function assertCurrent() {
    signal?.throwIfAborted();
    const latest = sharedEntry(cfg.naiApiRef, 'nai');
    if (ctx().extensionSettings !== owner || !latest || latest.url !== entry.url || latest.source !== entry.source
        || latest.secretId !== entry.secretId || latest.apiKey !== entry.apiKey || naiCredentialVersion(cfg.naiApiRef) !== revision) {
      throw new Error('NAI 连接或密钥已变更，请重新选择后再试。');
    }
  }
  assertCurrent();
  return { cfg:{ ...cfg, naiApiUrl:url, naiApiKey:apiKey, ...(naiRelayAuth && { naiRelayAuth }) }, secretId, proxyAuth, assertCurrent };
}
