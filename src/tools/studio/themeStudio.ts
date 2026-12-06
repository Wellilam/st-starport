import { signal } from '@preact/signals';
import {
  buildTypographyCss,
  DEFAULT_TYPOGRAPHY,
  escapeCssString,
  type HarmonyPalette,
  type TypographyConfig,
} from '../../core/themeCssScan';
import { currentStTheme, lookOn, stThemes, watchSurface } from '../../look/look';
import { toast } from '../../st/st';
import { idbGet, idbSet } from './idb';

const FONTS_STORE_KEY = 'stm_studio_fonts_v1';
const TYPO_STORE_KEY = 'stm_studio_typo_v1';
const THEME_MODS_KEY = 'stm_studio_theme_mods_v1';

export interface StoredFontRecord {
  id: string;
  name: string;
  family: string;
  kind: 'local' | 'url';
  url?: string;
  blob?: Blob;
  createdAt: number;
}

export interface ReplacedCoverSlot {
  blob: Blob;
  compressed: boolean;
  origKB: number;
  newKB: number;
}

export interface ThemeModRecord {
  palette?: Partial<HarmonyPalette> & { lockSidebarNeutral?: boolean };
  covers?: Record<string, ReplacedCoverSlot>;
  /** 本地已上传插图缓存池（切到不含该插图的方案时不丢弃底层图片文件，切回时可原地恢复） */
  vaultCovers?: Record<string, ReplacedCoverSlot>;
  texts?: Record<string, string>;
}

export const studioFonts = signal<StoredFontRecord[]>([]);
export const activeFontId = signal<string>('');
export const studioTypo = signal<TypographyConfig>({ ...DEFAULT_TYPOGRAPHY });
export const themeModsMap = signal<Record<string, ThemeModRecord>>({});
export const compressCoversDefault = signal<boolean>(localStorage.getItem('stm-cover-webp') !== '0');
export const studioTick = signal(0);

const blobUrlCache = new Map<string, string>();

function ensureStyleTag(id: string): HTMLStyleElement {
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    document.head.appendChild(el);
  }
  return el;
}

function ensureLinkTag(id: string): HTMLLinkElement {
  let el = document.getElementById(id) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.id = id;
    el.rel = 'stylesheet';
    document.head.appendChild(el);
  }
  return el;
}

function getBlobUrl(key: string, blob: Blob): string {
  const existing = blobUrlCache.get(key);
  if (existing) return existing;
  const u = URL.createObjectURL(blob);
  blobUrlCache.set(key, u);
  return u;
}

function revokeBlobKey(key: string): void {
  const u = blobUrlCache.get(key);
  if (u) {
    try { URL.revokeObjectURL(u); } catch { /* ignore */ }
    blobUrlCache.delete(key);
  }
}

/** 拖动排版或调色滑块时自动让弹窗半透明透视，松手恢复。 */
export function startSliderPeek(): void {
  document.documentElement.classList.add('stm-slider-peeking');
  const end = () => {
    document.documentElement.classList.remove('stm-slider-peeking');
    window.removeEventListener('pointerup', end, true);
    window.removeEventListener('pointercancel', end, true);
    window.removeEventListener('touchend', end, true);
  };
  window.addEventListener('pointerup', end, true);
  window.addEventListener('pointercancel', end, true);
  window.addEventListener('touchend', end, true);
}

export function setCompressCoversDefault(v: boolean): void {
  compressCoversDefault.value = v;
  try { localStorage.setItem('stm-cover-webp', v ? '1' : '0'); } catch { /* ignore */ }
}

export async function compressImageToWebp(file: File | Blob, maxDim = 2048, quality = 0.86): Promise<{ blob: Blob; compressed: boolean }> {
  if (file.type === 'image/gif') return { blob: file, compressed: false };
  try {
    const bmp = await createImageBitmap(file);
    let w = bmp.width;
    let h = bmp.height;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.max(1, Math.round(w * ratio));
      h = Math.max(1, Math.round(h * ratio));
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) return { blob: file, compressed: false };
    g.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (out && out.size < file.size) return { blob: out, compressed: true };
  } catch { /* fallback raw */ }
  return { blob: file, compressed: false };
}

export function applyFontsAndTypoToDom(): void {
  const fontRec = studioFonts.value.find((f) => f.id === activeFontId.value) ?? null;
  const linkEl = document.getElementById('stm-studio-font-link') as HTMLLinkElement | null;
  let faceCss = '';

  if (fontRec) {
    if (fontRec.kind === 'local' && fontRec.blob) {
      if (linkEl) linkEl.href = '';
      const bUrl = getBlobUrl(`font:${fontRec.id}`, fontRec.blob);
      faceCss = `@font-face { font-family: "${fontRec.family}"; src: url("${bUrl}"); font-display: swap; }\n`;
    } else if (fontRec.kind === 'url' && fontRec.url) {
      if (/\.css(?:[?#]|$)|fonts\.googleapis|chinese-fonts|jsdelivr.*css/i.test(fontRec.url)) {
        ensureLinkTag('stm-studio-font-link').href = fontRec.url;
      } else {
        if (linkEl) linkEl.href = '';
        faceCss = `@font-face { font-family: "${fontRec.family}"; src: url("${fontRec.url}"); font-display: swap; }\n`;
      }
    }
  } else if (linkEl) {
    linkEl.href = '';
  }

  const typoCss = buildTypographyCss({
    ...studioTypo.value,
    fontFamily: fontRec ? fontRec.family : '',
  });
  ensureStyleTag('stm-studio-font-style').textContent = `${faceCss}${typoCss}`;
}

export function applyActiveThemeModsToDom(): void {
  const tName = !lookOn.value ? currentStTheme() : '';
  const mod = tName ? themeModsMap.value[tName] : undefined;

  // 1. 调色重映射
  const pal = mod?.palette;
  if (pal && (pal.blurTint || pal.chatTint || pal.mainText || pal.italicsText || pal.quoteText)) {
    const vars: string[] = [];
    if (pal.blurTint) vars.push(`--SmartThemeBlurTintColor: ${pal.blurTint} !important;`);
    if (pal.chatTint) vars.push(`--SmartThemeChatTintColor: ${pal.chatTint} !important;`);
    if (pal.mainText) vars.push(`--SmartThemeBodyColor: ${pal.mainText} !important;`);
    if (pal.italicsText) vars.push(`--SmartThemeEmColor: ${pal.italicsText} !important;`);
    if (pal.quoteText) vars.push(`--SmartThemeQuoteColor: ${pal.quoteText} !important;`);

    let extra = '';
    if (pal.lockSidebarNeutral) {
      extra = `\n:is(.stn-left, .stn-panel, .stn-sheet, .stn-nav) { --stm-surface-1: #f5f4f0; --stm-surface-2: #ffffff; --stm-ink-1: #222326; --stm-ink-2: rgba(34,35,38,0.68); }`;
    }
    ensureStyleTag('stm-studio-palette-style').textContent = `:root { ${vars.join(' ')} }${extra}`;
    setTimeout(() => watchSurface(), 30);
  } else {
    ensureStyleTag('stm-studio-palette-style').textContent = '';
  }

  // 2. 插图替换（按选择器精确覆盖 url）
  const covers = mod?.covers ?? {};
  const themeObj = stThemes.value.find((x) => x.name === tName);
  const rawCss = themeObj?.custom_css ?? '';
  if (Object.keys(covers).length > 0 && rawCss) {
    let patched = rawCss;
    for (const [origUrl, slot] of Object.entries(covers)) {
      if (!slot?.blob) continue;
      const bUrl = getBlobUrl(`cover:${tName}:${origUrl}`, slot.blob);
      patched = patched.split(origUrl).join(bUrl);
    }
    ensureStyleTag('stm-studio-covers-style').textContent = patched;
  } else {
    ensureStyleTag('stm-studio-covers-style').textContent = '';
  }

  // 3. 装饰文案替换
  const texts = mod?.texts ?? {};
  const textRules: string[] = [];
  for (const [sel, val] of Object.entries(texts)) {
    textRules.push(`${sel} { content: "${escapeCssString(val)}" !important; }`);
  }
  ensureStyleTag('stm-studio-texts-style').textContent = textRules.join('\n');
}

async function persistFontsState(): Promise<void> {
  await idbSet(FONTS_STORE_KEY, {
    fonts: studioFonts.value,
    activeFontId: activeFontId.value,
  });
}

async function persistTypoState(): Promise<void> {
  await idbSet(TYPO_STORE_KEY, studioTypo.value);
}

async function persistThemeMods(): Promise<void> {
  await idbSet(THEME_MODS_KEY, themeModsMap.value);
}

/** 将方案应用后的字体、排版与主题改装快照写回浏览器本地库。 */
export async function persistThemeStudioState(): Promise<void> {
  await Promise.all([
    persistFontsState(),
    persistTypoState(),
    persistThemeMods(),
  ]);
}

export async function addLocalFontFile(file: File): Promise<void> {
  const baseName = file.name.replace(/\.(?:ttf|otf|woff2?)$/i, '').trim() || '自定义字体';
  const family = `StmFont_${Date.now().toString(36)}`;
  const rec: StoredFontRecord = {
    id: `f_${Date.now().toString(36)}`,
    name: baseName,
    family,
    kind: 'local',
    blob: file,
    createdAt: Date.now(),
  };
  studioFonts.value = [rec, ...studioFonts.value];
  activeFontId.value = rec.id;
  applyFontsAndTypoToDom();
  await persistFontsState();
  toast('success', `已导入并启用字体「${baseName}」`);
}

export async function addCloudFontUrl(name: string, url: string, familyHint?: string): Promise<void> {
  const cleanUrl = url.trim();
  if (!cleanUrl) return;
  const family = familyHint?.trim() || name.trim() || `StmWebFont_${Date.now().toString(36)}`;
  const rec: StoredFontRecord = {
    id: `f_${Date.now().toString(36)}`,
    name: name.trim() || family,
    family,
    kind: 'url',
    url: cleanUrl,
    createdAt: Date.now(),
  };
  studioFonts.value = [rec, ...studioFonts.value];
  activeFontId.value = rec.id;
  applyFontsAndTypoToDom();
  await persistFontsState();
  toast('success', `已添加网络字体「${rec.name}」`);
}

export async function selectStudioFont(id: string): Promise<void> {
  activeFontId.value = id;
  applyFontsAndTypoToDom();
  await persistFontsState();
}

export async function deleteStudioFont(id: string): Promise<void> {
  revokeBlobKey(`font:${id}`);
  studioFonts.value = studioFonts.value.filter((f) => f.id !== id);
  if (activeFontId.value === id) activeFontId.value = '';
  applyFontsAndTypoToDom();
  await persistFontsState();
}

let typoSaveTimer: number | null = null;
export function updateStudioTypo(patch: Partial<TypographyConfig>): void {
  studioTypo.value = { ...studioTypo.value, ...patch };
  applyFontsAndTypoToDom();
  if (typoSaveTimer) window.clearTimeout(typoSaveTimer);
  typoSaveTimer = window.setTimeout(() => { void persistTypoState(); }, 260);
}

export function resetStudioTypo(): void {
  studioTypo.value = { ...DEFAULT_TYPOGRAPHY, scope: studioTypo.value.scope };
  applyFontsAndTypoToDom();
  void persistTypoState();
}

export function updateThemePalette(themeName: string, patch: Partial<HarmonyPalette> & { lockSidebarNeutral?: boolean } | null): void {
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  if (patch === null) {
    delete cur.palette;
  } else {
    cur.palette = { ...(cur.palette ?? {}), ...patch };
  }
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  void persistThemeMods();
}

export async function replaceThemeCoverSlot(themeName: string, origUrl: string, file: File): Promise<void> {
  const origKB = Math.max(1, Math.round(file.size / 1024));
  const res = compressCoversDefault.value
    ? await compressImageToWebp(file)
    : { blob: file, compressed: false };
  const newKB = Math.max(1, Math.round(res.blob.size / 1024));
  revokeBlobKey(`cover:${themeName}:${origUrl}`);

  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const slot: ReplacedCoverSlot = { blob: res.blob, compressed: res.compressed, origKB, newKB };
  cur.covers = {
    ...(cur.covers ?? {}),
    [origUrl]: slot,
  };
  cur.vaultCovers = {
    ...(cur.vaultCovers ?? {}),
    [origUrl]: slot,
  };
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
  toast('success', res.compressed ? `已替换为 WebP（${origKB}KB → ${newKB}KB）` : '已替换主题插图');
}

export async function resetThemeCoverSlot(themeName: string, origUrl?: string): Promise<void> {
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  if (!origUrl) {
    for (const k of Object.keys(cur.covers ?? {})) revokeBlobKey(`cover:${themeName}:${k}`);
    delete cur.covers;
  } else if (cur.covers) {
    revokeBlobKey(`cover:${themeName}:${origUrl}`);
    const nextCovers = { ...cur.covers };
    delete nextCovers[origUrl];
    cur.covers = nextCovers;
  }
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  await persistThemeMods();
}

let textSaveTimer: number | null = null;
export function updateThemeDecorText(themeName: string, selector: string, nextVal: string | null): void {
  const map = { ...themeModsMap.value };
  const cur = { ...(map[themeName] ?? {}) };
  const nextTexts = { ...(cur.texts ?? {}) };
  if (nextVal === null) delete nextTexts[selector];
  else nextTexts[selector] = nextVal;
  cur.texts = nextTexts;
  map[themeName] = cur;
  themeModsMap.value = map;
  studioTick.value++;
  applyActiveThemeModsToDom();
  if (textSaveTimer) window.clearTimeout(textSaveTimer);
  textSaveTimer = window.setTimeout(() => { void persistThemeMods(); }, 300);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result ?? ''));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
}

export async function exportModifiedStTheme(themeName: string): Promise<void> {
  const base = stThemes.value.find((x) => x.name === themeName);
  if (!base) {
    toast('warning', '未找到当前酒馆主题数据，请先切到一套第三方美化');
    return;
  }
  const mod = themeModsMap.value[themeName] ?? {};
  const exported: Record<string, unknown> = {
    ...base,
    name: `${themeName} (星航改装)`,
  };
  if (mod.palette?.blurTint) exported.blur_tint_color = mod.palette.blurTint;
  if (mod.palette?.chatTint) exported.chat_tint_color = mod.palette.chatTint;
  if (mod.palette?.mainText) exported.main_text_color = mod.palette.mainText;
  if (mod.palette?.italicsText) exported.italics_text_color = mod.palette.italicsText;
  if (mod.palette?.quoteText) exported.quote_text_color = mod.palette.quoteText;

  let css = String(base.custom_css ?? '');
  for (const [origUrl, slot] of Object.entries(mod.covers ?? {})) {
    if (!slot?.blob) continue;
    const dataUrl = await blobToDataUrl(slot.blob);
    css = css.split(origUrl).join(dataUrl);
  }
  const textExtras: string[] = [];
  for (const [sel, val] of Object.entries(mod.texts ?? {})) {
    textExtras.push(`${sel} { content: "${escapeCssString(val)}" !important; }`);
  }
  if (textExtras.length) css = `${css}\n\n/* 星航仪装饰文案改写 */\n${textExtras.join('\n')}`;
  exported.custom_css = css;

  const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${themeName}-星航改装.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('success', `已导出改装美化「${String(exported.name)}」`);
}

let bootInstalled = false;
export async function installThemeStudioRuntime(): Promise<void> {
  if (bootInstalled) return;
  bootInstalled = true;

  const [fontsData, typoData, modsData] = await Promise.all([
    idbGet<{ fonts?: StoredFontRecord[]; activeFontId?: string }>(FONTS_STORE_KEY),
    idbGet<TypographyConfig>(TYPO_STORE_KEY),
    idbGet<Record<string, ThemeModRecord>>(THEME_MODS_KEY),
  ]);

  if (fontsData) {
    if (Array.isArray(fontsData.fonts)) studioFonts.value = fontsData.fonts;
    if (typeof fontsData.activeFontId === 'string') activeFontId.value = fontsData.activeFontId;
  }
  if (typoData && typeof typoData === 'object') {
    studioTypo.value = { ...DEFAULT_TYPOGRAPHY, ...typoData };
  }
  if (modsData && typeof modsData === 'object') {
    themeModsMap.value = modsData;
  }

  applyFontsAndTypoToDom();
  applyActiveThemeModsToDom();

  let prevTheme = '';
  setInterval(() => {
    const cur = !lookOn.value ? currentStTheme() : '';
    if (cur !== prevTheme) {
      prevTheme = cur;
      applyActiveThemeModsToDom();
    }
  }, 1600);
}
