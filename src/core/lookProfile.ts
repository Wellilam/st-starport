import { clampBgShadePercent, type BgShade } from './bgShade';
import { normalizeMaterialLabConfig, type MaterialLabConfig } from './materialLab';
import { normalizeBigAvatarConfig, type BigAvatarConfig, type HarmonyPalette, type TypographyConfig } from './themeCssScan';

export interface LookProfileCoverBinding {
  mode: 'st-bg' | 'follow-st-bg';
  stBgPath?: string;
  stBgLabel?: string;
}

export interface LookProfileThemeMod {
  palette?: Partial<HarmonyPalette> & {
    lockSidebarNeutral?: boolean;
    hueShift?: number;
    colorMap?: Record<string, string>;
  };
  texts?: Record<string, string>;
  /** 原图 URL 引用；替换图片内容仍由主题改装库保存在本机。 */
  coverRefs?: string[];
  /** 轻量级酒馆背景绑定（指定酒馆背景路径或跟随酒馆当前背景，可随方案 JSON 跨端导入导出）。 */
  coverBindings?: Record<string, LookProfileCoverBinding>;
}

export interface LookProfileCloudFont {
  id: string;
  name: string;
  family: string;
  url: string;
}

export interface LookProfile {
  id: string;
  name: string;
  updatedAt: string;
  look: boolean;
  lookId: string;
  accent: string;
  quoteColor?: string;
  readWidth: 'normal' | 'wide' | 'full';
  bgShade: BgShade;
  bgShadePercent?: number;
  phoneMesLayout: boolean;
  stTheme?: string;
  activeFontId: string;
  activeFontName?: string;
  activeCloudFont?: LookProfileCloudFont;
  studioTypo: TypographyConfig;
  bigAvatar?: BigAvatarConfig;
  materialLab?: MaterialLabConfig;
  themeMods: Record<string, LookProfileThemeMod>;
  compressCoversDefault: boolean;
  chatBgFile?: string;
}

export type LookProfileSource = Omit<LookProfile, 'id' | 'name' | 'updatedAt'>;

export interface LookProfileApply {
  settings: Pick<LookProfile, 'look' | 'lookId' | 'accent' | 'quoteColor' | 'readWidth' | 'bgShade' | 'bgShadePercent' | 'phoneMesLayout' | 'stTheme' | 'chatBgFile'>;
  activeFontId: string;
  activeFontName?: string;
  activeCloudFont?: LookProfileCloudFont;
  studioTypo: TypographyConfig;
  bigAvatar: BigAvatarConfig;
  materialLab: MaterialLabConfig;
  themeMods: Record<string, LookProfileThemeMod>;
  compressCoversDefault: boolean;
}

export function snapshotLookThemeMods(
  source: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown> }>,
): Record<string, LookProfileThemeMod> {
  const out: Record<string, LookProfileThemeMod> = {};
  for (const [themeName, mod] of Object.entries(source)) {
    const next: LookProfileThemeMod = {};
    if (mod.palette) next.palette = { ...mod.palette };
    if (mod.texts) next.texts = { ...mod.texts };
    if (mod.covers) {
      next.coverRefs = Object.keys(mod.covers);
      const bindings: Record<string, LookProfileCoverBinding> = {};
      for (const [origUrl, rawSlot] of Object.entries(mod.covers)) {
        const slot = rawSlot as Partial<LookProfileCoverBinding> | null | undefined;
        if (slot && (slot.mode === 'st-bg' || slot.mode === 'follow-st-bg')) {
          bindings[origUrl] = {
            mode: slot.mode,
            ...(slot.stBgPath ? { stBgPath: slot.stBgPath } : {}),
            ...(slot.stBgLabel ? { stBgLabel: slot.stBgLabel } : {}),
          };
        }
      }
      if (Object.keys(bindings).length) next.coverBindings = bindings;
    }
    if (next.palette || next.texts || next.coverRefs?.length || next.coverBindings) out[themeName] = next;
  }
  return out;
}

export function mergeLookThemeMods(
  current: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }>,
  saved: Record<string, LookProfileThemeMod>,
): Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }> {
  const out: Record<string, { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> }> = {};
  const names = new Set([...Object.keys(current), ...Object.keys(saved)]);
  for (const themeName of names) {
    const old = current[themeName] ?? {};
    const next = saved[themeName];
    const mod: { palette?: LookProfileThemeMod['palette']; texts?: Record<string, string>; covers?: Record<string, unknown>; vaultCovers?: Record<string, unknown> } = {};
    const blobPool: Record<string, unknown> = {
      ...(old.vaultCovers ?? {}),
      ...(old.covers ?? {}),
    };
    if (Object.keys(blobPool).length) {
      mod.vaultCovers = blobPool;
    }
    if (next?.palette) mod.palette = { ...next.palette };
    if (next?.texts) mod.texts = { ...next.texts };
    const restoredCovers: Record<string, unknown> = {};
    if (next?.coverRefs?.length && Object.keys(blobPool).length) {
      const refs = new Set(next.coverRefs);
      for (const [url, slot] of Object.entries(blobPool)) {
        if (refs.has(url)) restoredCovers[url] = slot;
      }
    }
    if (next?.coverBindings) {
      for (const [url, binding] of Object.entries(next.coverBindings)) {
        if (binding && (binding.mode === 'st-bg' || binding.mode === 'follow-st-bg')) {
          restoredCovers[url] = { ...binding };
        }
      }
    }
    if (Object.keys(restoredCovers).length) {
      mod.covers = restoredCovers;
      mod.vaultCovers = { ...(mod.vaultCovers ?? {}), ...restoredCovers };
    }
    if (mod.palette || mod.texts || mod.covers || mod.vaultCovers) out[themeName] = mod;
  }
  return out;
}

export function packLookProfile(name: string, source: LookProfileSource, id: string, updatedAt: string): LookProfile {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('方案名称不能为空');
  return {
    id,
    name: cleanName,
    updatedAt,
    look: source.look,
    lookId: source.lookId,
    accent: source.accent,
    ...(source.quoteColor ? { quoteColor: source.quoteColor } : {}),
    readWidth: source.readWidth,
    bgShade: source.bgShade,
    ...(typeof source.bgShadePercent === 'number' ? { bgShadePercent: clampBgShadePercent(source.bgShadePercent) } : {}),
    phoneMesLayout: source.phoneMesLayout,
    ...(source.stTheme ? { stTheme: source.stTheme } : {}),
    activeFontId: source.activeFontId,
    ...(source.activeFontName ? { activeFontName: source.activeFontName } : {}),
    ...(source.activeCloudFont ? { activeCloudFont: { ...source.activeCloudFont } } : {}),
    studioTypo: { ...source.studioTypo },
    ...(source.bigAvatar ? { bigAvatar: normalizeBigAvatarConfig(source.bigAvatar) } : {}),
    ...(source.materialLab ? { materialLab: normalizeMaterialLabConfig(source.materialLab) } : {}),
    themeMods: Object.fromEntries(Object.entries(source.themeMods).map(([k, v]) => [k, {
      ...(v.palette ? { palette: { ...v.palette } } : {}),
      ...(v.texts ? { texts: { ...v.texts } } : {}),
      ...(v.coverRefs ? { coverRefs: [...v.coverRefs] } : {}),
      ...(v.coverBindings ? { coverBindings: Object.fromEntries(Object.entries(v.coverBindings).map(([u, b]) => [u, { ...b }])) } : {}),
    }])),
    compressCoversDefault: source.compressCoversDefault,
    ...(source.chatBgFile ? { chatBgFile: source.chatBgFile } : {}),
  };
}

export function applyLookProfile(profile: LookProfile): LookProfileApply {
  return {
    settings: {
      look: profile.look,
      lookId: profile.lookId,
      accent: profile.accent,
      ...(profile.quoteColor ? { quoteColor: profile.quoteColor } : {}),
      readWidth: profile.readWidth,
      bgShade: profile.bgShade,
      ...(typeof profile.bgShadePercent === 'number' ? { bgShadePercent: clampBgShadePercent(profile.bgShadePercent) } : {}),
      phoneMesLayout: profile.phoneMesLayout,
      ...(profile.stTheme ? { stTheme: profile.stTheme } : {}),
      ...(profile.chatBgFile ? { chatBgFile: profile.chatBgFile } : {}),
    },
    activeFontId: profile.activeFontId,
    ...(profile.activeFontName ? { activeFontName: profile.activeFontName } : {}),
    ...(profile.activeCloudFont ? { activeCloudFont: { ...profile.activeCloudFont } } : {}),
    studioTypo: { ...profile.studioTypo },
    bigAvatar: normalizeBigAvatarConfig(profile.bigAvatar),
    materialLab: normalizeMaterialLabConfig(profile.materialLab),
    themeMods: Object.fromEntries(Object.entries(profile.themeMods).map(([k, v]) => [k, {
      ...(v.palette ? { palette: { ...v.palette } } : {}),
      ...(v.texts ? { texts: { ...v.texts } } : {}),
      ...(v.coverRefs ? { coverRefs: [...v.coverRefs] } : {}),
      ...(v.coverBindings ? { coverBindings: Object.fromEntries(Object.entries(v.coverBindings).map(([u, b]) => [u, { ...b }])) } : {}),
    }])),
    compressCoversDefault: profile.compressCoversDefault,
  };
}

export function serializeLookProfile(profile: LookProfile): string {
  return JSON.stringify(profile, null, 2);
}

export function parseLookProfileJson(raw: string): LookProfile {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object') throw new Error('美化方案文件格式无效');
  const p = value as Partial<LookProfile>;
  if (typeof p.id !== 'string' || typeof p.name !== 'string' || typeof p.updatedAt !== 'string' || typeof p.look !== 'boolean' || typeof p.lookId !== 'string' || typeof p.accent !== 'string' || typeof p.activeFontId !== 'string' || !p.studioTypo || typeof p.studioTypo !== 'object' || !p.themeMods || typeof p.themeMods !== 'object') {
    throw new Error('美化方案文件缺少必要字段');
  }
  return p as LookProfile;
}
