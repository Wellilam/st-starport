import { describe, expect, it } from 'vitest';
import {
  buildMaterialLabCss,
  DEFAULT_MATERIAL_LAB,
  MATERIAL_LAB_PRESETS,
  normalizeMaterialLabConfig,
  rewriteCssHardcodedColors,
  scanCssHardcodedColors,
} from './materialLab';

describe('materialLab & hardcoded CSS color engine', () => {
  it('builds liquid glass, frosted mist, pierceBg, and aurora mesh CSS safely without flex shrink', () => {
    expect(buildMaterialLabCss(DEFAULT_MATERIAL_LAB)).toBe('');

    const auroraPreset = MATERIAL_LAB_PRESETS.find((p) => p.id === 'aurora-crystal')!;
    const cfg = normalizeMaterialLabConfig({ ...DEFAULT_MATERIAL_LAB, ...auroraPreset.patch });
    const css = buildMaterialLabCss(cfg, false);

    expect(css).toContain('flex: 0 0 auto !important;');
    expect(css).toContain('backdrop-filter: blur(20px)');
    expect(css).toContain('#sheld');
    expect(css).toContain('html body { background-color:');
    expect(css).toContain('radial-gradient');
  });

  it('scans hardcoded CSS colors while masking url(...) and categorizing selectors', () => {
    const sampleCss = `
      /* #ff0000 in comment should be ignored */
      #chat { background-image: url("https://cdn.example.com/bg_#123456.png"); }
      .mes_block { background: rgba(244, 162, 184, 0.35); color: #ffffff; border-color: #f4a2b8; }
      #send_textarea { border: 1px solid hsl(220, 80%, 60%); }
    `;
    const scanned = scanCssHardcodedColors(sampleCss);
    const hexes = scanned.map((s) => s.hex);
    expect(hexes).not.toContain('#ff0000');
    expect(hexes).not.toContain('#123456');
    expect(hexes).toContain('#f4a2b8');
    expect(hexes).toContain('#ffffff');

    const pink = scanned.find((s) => s.hex === '#f4a2b8')!;
    expect(pink.count).toBe(2);
    expect(pink.chromatic).toBe(true);
    expect(pink.category).toBe('消息与正文');

    const white = scanned.find((s) => s.hex === '#ffffff')!;
    expect(white.chromatic).toBe(false);
  });

  it('rotates chromatic hues while preserving alpha channels, urls, and neutral grays/whites', () => {
    const sampleCss = `
      #chat { background: url("https://img.example.com/#abcdef.webp"); }
      .mes { background: rgba(240, 100, 140, 0.42); color: #f5f5f5; border: 1px solid #3366cc; }
    `;
    const shifted = rewriteCssHardcodedColors(sampleCss, {
      hueShift: 120,
      colorMap: { '#3366cc': '#e6a23c' },
    });
    expect(shifted).toContain('url("https://img.example.com/#abcdef.webp")');
    expect(shifted).toContain('#f5f5f5');
    expect(shifted).toContain('#e6a23c');
    expect(shifted).toMatch(/rgba\(\d+, \d+, \d+, 0\.42\)/);
    expect(shifted).not.toContain('rgba(240, 100, 140, 0.42)');
  });
});
