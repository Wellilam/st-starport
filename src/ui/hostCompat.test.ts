import { describe, expect, it } from 'vitest';
import { dismissBlockingHostOverlays } from './hostCompat';

interface MockEl {
  id: string;
  hidden: boolean;
  style: { display: string; visibility: string; pointerEvents: string };
  classList: { contains: (c: string) => boolean };
  clicked: number;
  click: () => void;
  getClientRects: () => { width: number; height: number }[];
}

function makeMockEl(opts: { id?: string; classes?: string[]; visible?: boolean } = {}): MockEl {
  const cls = new Set(opts.classes ?? []);
  const visible = opts.visible ?? true;
  const el: MockEl = {
    id: opts.id ?? '',
    hidden: !visible,
    style: { display: visible ? 'block' : 'none', visibility: 'visible', pointerEvents: 'auto' },
    classList: { contains: (c: string) => cls.has(c) },
    clicked: 0,
    click() { el.clicked += 1; },
    getClientRects: () => (visible ? [{ width: 40, height: 40 }] : []),
  };
  return el;
}

describe('dismissBlockingHostOverlays (Luker / Claude Web 2.0 compatibility)', () => {
  it('closes Claude Web 2.0 settings modal (.cw-v4-close) and hides #extensionsMenu when opening from settings', () => {
    const wandMenu = makeMockEl({ id: 'extensionsMenu' });
    const cwClose = makeMockEl();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    const prevCs = globalThis.getComputedStyle;
    try {
      (globalThis as Record<string, unknown>).window = { innerWidth: 1280 };
      (globalThis as Record<string, unknown>).getComputedStyle = (el: MockEl) => el.style;
      (globalThis as Record<string, unknown>).document = {
        documentElement: { hasAttribute: (k: string) => k === 'data-cw-v4-settings' },
        body: { hasAttribute: () => false },
        getElementById: (id: string) => (id === 'extensionsMenu' ? wandMenu : null),
        querySelector: (sel: string) => (sel === '.cw-v4-shell:not([hidden]) .cw-v4-close' ? cwClose : null),
      };

      dismissBlockingHostOverlays({ fromSettings: true });
      expect(wandMenu.style.display).toBe('none');
      expect(cwClose.clicked).toBe(1);
    } finally {
      (globalThis as Record<string, unknown>).document = prevDoc;
      (globalThis as Record<string, unknown>).window = prevWin;
      (globalThis as Record<string, unknown>).getComputedStyle = prevCs;
    }
  });

  it('closes vanilla ST #rm_extensions_block drawer on narrow mobile screens and closes mobile push scrim', () => {
    const extPanel = makeMockEl({ id: 'rm_extensions_block', classes: ['openDrawer'] });
    const extToggle = makeMockEl();
    const scrim = makeMockEl();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    const prevCs = globalThis.getComputedStyle;
    try {
      (globalThis as Record<string, unknown>).window = { innerWidth: 390 };
      (globalThis as Record<string, unknown>).getComputedStyle = (el: MockEl) => el.style;
      (globalThis as Record<string, unknown>).document = {
        documentElement: { hasAttribute: () => false },
        body: { hasAttribute: (k: string) => k === 'data-clawd-menu' },
        getElementById: (id: string) => (id === 'rm_extensions_block' ? extPanel : null),
        querySelector: (sel: string) => {
          if (sel === '.clawd-mobile-scrim') return scrim;
          if (sel === '#extensions-settings-button > .drawer-toggle') return extToggle;
          return null;
        },
      };

      dismissBlockingHostOverlays();
      expect(scrim.clicked).toBe(1);
      expect(extToggle.clicked).toBe(1);
    } finally {
      (globalThis as Record<string, unknown>).document = prevDoc;
      (globalThis as Record<string, unknown>).window = prevWin;
      (globalThis as Record<string, unknown>).getComputedStyle = prevCs;
    }
  });
});
