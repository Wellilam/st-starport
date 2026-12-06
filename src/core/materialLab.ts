/**
 * 材质实验室（液态高光玻璃 / 柔雾磨砂 / 壁纸穿透 / 弥散极光）
 * 与第三方美化 CSS 硬编码色彩聚类扫描、保透明度色相旋转引擎。
 */

export type MaterialLabMode = 'liquid' | 'frosted';
export type MaterialTintMode = 'auto' | 'dark' | 'light';

export interface MaterialLabConfig {
  enabled: boolean;
  mode: MaterialLabMode;
  tintMode: MaterialTintMode;
  /** 毛玻璃模糊半径 (0..32 px) */
  blur: number;
  /** 卡片底色不透明度 (8..92 %) */
  opacity: number;
  /** 斜向高光与内缘折射强度 (0..100 %) */
  specular: number;
  /** 卡片圆角 (4..28 px) */
  radius: number;
  /** 穿透聊天底色直看底层壁纸 (#bg1) */
  pierceBg: boolean;
  /** 开启三色弥散极光底景 */
  ambientMesh: boolean;
  /** 弥散极光主色种子 */
  seedColor: string;
  scopeMessages: boolean;
  scopeInput: boolean;
  scopeQr: boolean;
  scopePopups: boolean;
}

export const DEFAULT_MATERIAL_LAB: MaterialLabConfig = {
  enabled: false,
  mode: 'liquid',
  tintMode: 'auto',
  blur: 18,
  opacity: 38,
  specular: 74,
  radius: 18,
  pierceBg: false,
  ambientMesh: false,
  seedColor: '#6b8afd',
  scopeMessages: true,
  scopeInput: true,
  scopeQr: true,
  scopePopups: false,
};

export interface MaterialLabPreset {
  id: string;
  label: string;
  desc: string;
  patch: Partial<MaterialLabConfig>;
}

export const MATERIAL_LAB_PRESETS: MaterialLabPreset[] = [
  {
    id: 'liquid-dark',
    label: '暗夜液态冰晶',
    desc: '深邃高透毛玻璃 + 135° 斜向冰晶折射高光边',
    patch: { enabled: true, mode: 'liquid', tintMode: 'dark', blur: 18, opacity: 36, specular: 78, radius: 18, pierceBg: true, ambientMesh: false },
  },
  {
    id: 'liquid-light',
    label: '晴昼凝脂流光',
    desc: '温润奶白透光玻璃 + 清透立体内高光',
    patch: { enabled: true, mode: 'liquid', tintMode: 'light', blur: 18, opacity: 52, specular: 82, radius: 18, pierceBg: true, ambientMesh: false },
  },
  {
    id: 'frosted-mist',
    label: '柔雾磨砂书签',
    desc: '克制细腻的雾面磨砂卡片，久读柔和不晃眼',
    patch: { enabled: true, mode: 'frosted', tintMode: 'auto', blur: 14, opacity: 46, specular: 42, radius: 14, pierceBg: false, ambientMesh: false },
  },
  {
    id: 'aurora-crystal',
    label: '极光透壁水晶',
    desc: '三色弥散极光底景 + 全穿透悬浮液态水晶卡',
    patch: { enabled: true, mode: 'liquid', tintMode: 'auto', blur: 20, opacity: 32, specular: 86, radius: 20, pierceBg: true, ambientMesh: true },
  },
];

function clamp(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

export function normalizeMaterialLabConfig(raw?: Partial<MaterialLabConfig> | null): MaterialLabConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_MATERIAL_LAB };
  const mode: MaterialLabMode = raw.mode === 'frosted' ? 'frosted' : 'liquid';
  const tintMode: MaterialTintMode = raw.tintMode === 'dark' || raw.tintMode === 'light' ? raw.tintMode : 'auto';
  const seed = typeof raw.seedColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.seedColor.trim())
    ? raw.seedColor.trim().toLowerCase()
    : DEFAULT_MATERIAL_LAB.seedColor;
  return {
    enabled: Boolean(raw.enabled),
    mode,
    tintMode,
    blur: Math.round(clamp(raw.blur, 0, 32, DEFAULT_MATERIAL_LAB.blur)),
    opacity: Math.round(clamp(raw.opacity, 8, 92, DEFAULT_MATERIAL_LAB.opacity)),
    specular: Math.round(clamp(raw.specular, 0, 100, DEFAULT_MATERIAL_LAB.specular)),
    radius: Math.round(clamp(raw.radius, 4, 28, DEFAULT_MATERIAL_LAB.radius)),
    pierceBg: Boolean(raw.pierceBg),
    ambientMesh: Boolean(raw.ambientMesh),
    seedColor: seed,
    scopeMessages: typeof raw.scopeMessages === 'boolean' ? raw.scopeMessages : true,
    scopeInput: typeof raw.scopeInput === 'boolean' ? raw.scopeInput : true,
    scopeQr: typeof raw.scopeQr === 'boolean' ? raw.scopeQr : true,
    scopePopups: Boolean(raw.scopePopups),
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  return {
    r: parseInt(full.slice(0, 2), 16) || 0,
    g: parseInt(full.slice(2, 4), 16) || 0,
    b: parseInt(full.slice(4, 6), 16) || 0,
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + hn / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function buildMaterialLabCss(rawCfg: MaterialLabConfig, isLightHost = false): string {
  const cfg = normalizeMaterialLabConfig(rawCfg);
  if (!cfg.enabled) return '';

  const isDark = cfg.tintMode === 'dark' || (cfg.tintMode === 'auto' && !isLightHost);
  const alpha = clamp(cfg.opacity / 100, 0.08, 0.92, 0.38);
  const spec = clamp(cfg.specular / 100, 0, 1, 0.74);
  const surfaceBg = isDark
    ? `rgba(20, 23, 32, ${alpha.toFixed(2)})`
    : `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
  const userSurfaceBg = isDark
    ? `rgba(34, 42, 62, ${Math.min(0.92, alpha + 0.06).toFixed(2)})`
    : `rgba(242, 246, 255, ${Math.min(0.94, alpha + 0.06).toFixed(2)})`;
  const barBg = isDark
    ? `rgba(18, 20, 28, ${Math.min(0.92, alpha + 0.12).toFixed(2)})`
    : `rgba(255, 255, 255, ${Math.min(0.94, alpha + 0.14).toFixed(2)})`;
  const rimAlpha = Number((spec * (isDark ? 0.34 : 0.68) + 0.08).toFixed(2));
  const rimColor = isDark ? `rgba(255, 255, 255, ${rimAlpha})` : `rgba(255, 255, 255, ${Math.min(0.9, rimAlpha + 0.15).toFixed(2)})`;

  const sheenBg = cfg.mode === 'liquid'
    ? `linear-gradient(135deg, rgba(255, 255, 255, ${(spec * (isDark ? 0.22 : 0.48)).toFixed(3)}) 0%, rgba(255, 255, 255, ${(spec * 0.03).toFixed(3)}) 46%, rgba(255, 255, 255, ${(spec * (isDark ? 0.1 : 0.22)).toFixed(3)}) 100%)`
    : `linear-gradient(180deg, rgba(255, 255, 255, ${(spec * (isDark ? 0.12 : 0.28)).toFixed(3)}) 0%, rgba(255, 255, 255, 0) 60%)`;

  const inTop = (spec * (isDark ? 0.38 : 0.78)).toFixed(3);
  const inBot = (spec * (isDark ? 0.1 : 0.24)).toFixed(3);
  const shadowExpr = cfg.mode === 'liquid'
    ? `inset 0 1px 1px rgba(255, 255, 255, ${inTop}), inset 0 -1px 1px rgba(255, 255, 255, ${inBot}), 0 8px 24px rgba(0, 0, 0, ${isDark ? '0.26' : '0.10'})`
    : `inset 0 0.5px 0 rgba(255, 255, 255, ${inTop}), 0 4px 14px rgba(0, 0, 0, ${isDark ? '0.18' : '0.07'})`;

  const filterExpr = cfg.blur > 0
    ? `blur(${cfg.blur}px) saturate(${cfg.mode === 'liquid' ? 165 : 130}%)`
    : 'none';

  const rules: string[] = [];

  if (cfg.pierceBg) {
    rules.push(
      `html body #sheld, html body #chat, html body #form_sheld { background: transparent !important; background-color: transparent !important; background-image: none !important; }`,
      `html body #bg1, html body #bg_custom { display: block !important; visibility: visible !important; opacity: 1 !important; pointer-events: none !important; }`,
    );
  }

  if (cfg.ambientMesh) {
    const seedRgb = hexToRgb(cfg.seedColor);
    const seedHsl = rgbToHsl(seedRgb.r, seedRgb.g, seedRgb.b);
    const c1 = hslToRgb((seedHsl.h + 12) % 360, Math.max(42, seedHsl.s), isDark ? 26 : 84);
    const c2 = hslToRgb((seedHsl.h + 145) % 360, Math.max(36, seedHsl.s * 0.9), isDark ? 22 : 86);
    const c3 = hslToRgb((seedHsl.h + 255) % 360, Math.max(38, seedHsl.s * 0.92), isDark ? 20 : 88);
    const baseHex = isDark ? '#11131a' : '#f4f3ef';
    const orbA = isDark ? 0.52 : 0.64;
    rules.push(
      `html body { background-color: ${baseHex} !important; background-image: radial-gradient(circle at 16% 18%, rgba(${c1.r}, ${c1.g}, ${c1.b}, ${orbA}) 0%, transparent 54%), radial-gradient(circle at 84% 26%, rgba(${c2.r}, ${c2.g}, ${c2.b}, ${(orbA * 0.9).toFixed(2)}) 0%, transparent 52%), radial-gradient(circle at 46% 84%, rgba(${c3.r}, ${c3.g}, ${c3.b}, ${(orbA * 0.85).toFixed(2)}) 0%, transparent 58%) !important; background-attachment: fixed !important; }`,
    );
  }

  if (cfg.scopeMessages) {
    const M = 'html body #chat .mes:not(.smallSysMes):not([hidden]):not([style*="display: none"]):not([style*="display:none"])';
    rules.push(
      `${M} { flex: 0 0 auto !important; background-color: ${surfaceBg} !important; background-image: ${sheenBg} !important; backdrop-filter: ${filterExpr} !important; -webkit-backdrop-filter: ${filterExpr} !important; border: 1px solid ${rimColor} !important; border-radius: ${cfg.radius}px !important; box-shadow: ${shadowExpr} !important; margin-bottom: 12px !important; padding: 14px 16px 12px 16px !important; }`,
      `${M}[is_user="true"] { background-color: ${userSurfaceBg} !important; }`,
      `${M} > .mes_block { background: transparent !important; background-image: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`,
    );
  }

  if (cfg.scopeInput) {
    rules.push(
      `html body #send_form { background-color: ${barBg} !important; background-image: ${sheenBg} !important; backdrop-filter: ${filterExpr} !important; -webkit-backdrop-filter: ${filterExpr} !important; border: 1px solid ${rimColor} !important; border-radius: ${Math.min(24, cfg.radius + 2)}px !important; box-shadow: ${shadowExpr} !important; }`,
      `html body #send_textarea { background: transparent !important; border-color: transparent !important; }`,
    );
  }

  if (cfg.scopeQr) {
    const qrBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.58)';
    rules.push(
      `html body #qr--bar .qr--button { background-color: ${qrBg} !important; backdrop-filter: blur(${Math.max(6, Math.round(cfg.blur * 0.6))}px) !important; -webkit-backdrop-filter: blur(${Math.max(6, Math.round(cfg.blur * 0.6))}px) !important; border: 1px solid ${rimColor} !important; border-radius: 999px !important; }`,
    );
  }

  if (cfg.scopePopups) {
    rules.push(
      `html body .popup, html body .drawer-content.openDrawer { background-color: ${barBg} !important; background-image: ${sheenBg} !important; backdrop-filter: ${filterExpr} !important; -webkit-backdrop-filter: ${filterExpr} !important; border: 1px solid ${rimColor} !important; box-shadow: ${shadowExpr} !important; }`,
    );
  }

  return rules.join('\n');
}

/* ============================================================================
 * 第三方美化 CSS 写死色彩扫描与色相旋转 / 单色替换
 * ============================================================================ */

export interface ScannedHardcodedColor {
  /** 归一化 6 位小写 hex，如 #f4a2b8 */
  hex: string;
  /** 出现次数 */
  count: number;
  /** 归属界面区域标签 */
  category: string;
  /** 是否高饱和可随色相旋转（纯黑白灰饱和度极低，色相旋转时默认跳过保可读性） */
  chromatic: boolean;
}

interface ParsedRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const COLOR_TOKEN_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*[\d.]+\s*[,\s]\s*[\d.]+\s*[,\s]\s*[\d.]+(?:\s*[,/]\s*[\d.]+%?)?\s*\)|hsla?\(\s*[\d.+-]+(?:deg)?\s*[,\s]\s*[\d.]+%\s*[,\s]\s*[\d.]+%(?:\s*[,/]\s*[\d.]+%?)?\s*\)/gi;

function parseCssColorToken(raw: string): ParsedRgba | null {
  const s = raw.trim();
  if (s.startsWith('#')) {
    const code = s.slice(1);
    if (code.length === 3 || code.length === 4) {
      const r = parseInt(code[0] + code[0], 16);
      const g = parseInt(code[1] + code[1], 16);
      const b = parseInt(code[2] + code[2], 16);
      const a = code.length === 4 ? parseInt(code[3] + code[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    if (code.length === 6 || code.length === 8) {
      const r = parseInt(code.slice(0, 2), 16);
      const g = parseInt(code.slice(2, 4), 16);
      const b = parseInt(code.slice(4, 6), 16);
      const a = code.length === 8 ? parseInt(code.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
    return null;
  }
  const rgbM = s.match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i);
  if (rgbM) {
    let a = 1;
    if (rgbM[4] !== undefined) a = rgbM[5] === '%' ? parseFloat(rgbM[4]) / 100 : parseFloat(rgbM[4]);
    return {
      r: clamp(Math.round(parseFloat(rgbM[1])), 0, 255, 0),
      g: clamp(Math.round(parseFloat(rgbM[2])), 0, 255, 0),
      b: clamp(Math.round(parseFloat(rgbM[3])), 0, 255, 0),
      a: clamp(a, 0, 1, 1),
    };
  }
  const hslM = s.match(/^hsla?\(\s*([\d.+-]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i);
  if (hslM) {
    let a = 1;
    if (hslM[4] !== undefined) a = hslM[5] === '%' ? parseFloat(hslM[4]) / 100 : parseFloat(hslM[4]);
    const rgb = hslToRgb(parseFloat(hslM[1]), parseFloat(hslM[2]), parseFloat(hslM[3]));
    return { ...rgb, a: clamp(a, 0, 1, 1) };
  }
  return null;
}

function formatRgbaPreservingAlpha(r: number, g: number, b: number, a: number): string {
  if (a >= 0.995) return rgbToHex(r, g, b);
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Number(a.toFixed(3))})`;
}

function maskCssUrls(css: string): { masked: string; urls: string[] } {
  const urls: string[] = [];
  const masked = css.replace(/url\(\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^)]*)\s*\)/gi, (m) => {
    const idx = urls.length;
    urls.push(m);
    return `__STM_URL_${idx}__`;
  });
  return { masked, urls };
}

function unmaskCssUrls(masked: string, urls: string[]): string {
  return masked.replace(/__STM_URL_(\d+)__/g, (_, i) => urls[Number(i)] ?? '');
}

function classifySelectorCategory(sel: string): string {
  const s = sel.toLowerCase();
  if (/send_textarea|send_form|form_sheld|qr--/.test(s)) return '输入与快捷栏';
  if (/mesavatar|avatar/.test(s)) return '头像与立绘框';
  if (/\.mes\b|mes_text|mes_block|ch_name|quote/.test(s)) return '消息与正文';
  if (/top-bar|top-settings|drawer/.test(s)) return '顶栏与抽屉';
  return '全局与装饰';
}

function findBlockSelector(cleanCss: string, pos: number): string {
  const brace = cleanCss.lastIndexOf('{', pos);
  if (brace < 0) return ':root';
  let i = brace - 1;
  while (i >= 0 && cleanCss[i] !== '}' && cleanCss[i] !== '{' && cleanCss[i] !== ';') i--;
  return cleanCss.slice(i + 1, brace).replace(/\s+/g, ' ').trim();
}

export function scanCssHardcodedColors(rawCss: string): ScannedHardcodedColor[] {
  const noComments = String(rawCss ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  const { masked } = maskCssUrls(noComments);
  const map = new Map<string, ScannedHardcodedColor>();

  let m: RegExpExecArray | null;
  COLOR_TOKEN_RE.lastIndex = 0;
  while ((m = COLOR_TOKEN_RE.exec(masked)) !== null) {
    const parsed = parseCssColorToken(m[0]);
    if (!parsed) continue;
    const hex = rgbToHex(parsed.r, parsed.g, parsed.b);
    const hsl = rgbToHsl(parsed.r, parsed.g, parsed.b);
    const chromatic = hsl.s >= 6 && hsl.l >= 4 && hsl.l <= 96;
    const existing = map.get(hex);
    if (existing) {
      existing.count += 1;
    } else {
      const sel = findBlockSelector(masked, m.index);
      map.set(hex, {
        hex,
        count: 1,
        category: classifySelectorCategory(sel),
        chromatic,
      });
    }
  }

  return [...map.values()].sort((a, b) => {
    if (a.chromatic !== b.chromatic) return a.chromatic ? -1 : 1;
    return b.count - a.count;
  });
}

export function rewriteCssHardcodedColors(
  rawCss: string,
  opts: { hueShift?: number; colorMap?: Record<string, string> },
): string {
  const hueShift = Number(opts.hueShift || 0);
  const colorMap = opts.colorMap ?? {};
  const normalizedMap = new Map<string, { r: number; g: number; b: number }>();
  for (const [origHex, targetHex] of Object.entries(colorMap)) {
    if (!targetHex) continue;
    const parsedTarget = parseCssColorToken(targetHex);
    if (parsedTarget) normalizedMap.set(origHex.toLowerCase(), parsedTarget);
  }
  if (hueShift === 0 && normalizedMap.size === 0) return rawCss;

  const { masked, urls } = maskCssUrls(String(rawCss ?? ''));
  const rewritten = masked.replace(COLOR_TOKEN_RE, (token) => {
    const parsed = parseCssColorToken(token);
    if (!parsed) return token;
    const key = rgbToHex(parsed.r, parsed.g, parsed.b).toLowerCase();
    const mapped = normalizedMap.get(key);
    if (mapped) {
      return formatRgbaPreservingAlpha(mapped.r, mapped.g, mapped.b, parsed.a);
    }
    if (hueShift !== 0) {
      const hsl = rgbToHsl(parsed.r, parsed.g, parsed.b);
      if (hsl.s >= 6 && hsl.l >= 4 && hsl.l <= 96) {
        const shifted = hslToRgb(hsl.h + hueShift, hsl.s, hsl.l);
        return formatRgbaPreservingAlpha(shifted.r, shifted.g, shifted.b, parsed.a);
      }
    }
    return token;
  });

  return unmaskCssUrls(rewritten, urls);
}
