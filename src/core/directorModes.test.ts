import { describe, expect, it } from 'vitest';
import {
  BUILTIN_DIRECTOR_MODE_IDS,
  buildComicRandomDirectorNote,
  buildDirectorPrompt,
  buildGazeDirectorNote,
  COMIC_GEOMETRIES,
  COMIC_TECHNIQUES,
  COMIC_WEIGHT_DIRECTIONS,
  createCustomDirectorMode,
  createCustomDirectorThinking,
  DEFAULT_NAI_THINKING_COT,
  detectRecentComicGeometryIds,
  detectRecentGazeFlavorIds,
  directorPresetsDefaults,
  ensureComicPanelPositiveAnchor,
  GAZE_CAMERA_FLAVORS,
  listDirectorModeOptions,
  listDirectorThinkingOptions,
  mergeDirectorPresetsImport,
  normalizeDirectorPresets,
  normalizeLegacyBuiltinModeId,
  parseDirectorPresetsBackup,
  resolveDirectorModeSpec,
  resolveDirectorThinkingForMode,
  resolveIllustConfig,
  serializeDirectorPresetsBackup,
  stripConflictingNegativeTags,
  STYLE_MODE_INJECTORS,
  validateAndAssemblePrompts,
} from './illust';
import { normalizeRosterEntry } from './charRoster';

describe('directorModes & bound CoT library', () => {
  it('supports 5 builtin modes and losslessly migrates BaiBai R3 momo aliases', () => {
    expect(BUILTIN_DIRECTOR_MODE_IDS).toEqual(['default', 'comic', 'gaze_duo', 'gaze_c', 'gaze_u']);
    expect(normalizeLegacyBuiltinModeId('momo')).toBe('gaze_duo');
    expect(normalizeLegacyBuiltinModeId('momo_c')).toBe('gaze_c');
    expect(normalizeLegacyBuiltinModeId('momo_u')).toBe('gaze_u');

    const migrated = normalizeDirectorPresets({
      activeModeId: 'momo_c',
      builtinOverrides: { momo_c: 'custom gaze_c injector' },
      builtinThinkingOverrides: { momo_u: 'custom gaze_u thinking' },
      customModes: [{ id: 'dm_1', name: '古风长卷', spec: 'ink scroll framing' }],
      customModeThinkingBindings: { dm_1: 'momo_u' },
    });

    expect(migrated.activeModeId).toBe('gaze_c');
    expect(migrated.builtinOverrides.gaze_c).toBe('custom gaze_c injector');
    expect(migrated.builtinThinkingOverrides.gaze_u).toBe('custom gaze_u thinking');
    expect(migrated.customModeThinkingBindings.dm_1).toBe('gaze_u');
    expect(resolveDirectorModeSpec(migrated, 'gaze_c')).toContain('custom gaze_c injector');
    expect(resolveDirectorModeSpec(migrated, 'gaze_c')).toContain('[NovelAI V4.5 / V5 分区提示词规范]');
    expect(resolveDirectorThinkingForMode(migrated, DEFAULT_NAI_THINKING_COT, 'dm_1')).toBe('custom gaze_u thinking');
  });

  it('supports custom director modes bound to independent custom CoT thinkings and JSON backup round-trip', () => {
    const dp = directorPresetsDefaults();
    const cm = createCustomDirectorMode('电影悬疑分镜', '1. Noir shadow framing and Venetian blind light.');
    const ct = createCustomDirectorThinking('悬疑核对链', '<thinking>Check shadow contrast and silhouette.</thinking>');
    const configured = normalizeDirectorPresets({
      ...dp,
      activeModeId: cm.id,
      customModes: [cm],
      customThinkings: [ct],
      customModeThinkingBindings: { [cm.id]: ct.id },
    });

    expect(listDirectorModeOptions(configured)).toHaveLength(6);
    expect(listDirectorThinkingOptions(configured)).toHaveLength(6);
    expect(resolveDirectorThinkingForMode(configured, DEFAULT_NAI_THINKING_COT, cm.id)).toBe(ct.text);

    const json = serializeDirectorPresetsBackup(configured);
    const parsed = parseDirectorPresetsBackup(json);
    const merged = mergeDirectorPresetsImport(directorPresetsDefaults(), parsed, 'merge');
    expect(merged.added).toBe(2);
    expect(merged.next.customModes[0].name).toBe('电影悬疑分镜');
    const importedModeId = merged.next.customModes[0].id;
    expect(resolveDirectorThinkingForMode(merged.next, DEFAULT_NAI_THINKING_COT, importedModeId)).toBe(ct.text);
  });

  it('migrates legacy single-box naiSpecPrompt / naiThinkingPrompt into default override slots', () => {
    const cfg = resolveIllustConfig({
      naiSpecPrompt: '[NovelAI Custom Spec]',
      naiThinkingPrompt: 'Custom Legacy CoT',
    });
    expect(cfg.directorPresets?.builtinOverrides.default).toBe('[NovelAI Custom Spec]');
    expect(cfg.directorPresets?.builtinThinkingOverrides.default).toBe('Custom Legacy CoT');
  });
});

describe('comic & gaze director invariants and cross-floor anti-repeat', () => {
  it('enforces comic storyboard redlines and cross-floor geometry deduplication', () => {
    const comicSpec = STYLE_MODE_INJECTORS.comic;
    expect(comicSpec).toContain('严禁写 `1.15::comic`');
    expect(comicSpec).toContain('`split screen`');
    expect(comicSpec).toContain('`white border`');
    expect(comicSpec).toContain('`panel layout`');
    expect(comicSpec).toContain('`speech bubble`');
    expect(comicSpec).toContain('独立 Q 版分格永远保底');
    expect(COMIC_TECHNIQUES).toHaveLength(7);
    expect(COMIC_GEOMETRIES).toHaveLength(6);
    expect(COMIC_WEIGHT_DIRECTIONS).toHaveLength(6);

    const prevFloorCorpus = ['masterpiece, comic, multiple panels, diagonal split, dynamic angle, 1girl'];
    expect(detectRecentComicGeometryIds(prevFloorCorpus)).toEqual(['diagonal_slash']);

    // Run deterministic draws and verify diagonal_slash is excluded when used on the previous floor
    let seed = 1;
    const rng = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    const note = buildComicRandomDirectorNote(prevFloorCorpus, rng);
    expect(note).toContain('跨楼层版式避重：上一楼刚用过【锐角斜切多格叙事】');
    expect(note).not.toContain('推荐 Tag：`comic, multiple panels, diagonal split, dynamic angle`');
  });

  it('enforces gaze mode redlines, layered POV anti-inversion, and cross-floor camera deduplication', () => {
    for (const mode of ['gaze_duo', 'gaze_c', 'gaze_u'] as const) {
      const spec = STYLE_MODE_INJECTORS[mode];
      expect(spec).toContain('严禁 `wide shot`');
      expect(spec).toContain('`from side`');
      expect(spec).toContain('严禁写裸 `pov` 或 `pov crotch`');
      expect(spec).toContain('head out of frame');
    }
    expect(GAZE_CAMERA_FLAVORS).toHaveLength(5);

    const prevCorpus = ['1girl, solo, from above, depth of field, blurry background, bokeh'];
    expect(detectRecentGazeFlavorIds(prevCorpus)).toEqual(['pov_high_angle']);

    const note = buildGazeDirectorNote({
      variant: 'gaze_c',
      charName: '沈清秋',
      userName: '林晚',
      recentPromptCorpus: prevCorpus,
      rng: () => 0.25,
    });
    expect(note).toContain('唯一正脸中心 100% 锁死「沈清秋」');
    expect(note).toContain('为「林晚」建立无脸局部特征隔离块');
    expect(note).toContain('上一楼刚用过【高位俯视压迫 / 抬眼对视】');
    expect(note).not.toContain('① 高位俯视压迫 / 抬眼对视');
  });

  it('keeps system prompt cache-stable while injecting per-turn director shuffle note into user prompt', () => {
    const dp = normalizeDirectorPresets({ ...directorPresetsDefaults(), activeModeId: 'comic' });
    const turnA = buildDirectorPrompt({
      messageText: '她气鼓鼓地别过脸去，耳尖却红透了。',
      charName: '苏凛',
      userName: '你',
      backend: 'novelai',
      directorPresets: dp,
      rng: () => 0.1,
    });
    const turnB = buildDirectorPrompt({
      messageText: '下一秒她又偷偷瞥了你一眼。',
      charName: '苏凛',
      userName: '你',
      backend: 'novelai',
      directorPresets: dp,
      recentPromptCorpus: ['comic, multiple panels, diagonal split, dynamic angle'],
      rng: () => 0.8,
    });
    expect(turnA.system).toBe(turnB.system);
    expect(turnA.system).toContain('当前导演分镜模式：漫画分镜');
    expect(turnA.system).toContain('当前导演模式思维链补充｜漫画分镜');
    expect(turnA.user).toContain('<本轮导演动态分镜抽签');
    expect(turnB.user).toContain('跨楼层版式避重');
  });
});

describe('negative prompt conflict stripping & faceless observer trait isolation', () => {
  const heavyNeg =
    'lowres, bad anatomy, bad hands, worst quality, dithering, halftone, screentone, multiple views, comic, manga, 4koma, split screen, chibi, super deformed, sd, watermark';

  it('strips comic-suppressing negative tags in comic mode while preserving anatomy & quality guards', () => {
    const out = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'comic',
      positiveCorpus: 'comic, multiple panels, asymmetrical layout, 1girl, smile',
    });
    expect(out).not.toMatch(/\b(?:multiple views|comic|manga|4koma|split screen|screentone|halftone|dithering)\b/i);
    expect(out).toContain('lowres');
    expect(out).toContain('bad anatomy');
    expect(out).toContain('bad hands');
    expect(out).toContain('chibi');
  });

  it('strips chibi/sd negative tags on demand when positive contains chibi, and strips only multiple views for CG zoom inset', () => {
    const withChibi = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'comic',
      positiveCorpus: 'comic, multiple panels, chibi, 1girl',
    });
    expect(withChibi).not.toMatch(/\b(?:chibi|super deformed|sd|multiple views)\b/i);

    const zoomInset = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'gaze_c',
      positiveCorpus: '1girl, close-up, multiple views, zoom layer, depth of field, bokeh',
    });
    expect(zoomInset).not.toMatch(/\bmultiple views\b/i);
    expect(zoomInset).toContain('comic');
    expect(zoomInset).toContain('manga');

    const untouched = stripConflictingNegativeTags(heavyNeg, {
      directorModeId: 'default',
      positiveCorpus: '1girl, solo, upper body, window light',
    });
    expect(untouched).toBe(heavyNeg);
  });

  it('gently prepends comic, multiple views in comic mode only when comic anchor was omitted', () => {
    expect(ensureComicPanelPositiveAnchor('comic, multiple panels, diagonal split')).toBe(
      'comic, multiple panels, diagonal split',
    );
    expect(ensureComicPanelPositiveAnchor('medium shot, close-up')).toBe('comic, multiple views, medium shot, close-up');
  });

  it('isolates faceless head-out-of-frame observer in validateAndAssemblePrompts without leaking locked eyes/hair/shoes', () => {
    const charEntry = normalizeRosterEntry({
      name: '沈执',
      sex: '1boy',
      hair: 'black short hair',
      eyes: 'golden eyes, slit pupils',
      skin: 'pale skin',
      body: 'tall, broad shoulders',
      extra: 'scar on collarbone',
      outfit: 'black dress shirt, dark slacks, leather shoes',
      refImage: '/user/images/shen.png',
    })!;
    const userEntry = normalizeRosterEntry({
      name: '小满',
      sex: '1girl',
      hair: 'long chestnut hair, hair ribbon',
      eyes: 'amber eyes, eyeglasses',
      skin: 'fair skin',
      body: 'slender',
      extra: 'silver ring, wrist tattoo',
      outfit: 'pleated skirt, white blouse, loafers',
      refImage: '/user/images/user.png',
    })!;

    const assembled = validateAndAssemblePrompts({
      directorModeId: 'gaze_c',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      naiUseCharPrompts: true,
      naiUcPreset: 'heavy',
      roster: [charEntry, userEntry],
      charName: '沈执',
      userName: '小满',
      plan: {
        cast: 'both',
        orientation: 'portrait',
        anchorText: '她伸手扣住他的衬衫领口。',
        captionZh: '扣住领口',
        charDynamicTags: '',
        userDynamicTags: '',
        interactionTags: 'upper body, from above, female pov, pov hands, multiple views, zoom layer, depth of field, bokeh',
        sceneTags: 'indoor lighting',
        presentCharacters: [
          {
            name: '沈执',
            dynamicTags: 'furrowed brows, half-closed eyes, sharp gaze, looking at viewer, open shirt, target#grabbing',
          },
          {
            name: '小满',
            dynamicTags: 'girl, faceless female, head out of frame, slender hands, white cuff, source#grabbing',
          },
        ],
      },
    });

    expect(assembled.characterPrompts).toHaveLength(2);
    // Focus subject keeps full face + eyes + hair
    expect(assembled.characterPrompts[0].prompt).toContain('golden eyes');
    expect(assembled.characterPrompts[0].prompt).toContain('short hair');
    // Faceless observer keeps body/skin/tattoo/ring + dynamic cuff, but NEVER leaks eyes/glasses/hair/ribbon/loafers!
    const observerPrompt = assembled.characterPrompts[1].prompt;
    expect(observerPrompt).toContain('faceless female');
    expect(observerPrompt).toContain('head out of frame');
    expect(observerPrompt).toContain('silver ring');
    expect(observerPrompt).toContain('wrist tattoo');
    expect(observerPrompt).not.toContain('amber eyes');
    expect(observerPrompt).not.toContain('eyeglasses');
    expect(observerPrompt).not.toContain('chestnut hair');
    expect(observerPrompt).not.toContain('hair ribbon');
    expect(observerPrompt).not.toContain('loafers');
    // Faceless observer portrait refImage is also omitted so multimodal models don't draw their face
    expect(assembled.refImages).toEqual([{ name: '沈执', imageUrl: '/user/images/shen.png' }]);
    // CG zoom inset automatically stripped multiple views from NAI official UC
    expect(assembled.negativePrompt).not.toMatch(/\bmultiple views\b/i);
  });
});
