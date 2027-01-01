import { afterEach, describe, expect, it, vi } from 'vitest';
import { shellActive } from '../ui/views';

const loadText = async (relFromTestDir: string): Promise<string> => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  return fs.readFileSync(new URL(relFromTestDir, import.meta.url), 'utf8');
};

describe('built-in look toggle in theme library and theme shop', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.doUnmock('./look');
    vi.doUnmock('./cardLook');
    vi.doUnmock('../shell/Shell');
    vi.doUnmock('../tools/studio/themeStudio');
    vi.doUnmock('../st/st');
    vi.resetModules();
    shellActive.value = false;
  });

  it('exposes the built-in look toggle, seals paused panels, and clears avatar flags while paused', async () => {
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const shopTsx = await loadText('../ui/pages/ThemeShop.tsx');
    const searchTs = await loadText('../core/globalSearch.ts');
    const studioTs = await loadText('../tools/studio/themeStudio.ts');

    expect(toolboxTsx).toContain('setLook,');
    expect(toolboxTsx).toContain("const externalSub = !cur");
    expect(toolboxTsx).toContain("'外部 / 脚本美化'");
    expect(toolboxTsx).toContain('label={LOOK_NAME}');
    expect(toolboxTsx).toContain('if (on) void useBuiltInLook(lookId.value);');
    expect(toolboxTsx).toContain('else setLook(false);');
    expect(toolboxTsx).toContain('pauseAvatars.value ? (');
    expect(toolboxTsx).toContain('pauseThoughts.value ? (');
    expect(toolboxTsx).toContain('仍在此主题启用星港头像款式');
    expect(toolboxTsx).toContain('仍在此主题启用星港思维链美化');

    expect(shopTsx).toContain('shellOn.value && !paperLayout.value');
    expect(shopTsx).toContain('label={LOOK_NAME}');
    expect(shopTsx).toContain('if (on) void useBuiltInLook(lookId.value);');
    expect(shopTsx).toContain('else setLook(false);');

    expect(searchTs).toContain('关闭内置美化 外部美化 脚本主题');
    expect(studioTs).toContain(
      "if (pauseAvatars.value) return {...cfg,mode:'off' as const,showDate:false,alwaysSmall:false,autoFitExternal:false,externalScale:100,focusY:50};",
    );
  });

  it('keeps the three-column shell active when disabling the built-in look and bumps themeTick on external surface updates', async () => {
    vi.useFakeTimers();
    const classSet = new Set<string>();
    const vars = new Map<string, string>([
      ['--SmartThemeBodyColor', 'rgb(30, 30, 30)'],
      ['--SmartThemeBlurTintColor', 'rgba(245, 245, 245, 0.95)'],
    ]);
    const dataset: Record<string, string> = {};
    const observerRef: { cb: (() => void) | null } = { cb: null };

    const root = {
      dataset,
      classList: {
        toggle: (name: string, force?: boolean) => {
          const next = force ?? !classSet.has(name);
          if (next) classSet.add(name);
          else classSet.delete(name);
          return next;
        },
        contains: (name: string) => classSet.has(name),
      },
      style: {
        getPropertyValue: (k: string) => vars.get(k) ?? '',
        setProperty: (k: string, v: string) => { vars.set(k, v); },
        removeProperty: (k: string) => { vars.delete(k); },
      },
    };
    const body = {
      classList: {
        toggle: () => false,
      },
    };
    const fakeSettings: Record<string, unknown> = { look: true, lookId: 'seasalt' };

    vi.stubGlobal('document', {
      documentElement: root,
      body,
      getElementById: () => null,
      createElement: () => ({ style: { color: '', setProperty() {} }, remove() {} }),
    });
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    vi.stubGlobal('getComputedStyle', () => root.style);
    vi.stubGlobal('MutationObserver', class {
      constructor(cb: () => void) { observerRef.cb = cb; }
      observe() {}
      disconnect() {}
    });

    vi.doMock('../st/st', () => ({
      ctx: () => ({ powerUserSettings: { theme: 'External Script Theme' } }),
      settings: () => fakeSettings,
      saveSettings: vi.fn(),
      toast: vi.fn(),
      escHtml: (s: string) => s,
    }));

    const { applyLook, lookOn, lookShown, setLook, themeTick, watchSurface } = await import('./look');
    const { shellActive: activeShell } = await import('../ui/views');

    activeShell.value = true;
    applyLook();
    expect(lookOn.value).toBe(true);
    expect(lookShown()).toBe(true);
    expect(classSet.has('stn-look')).toBe(true);

    const tickBeforeToggle = themeTick.value;
    setLook(false);
    expect(fakeSettings.look).toBe(false);
    expect(activeShell.value).toBe(true);
    expect(lookOn.value).toBe(false);
    expect(lookShown()).toBe(false);
    expect(classSet.has('stn-look')).toBe(false);
    expect(themeTick.value).toBe(tickBeforeToggle + 1);

    watchSurface();
    const tickBeforeSurface = themeTick.value;
    vars.set('--SmartThemeBodyColor', 'rgb(90, 46, 53)');
    vars.set('--SmartThemeBlurTintColor', 'rgba(253, 231, 235, 0.92)');
    observerRef.cb?.();
    expect(themeTick.value).toBe(tickBeforeSurface + 1);

    vi.advanceTimersByTime(120);
    expect(vars.get('--stm-surface-1')).toBe('rgb(253, 233, 237)');
    expect(vars.get('--stm-ink-1')).toBe('rgb(90, 46, 53)');
    expect(dataset.stmSurface).toBe('light');
  });

  it('pauses avatars and thoughts for non-JSON script and native themes when built-in look is off', async () => {
    const { signal } = await import('@preact/signals');
    const themeName = signal('Dark V 1.0');
    const builtIn = signal(false);
    const on = signal(true);
    const prefs: { pauseExternalAvatar?: boolean; pauseExternalThought?: boolean } = {};
    const applyAvatar = vi.fn();
    const thoughtEvents: string[] = [];

    let selectedOption: { value: string; dataset: { themeSource?: string; themeName?: string } } = {
      value: 'Dark V 1.0',
      dataset: { themeSource: 'builtin', themeName: 'Dark V 1.0' },
    };

    const chatEl = {
      dispatchEvent: (ev: Event) => {
        thoughtEvents.push(ev.type);
        return true;
      },
    };

    vi.stubGlobal('document', {
      documentElement: { dataset: {} },
      querySelector: (sel: string) => (sel === '#themes' ? { selectedOptions: [selectedOption] } : null),
      getElementById: (id: string) => (id === 'chat' ? chatEl : null),
      body: { classList: { contains: () => on.value } },
    });
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '' }));

    vi.doMock('./look', () => ({
      lookShown: () => builtIn.value,
      currentStTheme: () => themeName.value,
      themeTick: signal(0),
      stThemeHasCss: () => false,
    }));
    vi.doMock('./cardLook', () => ({ appliedCardTheme: signal(null) }));
    vi.doMock('../shell/Shell', () => ({ shellOn: on }));
    vi.doMock('../tools/studio/themeStudio', () => ({ applyBigAvatarToDom: () => applyAvatar() }));
    vi.doMock('../st/st', () => ({ ctx: () => ({ eventTypes: {} }), settings: () => prefs }));

    const { installStorePolicy } = await import('./installStorePolicy');
    const { pauseAvatars, pauseThoughts, policyTick } = await import('./storePolicy');

    const dispose = installStorePolicy();
    try {
      // (a) Native builtin theme with built-in look turned off and no custom_css
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([true, true]);
      expect(applyAvatar).toHaveBeenCalledTimes(1);
      expect(thoughtEvents).toEqual(['stm-thought-apply']);

      // (b) Script-injected option without dataset.themeSource and no custom_css
      selectedOption = { value: 'Script Injected Theme', dataset: {} };
      themeName.value = 'Script Injected Theme';
      policyTick.value++;
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([true, true]);

      // Individual opt-in overrides work independently
      prefs.pauseExternalAvatar = false;
      policyTick.value++;
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([false, true]);
      expect(applyAvatar).toHaveBeenCalledTimes(2);

      prefs.pauseExternalThought = false;
      policyTick.value++;
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([false, false]);
      expect(thoughtEvents).toEqual(['stm-thought-apply', 'stm-thought-apply']);

      // Turning preferences back on pauses them again
      prefs.pauseExternalAvatar = true;
      prefs.pauseExternalThought = true;
      policyTick.value++;
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([true, true]);

      // Re-enabling built-in look clears both pauses while keeping saved preferences intact
      builtIn.value = true;
      expect([pauseAvatars.value, pauseThoughts.value]).toEqual([false, false]);
      expect(prefs).toEqual({ pauseExternalAvatar: true, pauseExternalThought: true });
    } finally {
      dispose();
    }
  });

  it('strips data-stm-fold, data-busy, and injected thought headers when pauseThoughts flips true even with saved thoughtOptions', async () => {
    class FakeElement {
      tagName: string;
      className = '';
      dataset: Record<string, string> = {};
      attrs = new Map<string, string>();
      children: FakeElement[] = [];
      parent: FakeElement | null = null;
      innerHTML = '';
      textContent = '';

      constructor(tagName: string) {
        this.tagName = tagName;
      }
      classList = {
        add: (...names: string[]) => {
          const cur = new Set(this.className.split(/\s+/).filter(Boolean));
          for (const n of names) cur.add(n);
          this.className = [...cur].join(' ');
        },
        remove: (...names: string[]) => {
          const cur = new Set(this.className.split(/\s+/).filter(Boolean));
          for (const n of names) cur.delete(n);
          this.className = [...cur].join(' ');
        },
        contains: (name: string) => this.className.split(/\s+/).filter(Boolean).includes(name),
      };
      append(...nodes: FakeElement[]) {
        for (const n of nodes) {
          n.parent = this;
          this.children.push(n);
        }
      }
      remove() {
        if (!this.parent) return;
        this.parent.children = this.parent.children.filter((c) => c !== this);
        this.parent = null;
      }
      replaceChildren() {
        for (const c of this.children) c.parent = null;
        this.children = [];
      }
      getAttribute(name: string): string | null {
        if (name.startsWith('data-')) {
          const key = name.slice(5).replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
          return key in this.dataset ? this.dataset[key] : (this.attrs.get(name) ?? null);
        }
        return this.attrs.get(name) ?? null;
      }
      setAttribute(name: string, val: string) {
        if (name.startsWith('data-')) {
          const key = name.slice(5).replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
          this.dataset[key] = val;
        }
        this.attrs.set(name, val);
      }
      removeAttribute(name: string) {
        if (name.startsWith('data-')) {
          const key = name.slice(5).replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
          delete this.dataset[key];
        }
        this.attrs.delete(name);
      }
      toggleAttribute(name: string, force?: boolean) {
        const has = this.attrs.has(name);
        const next = force ?? !has;
        if (next) this.setAttribute(name, '');
        else this.removeAttribute(name);
        return next;
      }
      contains(node: unknown): boolean {
        if (node === this) return true;
        return this.children.some((c) => c.contains(node));
      }
      matches(sel: string): boolean {
        if (sel.includes('mes_reasoning_details')) return this.tagName === 'DETAILS' && this.classList.contains('mes_reasoning_details');
        if (sel.includes('custom-stn-think')) return this.tagName === 'DETAILS' && this.classList.contains('custom-stn-think');
        return false;
      }
      closest(sel: string): FakeElement | null {
        let cur: FakeElement | null = this;
        while (cur) {
          if (sel === '.mes' && cur.classList.contains('mes')) return cur;
          cur = cur.parent;
        }
        return null;
      }
      querySelector(sel: string): FakeElement | null {
        return this.querySelectorAll(sel)[0] ?? null;
      }
      querySelectorAll(sel: string): FakeElement[] {
        const out: FakeElement[] = [];
        const walk = (node: FakeElement, directOnly = false) => {
          for (const child of node.children) {
            if (matchSimple(child, sel)) out.push(child);
            if (!directOnly) walk(child, false);
          }
        };
        const matchSimple = (el: FakeElement, q: string): boolean => {
          if (q === ':scope > summary .mes_reasoning_header') return false;
          if (q === 'details.mes_reasoning_details, details.custom-stn-think') {
            return el.tagName === 'DETAILS' && (el.classList.contains('mes_reasoning_details') || el.classList.contains('custom-stn-think'));
          }
          if (q === 'details[data-stm-fold=paper]') return el.tagName === 'DETAILS' && el.dataset.stmFold === 'paper';
          if (q === 'summary > .stn-thought-art') return el.classList.contains('stn-thought-art') && el.parent?.tagName === 'SUMMARY';
          if (q === '.mes_reasoning_header > .stn-thought-head') {
            return el.classList.contains('stn-thought-head') && !!el.parent?.classList.contains('mes_reasoning_header');
          }
          if (q === '.stn-thought-head') return el.classList.contains('stn-thought-head');
          if (q === '[data-stm-fold]') return 'stmFold' in el.dataset;
          if (q === ':scope > :is(.stn-thought-head, .custom-stn-thought-head)') {
            return el.classList.contains('stn-thought-head') || el.classList.contains('custom-stn-thought-head');
          }
          if (q === '.custom-stn-thought-count') return el.classList.contains('custom-stn-thought-count');
          if (q === '.mes_reasoning_header_title') return el.classList.contains('mes_reasoning_header_title');
          if (q === '.stm-fold-text') return el.classList.contains('stm-fold-text');
          if (q === '.stm-fold-value') return el.classList.contains('stm-fold-value');
          return false;
        };
        if (sel === ':scope > summary .mes_reasoning_header') {
          const sum = this.children.find((c) => c.tagName === 'SUMMARY');
          const header = sum?.children.find((c) => c.classList.contains('mes_reasoning_header'));
          return header ? [header] : [];
        }
        if (sel.startsWith(':scope > ')) {
          walk(this, true);
          return out;
        }
        walk(this, false);
        return out;
      }
    }

    const listeners = new Map<string, Array<(ev: Event) => void>>();
    const chat = new FakeElement('DIV');
    const mes = new FakeElement('DIV');
    mes.classList.add('mes');
    mes.setAttribute('mesid', '0');
    const details = new FakeElement('DETAILS');
    details.classList.add('mes_reasoning_details');
    details.setAttribute('data-state', 'thinking');
    const summary = new FakeElement('SUMMARY');
    const header = new FakeElement('DIV');
    header.classList.add('mes_reasoning_header');
    // Seed an untracked head to verify cleanup removes both tracked and stray heads.
    const strayHead = new FakeElement('SPAN');
    strayHead.classList.add('stn-thought-head');
    strayHead.dataset.art = 'star';
    const labelSpan = new FakeElement('SPAN');
    labelSpan.classList.add('stm-fold-text');
    const valueSpan = new FakeElement('SPAN');
    valueSpan.classList.add('stm-fold-value');
    strayHead.append(labelSpan, valueSpan);
    header.append(strayHead);
    details.dataset.stmFold = 'star';
    details.setAttribute('data-busy', '');
    summary.append(header);
    details.append(summary);
    mes.append(details);
    chat.append(mes);

    const chatWithEvents = Object.assign(chat, {
      addEventListener: (type: string, fn: (ev: Event) => void) => {
        const list = listeners.get(type) ?? [];
        list.push(fn);
        listeners.set(type, list);
      },
      removeEventListener: (type: string, fn: (ev: Event) => void) => {
        listeners.set(type, (listeners.get(type) ?? []).filter((f) => f !== fn));
      },
      dispatchEvent: (ev: Event) => {
        for (const fn of listeners.get(ev.type) ?? []) fn(ev);
        return true;
      },
    });

    const prefs = {
      thoughtOptions: { design: 'star' as const, duration: true, titles: {} },
    };

    vi.stubGlobal('Element', FakeElement);
    vi.stubGlobal('HTMLElement', FakeElement);
    vi.stubGlobal('MutationObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal('document', {
      documentElement: { classList: { contains: () => false } },
      getElementById: (id: string) => (id === 'chat' ? chatWithEvents : null),
      createElement: (tag: string) => new FakeElement(tag.toUpperCase()),
    });
    vi.doMock('../st/st', () => ({
      ctx: () => ({ eventTypes: {}, chat: [] }),
      settings: () => prefs,
      saveSettings: vi.fn(),
    }));

    const { installThoughtLook } = await import('./thoughtLook');
    const { pauseThoughts } = await import('./storePolicy');
    const { shellActive: activeShell } = await import('../ui/views');

    activeShell.value = true;
    pauseThoughts.value = false;
    installThoughtLook();

    // Active while unpaused with saved thoughtOptions
    expect(details.dataset.stmFold).toBe('star');
    expect(details.getAttribute('data-busy')).toBe('');
    expect(header.querySelector('.stn-thought-head')).not.toBeNull();

    // Flip pauseThoughts true even though settings().thoughtOptions is still saved
    pauseThoughts.value = true;
    chatWithEvents.dispatchEvent(new Event('stm-thought-apply'));

    expect(details.dataset.stmFold).toBeUndefined();
    expect(details.getAttribute('data-busy')).toBeNull();
    expect(header.querySelector('.stn-thought-head')).toBeNull();
  });
});
