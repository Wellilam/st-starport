import { describe, expect, it } from 'vitest';
import {
  buildTypographyCss,
  DEFAULT_TYPOGRAPHY,
  generateHarmonyPalette,
  scanCssDecorTexts,
  scanCssImages,
} from './themeCssScan';

describe('themeCssScan utilities', () => {
  it('scans theme background images while skipping @font-face urls', () => {
    const css = `
      @font-face { font-family: "MyFont"; src: url("https://cdn.example.com/font.woff2"); }
      #chat { background-image: url("https://img.example.com/paper.webp"); }
      .mes_block::after { background: url('https://img.example.com/stamp.png'); }
    `;
    const imgs = scanCssImages(css);
    expect(imgs.map((x) => x.url)).toEqual([
      'https://img.example.com/paper.webp',
      'https://img.example.com/stamp.png',
    ]);
  });

  it('scans decorative CSS content strings while ignoring FontAwesome PUA codepoints', () => {
    const css = `
      .icon::before { content: "\\f007"; }
      #chat::before { content: "Moonlight Study · 月色书房"; }
      .empty::after { content: ""; }
    `;
    const texts = scanCssDecorTexts(css);
    expect(texts).toHaveLength(1);
    expect(texts[0].origText).toBe('Moonlight Study · 月色书房');
  });

  it('generates light and dark harmony palettes and builds typography CSS', () => {
    const light = generateHarmonyPalette('#5b8def', 'light');
    const dark = generateHarmonyPalette('#5b8def', 'dark');
    expect(light.blurTint).toMatch(/^#[0-9a-f]{6}$/);
    expect(dark.mainText).toMatch(/^#[0-9a-f]{6}$/);

    const css = buildTypographyCss({
      ...DEFAULT_TYPOGRAPHY,
      fontSize: 16,
      lineHeight: 1.85,
      paraGap: 0.8,
      letterSpacing: 0.5,
      fontFamily: 'LXGW WenKai',
    });
    expect(css).toContain('font-size: 16px !important;');
    expect(css).toContain('line-height: 1.85 !important;');
    expect(css).toContain('LXGW WenKai');
  });
});
