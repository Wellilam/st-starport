import { describe, expect, it } from 'vitest';
import {
  applyBonusLibrarySelectiveImport,
  applyDirectorPresetsSelectiveImport,
  applyStylePresetsImportPlan,
  buildBonusDirectorInstruction,
  buildSameRoundBonusInstruction,
  BUILTIN_BONUS_THEMES,
  directorPresetsDefaults,
  drawRandomBonusThemes,
  FLUFFY_ANIMAL_SPECIES_POOL,
  hasIncomingCustomBonusCategories,
  isBuiltinBonusEdited,
  isHornedFantasyBonusTheme,
  isMultiPanelBonusTheme,
  listResolvedBonusThemes,
  normalizeBonusSettings,
  parseBonusLibraryBackup,
  parseSameRoundBonusEntries,
  parseStylePresetsJsonImport,
  resolveInitialBonusCast,
  saveBonusCastMemory,
  serializeBonusLibraryBackup,
  setSingleBonusThemeEnabled,
  stripLeakedDirectorComicTags,
  suggestBonusImportCategoryName,
  validateAndAssemblePrompts,
} from './illust';
import type { RosterCharacterEntry } from './charRoster';
import {
  computeStickyCollapseScrollTop,
  shouldCompensateStickyCollapse,
} from './stickyScroll';

describe('illustBonus (R3 32-preset parity), dual-track parsing, selective backups & sticky scroll', () => {
  it('provides 32 R3 built-in bonus themes, migrates legacy sp_bn_* overrides, and cleans toggle-only overrides', () => {
    expect(BUILTIN_BONUS_THEMES.length).toBe(32);
    expect(FLUFFY_ANIMAL_SPECIES_POOL.length).toBe(25);
    const baseCfg = normalizeBonusSettings({ allowNsfwInRandom: false });
    expect(baseCfg.dropChance).toBe(35);
    expect(baseCfg.apiMode).toBe('same_round');

    // Random pool excludes intimate category when allowNsfwInRandom is false
    for (let i = 0; i < 25; i++) {
      const picks = drawRandomBonusThemes(baseCfg, { count: 2 });
      expect(picks).toHaveLength(2);
      expect(picks.every((p) => p.category !== 'intimate')).toBe(true);
    }

    // Explicit categoryFilter = 'intimate' draws intimate themes even when global allowNsfwInRandom is false
    const intimatePicks = drawRandomBonusThemes(baseCfg, {
      count: 2,
      categoryFilter: 'intimate',
    });
    expect(intimatePicks).toHaveLength(2);
    expect(intimatePicks.every((p) => p.category === 'intimate')).toBe(true);

    // Recent cooldown avoids repeating themes when fresh ones remain
    const allEd = BUILTIN_BONUS_THEMES.filter((t) => t.category === 'editorial');
    const recent = allEd.slice(0, 7).map((t) => t.id);
    const freshPick = drawRandomBonusThemes(
      { ...baseCfg, recentThemeIds: recent },
      { count: 1, categoryFilter: 'editorial' },
    );
    expect(freshPick).toHaveLength(1);
    expect(freshPick[0].id).toBe(allEd[7].id);

    // Legacy sp_bn_* override migrates seamlessly to bn_* and toggling off/on prunes empty override
    const migrated = normalizeBonusSettings({
      builtinOverrides: {
        sp_bn_ed_magazine: { name: '私人高定封面' },
      },
    });
    expect(migrated.builtinOverrides.bn_magazine_cover?.name).toBe('私人高定封面');
    expect(isBuiltinBonusEdited(migrated, 'bn_magazine_cover')).toBe(true);

    const magTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_scrapbook')!;
    const toggledOff = setSingleBonusThemeEnabled(baseCfg, magTheme, false);
    expect(toggledOff.builtinOverrides.bn_scrapbook?.enabled).toBe(false);
    expect(isBuiltinBonusEdited(toggledOff, 'bn_scrapbook')).toBe(false);
    const toggledBackOn = setSingleBonusThemeEnabled(toggledOff, magTheme, true);
    expect(toggledBackOn.builtinOverrides.bn_scrapbook).toBeUndefined();
  });

  it('builds bonus director instructions with per-character 25-species roulette, useStoryMood=false, and cast memory', () => {
    const fluffy = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_fluffy_animal')!;
    const inst = buildBonusDirectorInstruction({
      themes: [fluffy],
      selectedCastNames: ['陆沉', '我'],
      guestCast: [{ name: '白团子', appearanceTags: 'white kitten' }],
      useStoryMood: false,
      customNote: '想要在壁炉地毯上打滚',
      rng: () => 0.15,
    });
    expect(inst).toContain('严格生成 1 张特典卡');
    expect(inst).toContain('独立平行番外拍摄模式');
    expect(inst).toContain('陆沉、我、白团子');
    expect(inst).toContain('陆沉 →');
    expect(inst).toContain('我 →');
    expect(inst).toContain('想要在壁炉地毯上打滚');
    expect(inst).toContain('禁止输出 `newCharacters`');

    // Cast memory remembers explicit empty scenery selection and filters deleted characters
    saveBonusCastMemory('char1::chatA', [], []);
    const emptyMem = resolveInitialBonusCast({
      chatKey: 'char1::chatA',
      availableNames: ['陆沉', '我'],
      floorText: '陆沉看向我。',
    });
    expect(emptyMem.fromMemory).toBe(true);
    expect(emptyMem.explicitEmpty).toBe(true);
    expect(emptyMem.selectedNames).toEqual([]);

    saveBonusCastMemory('char1::chatB', ['陆沉', '已删路人'], [{ name: '客串A', appearanceTags: 'tall' }]);
    const hitMem = resolveInitialBonusCast({
      chatKey: 'char1::chatB',
      availableNames: ['陆沉', '我'],
      floorText: '今天天气真好。',
    });
    expect(hitMem.fromMemory).toBe(true);
    expect(hitMem.selectedNames).toEqual(['陆沉']);
    expect(hitMem.guestCast[0].name).toBe('客串A');
  });

  it('parses same-round bonus JSON tolerantly without breaking story scenes and strips leaked comic tags', () => {
    const cinema = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_cinema_still')!;
    const purikura = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_purikura_4cut')!;
    const promptNote = buildSameRoundBonusInstruction({
      themes: [cinema, purikura],
      wantNaturalLanguage: true,
      comicDirectorActive: true,
    });
    expect(promptNote).toContain('"bonus"');
    expect(promptNote).toContain('bn_cinema_still');
    expect(promptNote).toContain('bn_purikura_4cut');
    expect(promptNote).toContain('严禁因 `"bonus"` 番外');

    const rawLlm = JSON.stringify({
      scenes: [{ cast: 'char', captionZh: '正文分镜', interactionTags: '1.15::comic::', sceneTags: 'indoor' }],
      bonus: [
        {
          presetId: 'bn_cinema_still',
          cast: 'both',
          captionZh: '霓虹雨夜擦肩而过的余温',
          presentCharacters: [
            { name: '陆沉', dynamicTags: 'boy, vintage trench coat', nl: 'He stands under emerald neon.' },
            { name: '我', dynamicTags: 'girl, silk shirt' },
          ],
          interactionTags: '1.15::comic::, multiple panels, medium shot, motion blur',
          sceneTags: 'diagonal split, Hong Kong neon street, 35mm film grain',
          nlSummary: 'A moody Wong Kar-wai cinema frame.',
        },
        {
          presetId: 'bn_purikura_4cut',
          cast: 'char',
          note: '拍贴机里的四格鬼脸',
          tag: 'horizontal photo booth four-cut strip, multiple views, playful wink',
        },
      ],
    });
    const parsed = parseSameRoundBonusEntries(rawLlm, [cinema, purikura], { wantNaturalLanguage: true });
    expect(parsed).toHaveLength(2);
    expect(parsed[0].theme.id).toBe('bn_cinema_still');
    expect(parsed[0].interactionTags).toBe('medium shot, motion blur');
    expect(parsed[0].sceneTags).toBe('Hong Kong neon street, 35mm film grain');
    expect(parsed[1].theme.id).toBe('bn_purikura_4cut');
    expect(parsed[1].orientation).toBe('landscape');
    expect(parsed[1].sceneTags).toContain('multiple views');

    // Missing bonus array returns empty array silently
    expect(parseSameRoundBonusEntries('{"scenes":[]}', [cinema])).toEqual([]);
  });

  it('supports R3 v2 baibai-bonus-presets library backups, category anti-explosion strategy, and style/director backups', () => {
    // 1. R3 bbi-artist-backup JSON maps boundParams, momo -> gaze_duo, and boundQuickVibeGroup.name
    const r3ArtistJson = JSON.stringify({
      format: 'bbi-artist-backup',
      version: 1,
      artists: [
        {
          name: '清冷电影串',
          prompt: 'artist:ask_(askzy)',
          quality: 'masterpiece',
          negative: 'lowres',
          tags: ['厚涂', '冷光'],
          boundParams: { sampler: 'k_euler_ancestral', steps: 28, scale: 5.5 },
          boundDirectorMode: 'momo',
          boundQuickVibeGroup: { id: 'vg_1', name: '夜景霓虹', items: [] },
        },
      ],
    });
    const parsedStyles = parseStylePresetsJsonImport(r3ArtistJson);
    expect(parsedStyles[0].boundRecipe).toEqual({
      sampler: 'k_euler_ancestral',
      steps: 28,
      cfgScale: 5.5,
      directorModeId: 'gaze_duo',
      vibeGroup: '夜景霓虹',
    });
    const mergedStyles = applyStylePresetsImportPlan({ s1: { ...parsedStyles[0], id: 's1' } }, parsedStyles, {
      selectedIds: new Set([parsedStyles[0].id]),
      mode: 'merge',
      dupStrategy: 'copy',
    });
    expect(Object.values(mergedStyles.nextMap).map((s) => s.name)).toContain('清冷电影串 副本');

    // 2. Selective director modes import preserves activeModeId
    const dpRes = applyDirectorPresetsSelectiveImport(
      { ...directorPresetsDefaults(), activeModeId: 'comic', customModes: [{ id: 'dm_1', name: '电影特写', spec: 'old' }] },
      { ...directorPresetsDefaults(), activeModeId: 'gaze_u', customModes: [{ id: 'dm_a', name: '电影特写', spec: 'new' }] },
      { selectedKeys: new Set(['cm:dm_a']), mode: 'merge', dupStrategy: 'copy' },
    );
    expect(dpRes.next.activeModeId).toBe('comic');
    expect(dpRes.next.customModes.map((m) => m.name)).toEqual(['电影特写', '电影特写 副本']);

    // 3. R3 v2 `library` envelope + builtinOverrides on bn_* + single-category collapse anti-explosion
    const r3V2Json = JSON.stringify({
      type: 'baibai-bonus-presets',
      version: 2,
      exportedAt: '2026-12-09T00:00:00.000Z',
      library: {
        builtinOverrides: {
          bn_magazine_cover: { name: '冬雪高定封面特辑', prompt: 'custom haute couture cover' },
        },
        customCategories: [
          { id: 'bn_cat_1', name: '古风节气', baseCategory: 'au' },
          { id: 'bn_cat_2', name: '校园青春', baseCategory: 'daily' },
        ],
        customPresets: [
          {
            id: 'bn_c1',
            name: '上元灯会',
            category: 'bn_cat_1',
            restyleOutfit: true,
            orientation: 'portrait',
            enabled: true,
            prompt: 'lantern night',
          },
          {
            id: 'bn_c2',
            name: '天台午睡',
            category: 'bn_cat_2',
            restyleOutfit: true,
            orientation: 'auto',
            enabled: true,
            prompt: 'rooftop nap',
          },
          {
            id: 'bn_c3',
            name: '微醺私语',
            category: 'nsfw',
            restyleOutfit: false,
            orientation: 'auto',
            enabled: true,
            prompt: 'close whisper',
          },
        ],
      },
    });
    const parsedV2 = parseBonusLibraryBackup(r3V2Json);
    expect(hasIncomingCustomBonusCategories(parsedV2)).toBe(true);
    expect(suggestBonusImportCategoryName('柏宝绘_画集特典词库_夏日特辑_2026-12-09.json')).toBe('夏日特辑');

    const singleCollapsed = applyBonusLibrarySelectiveImport(undefined, parsedV2, {
      mode: 'merge',
      dupStrategy: 'overwrite',
      categoryStrategy: 'single',
      singleCategoryName: '冬雪合集',
      singleCategoryBase: 'daily',
    });
    expect(singleCollapsed.createdCategories).toBe(1);
    expect(singleCollapsed.next.customCategories).toHaveLength(1);
    expect(singleCollapsed.next.customCategories[0].name).toBe('冬雪合集');
    expect(singleCollapsed.next.builtinOverrides.bn_magazine_cover?.name).toBe('冬雪高定封面特辑');

    const exportedJson = serializeBonusLibraryBackup(singleCollapsed.next, new Set(['ct:bn_c1']));
    expect(parseBonusLibraryBackup(exportedJson).customThemes.map((t) => t.name)).toEqual(['上元灯会']);
  });

  it('strips default roster outfit on restyleOutfit bonus cards and exempts horned fantasy AU from anti-horn guard', () => {
    const entry: RosterCharacterEntry = {
      id: 'rc_luchen',
      name: '陆沉',
      aliases: [],
      fields: {
        fandom: '',
        sex: '1boy',
        hair: 'black hair',
        eyes: 'red eyes',
        skin: '',
        body: '',
        extra: '',
        outfit: 'school uniform, black blazer, loafers',
      },
      rawTags: '',
      nlLock: '',
      enabled: true,
      updatedAt: '2026-12-09T00:00:00.000Z',
    };

    const mermaidTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_deepsea_mermaid')!;
    const nonhumanTheme = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_fantasy_nonhuman')!;
    expect(isHornedFantasyBonusTheme(mermaidTheme)).toBe(false);
    expect(isHornedFantasyBonusTheme(nonhumanTheme)).toBe(true);

    // Mermaid AU (`suppressDefaultOutfit: true`): never leaks `school uniform, black blazer, loafers`
    const mermaidAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '深海人鱼',
        charDynamicTags: 'iridescent fish tail, pearl chains',
        userDynamicTags: '',
        interactionTags: 'underwater, floating hair',
        sceneTags: 'deep ocean, bioluminescent jellyfish',
        presentCharacters: [{ name: '陆沉', dynamicTags: 'iridescent fish tail, pearl chains' }],
      },
      roster: [entry],
      charName: '陆沉',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      suppressDefaultOutfit: mermaidTheme.restyleOutfit,
    });
    expect(mermaidAssembled.fullPrompt).not.toContain('school uniform');
    expect(mermaidAssembled.fullPrompt).toContain('iridescent fish tail');

    // Fantasy Non-human AU (`allowFantasyHorns: true`): preserves crystalline dragon horns and omits anti-horn negative
    const hornedAssembled = validateAndAssemblePrompts({
      plan: {
        cast: 'char',
        anchorText: '',
        captionZh: '圣翼与角冠',
        charDynamicTags: 'crystalline dragon horns, feathered wings',
        userDynamicTags: '',
        interactionTags: 'ceremonial pose',
        sceneTags: 'starlit temple ruins',
        presentCharacters: [{ name: '陆沉', dynamicTags: 'crystalline dragon horns, feathered wings' }],
      },
      roster: [entry],
      charName: '陆沉',
      backend: 'novelai',
      naiModel: 'nai-diffusion-4-5-full',
      suppressDefaultOutfit: true,
      allowFantasyHorns: isHornedFantasyBonusTheme(nonhumanTheme),
    });
    expect(hornedAssembled.fullPrompt).toContain('crystalline dragon horns');
    expect(hornedAssembled.negativePrompt).not.toContain('demon horns');
  });

  it('computes sticky category collapse scroll compensation and isolates single-frame bonus from comic tags', () => {
    expect(
      shouldCompensateStickyCollapse({
        isCollapsing: true,
        containerTop: 180,
        sectionTopBefore: 80,
      }),
    ).toBe(true);
    expect(
      computeStickyCollapseScrollTop({
        currentScrollTop: 640,
        containerTop: 180,
        sectionTopAfter: -120,
        topPadding: 4,
      }),
    ).toBe(336);

    const cinema = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_cinema_still')!;
    const photobooth = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_purikura_4cut')!;
    const winterMulti = BUILTIN_BONUS_THEMES.find((t) => t.id === 'bn_winter_love_song')!;
    expect(isMultiPanelBonusTheme(cinema)).toBe(false);
    expect(isMultiPanelBonusTheme(photobooth)).toBe(true);
    expect(isMultiPanelBonusTheme(winterMulti)).toBe(true);
    expect(
      stripLeakedDirectorComicTags(
        '1.15::comic::, multiple panels, diagonal split, asymmetrical layout, borderless panels, medium shot, comic sweatdrop, depth of field',
      ),
    ).toBe('medium shot, comic sweatdrop, depth of field');
  });
});
