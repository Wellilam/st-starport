export interface ScannedCssImage {
  url: string;
  selector: string;
  label: string;
}

export interface ScannedDecorText {
  selector: string;
  origText: string;
  label: string;
}

export interface TypographyConfig {
  fontSize: number;      // 0 = unset, else 12..26 px
  lineHeight: number;    // 0 = unset, else 1.2..2.4
  paraGap: number;       // -1 = unset, else 0..2.0 em
  letterSpacing: number; // -99 = unset, else -0.5..3 px
  fontFamily: string;
  scope: 'chat' | 'all';
}

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  fontSize: 0,
  lineHeight: 0,
  paraGap: -1,
  letterSpacing: -99,
  fontFamily: '',
  scope: 'chat',
};

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function findSelectorBefore(css: string, bracePos: number): string {
  let i = bracePos - 1;
  while (i >= 0 && css[i] !== '}' && css[i] !== '{' && css[i] !== ';') i--;
  return css.slice(i + 1, bracePos).replace(/\s+/g, ' ').trim();
}

function friendlySelectorLabel(sel: string): string {
  const s = sel.toLowerCase();
  if (s.includes('#chat') && s.includes('mes')) return '聊天气泡 / 消息区';
  if (s.includes('#chat')) return '聊天主视窗';
  if (s.includes('avatar')) return '头像框装饰';
  if (s.includes('send_form') || s.includes('send_textarea')) return '底部输入栏';
  if (s.includes('top-bar') || s.includes('top-settings')) return '顶部栏装饰';
  if (s.includes('qr') || s.includes('quick')) return '快捷回复栏';
  if (s.includes('body') || s.includes('bg')) return '全局背景层';
  return sel.length > 42 ? `${sel.slice(0, 42)}…` : (sel || '全局样式');
}

export function scanCssImages(rawCss: string): ScannedCssImage[] {
  const clean = stripComments(String(rawCss ?? ''));
  const seen = new Set<string>();
  const out: ScannedCssImage[] = [];

  const re = /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"'\s]+))\s*\)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const u = (m[1] || m[2] || m[3] || '').trim();
    if (!u || seen.has(u)) continue;
    // 跳过字体文件与内联极小矢量图标
    if (/\.(?:woff2?|ttf|otf|eot)(?:[?#]|$)/i.test(u)) continue;
    if (/^data:application\/font/i.test(u) || /^data:font\//i.test(u)) continue;
    if (/^data:image\/svg\+xml/i.test(u) && u.length < 400) continue;

    const braceIdx = clean.lastIndexOf('{', m.index);
    const selector = braceIdx >= 0 ? findSelectorBefore(clean, braceIdx) : ':root';
    if (/@font-face/i.test(selector)) continue;

    seen.add(u);
    out.push({
      url: u,
      selector,
      label: friendlySelectorLabel(selector),
    });
  }
  return out;
}

function unescapeCssText(str: string): string {
  return str
    .replace(/\\n|\\a\s?/gi, '\n')
    .replace(/\\(["'\\])/g, '$1');
}

export function escapeCssString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, '\\A ');
}

function isMeaningfulDecorString(val: string): boolean {
  const t = val.trim();
  if (!t || t.length < 1) return false;
  // 排除纯私有区图标码点（FontAwesome \fxxx）或单个无意义空白/符号
  if (/^(?:\\[0-9a-fA-F]{4}\s*)+$/.test(t)) return false;
  for (const ch of t) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0xe000 && code <= 0xf8ff) return false;
  }
  return true;
}

export function scanCssDecorTexts(rawCss: string): ScannedDecorText[] {
  const clean = stripComments(String(rawCss ?? ''));
  const seenSel = new Set<string>();
  const out: ScannedDecorText[] = [];

  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let bm: RegExpExecArray | null;
  while ((bm = blockRe.exec(clean)) !== null) {
    const selector = bm[1].replace(/\s+/g, ' ').trim();
    const body = bm[2];
    if (!selector || selector.startsWith('@') || seenSel.has(selector)) continue;

    const cm = body.match(/(?:^|;)\s*content\s*:\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')/i);
    if (!cm) continue;
    const rawStr = cm[1] ?? cm[2] ?? '';
    if (!isMeaningfulDecorString(rawStr)) continue;
    const origText = unescapeCssText(rawStr);
    if (!origText.trim()) continue;

    seenSel.add(selector);
    out.push({
      selector,
      origText,
      label: friendlySelectorLabel(selector),
    });
  }
  return out;
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

function hexToHue(hex: string): number {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return 215;
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 215;
  const d = max - min;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return Math.round(h);
}

export interface HarmonyPalette {
  blurTint: string;
  chatTint: string;
  mainText: string;
  italicsText: string;
  quoteText: string;
}

export function generateHarmonyPalette(seedHex: string, mode: 'light' | 'dark'): HarmonyPalette {
  const h = hexToHue(seedHex);
  const quoteHue = (h + 24) % 360;
  if (mode === 'light') {
    return {
      blurTint: hslToHex(h, 22, 95),
      chatTint: hslToHex(h, 18, 97),
      mainText: hslToHex(h, 24, 18),
      italicsText: hslToHex(h, 18, 44),
      quoteText: hslToHex(quoteHue, 52, 34),
    };
  }
  return {
    blurTint: hslToHex(h, 24, 11),
    chatTint: hslToHex(h, 20, 14),
    mainText: hslToHex(h, 18, 90),
    italicsText: hslToHex(h, 16, 65),
    quoteText: hslToHex(quoteHue, 58, 74),
  };
}

export function buildTypographyCss(cfg: TypographyConfig): string {
  const rules: string[] = [];
  if (cfg.fontFamily.trim()) {
    const fam = cfg.fontFamily.replace(/[;{}]/g, '').trim();
    if (cfg.scope === 'all') {
      rules.push(`body, #chat .mes_text, #send_textarea { font-family: "${fam}", system-ui, sans-serif !important; }`);
    } else {
      rules.push(`#chat .mes_text, #chat .mes_text p, #send_textarea { font-family: "${fam}", system-ui, sans-serif !important; }`);
    }
  }
  const typoDecls: string[] = [];
  if (cfg.fontSize >= 12) typoDecls.push(`font-size: ${cfg.fontSize}px !important;`);
  if (cfg.lineHeight >= 1.1) typoDecls.push(`line-height: ${cfg.lineHeight} !important;`);
  if (cfg.letterSpacing > -10) typoDecls.push(`letter-spacing: ${cfg.letterSpacing}px !important;`);
  if (typoDecls.length) {
    rules.push(`#chat .mes_text, #chat .mes_text p, #chat .mes_text li { ${typoDecls.join(' ')} }`);
  }
  if (cfg.paraGap >= 0) {
    rules.push(`#chat .mes_text p + p { margin-top: ${cfg.paraGap}em !important; }`);
    rules.push(`#chat .mes_text p { margin-bottom: ${cfg.paraGap}em !important; }`);
  }
  return rules.join('\n');
}
