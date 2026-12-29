import { expect, it } from 'vitest';

declare const __STN_NATIVE_CSS__: string;

// Native chat disables the full extension sheet. Check the actual native bundle.
it('原生酒馆保留待画卡片的单行布局、窄屏规则和编辑区', () => {
  const css = __STN_NATIVE_CSS__;
  expect(css).toMatch(/\.stm-story-draft \.stm-draft-heading\{[^}]*display:flex/);
  expect(css).toMatch(/\.stm-story-draft \.stm-draft-editor\{[^}]*display:grid/);
  expect(css).toMatch(/@container[^{}]*228px[^{}]*\{\.stm-story-draft \.stm-draft-prefix/);
});
