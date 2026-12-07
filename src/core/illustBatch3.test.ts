import { describe, expect, it } from 'vitest';
import {
  applyCheckpointToComfyWorkflow,
  applyComfyAiPlaceholderMapping,
  autoInjectComfyApiPlaceholders,
  buildComfyTemplateJson,
  buildStylePresetsJsonExport,
  buildZipArchive,
  COMFY_SIMPLE_TEMPLATES,
  extractAllEntriesFromZip,
  extractFirstImageFromZip,
  injectComfyWorkflowPlaceholders,
  matchStylePreset,
  normalizeStyleBoundRecipe,
  parseStylePresetsJsonImport,
  parseStylePresetsZipEntries,
  parseStyleTagsInput,
} from './illust';
import {
  emptyRosterFields,
  extractBaiBaiRosterEntries,
  extractDirectorFloorSnapshots,
  makeRosterEntryId,
  pruneTimelineSnapshotsAfterFloor,
  recordFloorSnapshotInTimeline,
  resolveRosterForTargetFloor,
  type CharacterFloorSnapshot,
  type RosterCharacterEntry,
} from './charRoster';

describe('Batch 3A — Style library tags, bound recipe & PKZIP bundle round-trip', () => {
  it('normalizes classification tags and bound recipes cleanly', () => {
    expect(parseStyleTagsInput('#厚涂, 光影、厚涂 / 漫画 | 复古')).toEqual(['厚涂', '光影', '漫画', '复古']);
    expect(normalizeStyleBoundRecipe({})).toBeUndefined();

    const recipe = normalizeStyleBoundRecipe({
      sampler: 'k_euler_ancestral',
      steps: 28,
      cfgScale: 5.5,
      directorModeId: 'gaze_duo',
      vibeGroup: '冷调电影光',
    });
    expect(recipe).toEqual({
      sampler: 'k_euler_ancestral',
      steps: 28,
      cfgScale: 5.5,
      directorModeId: 'gaze_duo',
      vibeGroup: '冷调电影光',
    });

    const preset = {
      name: '清冷赛璐璐',
      prefixTags: 'artist:rella',
      tags: ['赛璐璐', '冷光'],
    };
    expect(matchStylePreset(preset, '冷光')).toBe(true);
    expect(matchStylePreset(preset, '水彩')).toBe(false);
  });

  it('packs and unpacks multi-file PKZIP archives with UTF-8 paths and cover images', async () => {
    const fakeWebp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
    const jsonPayload = buildStylePresetsJsonExport([
      {
        id: 'style_custom_1',
        name: '冷调厚涂主串',
        prefixTags: '0.8::artist:ask_(askzy)::',
        suffixTags: 'masterpiece, very aesthetic',
        negativeTags: 'lowres, bad hands',
        tags: ['厚涂', '冷调'],
        boundRecipe: { sampler: 'k_euler_ancestral', steps: 28, cfgScale: 5.5, directorModeId: 'comic' },
        previewFile: 'previews/style_custom_1.webp',
        source: 'custom',
        updatedAt: '2026-12-07T00:00:00.000Z',
      },
    ]);

    const zipBytes = buildZipArchive([
      { path: 'presets.json', data: new TextEncoder().encode(jsonPayload) },
      { path: 'previews/style_custom_1.webp', data: fakeWebp },
    ]);

    const firstImg = await extractFirstImageFromZip(zipBytes);
    expect(firstImg.mime).toBe('image/webp');
    expect(Array.from(firstImg.bytes)).toEqual(Array.from(fakeWebp));

    const entries = await extractAllEntriesFromZip(zipBytes);
    expect(entries.map((e) => e.path)).toEqual(['presets.json', 'previews/style_custom_1.webp']);

    const unpacked = parseStylePresetsZipEntries(entries);
    expect(unpacked.presets).toHaveLength(1);
    expect(unpacked.presets[0].name).toBe('冷调厚涂主串');
    expect(unpacked.presets[0].tags).toEqual(['厚涂', '冷调']);
    expect(unpacked.presets[0].boundRecipe?.directorModeId).toBe('comic');
    const cover = unpacked.coverFiles.get('style_custom_1');
    expect(cover?.mime).toBe('image/webp');
    expect(Array.from(cover?.bytes ?? [])).toEqual(Array.from(fakeWebp));
  });

  it('supports BaiBai artistPresets JSON with stem-matched cover images inside ZIP', async () => {
    const bbiJson = JSON.stringify({
      artistPresets: [
        { id: 'art_99', name: '柏宝绘测试串', prompt: 'artist:wlop', quality: 'best quality', negative: 'lowres' },
      ],
    });
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    const zipBytes = buildZipArchive([
      { path: 'artists.json', data: new TextEncoder().encode(bbiJson) },
      { path: 'covers/art_99.png', data: pngBytes },
    ]);
    const entries = await extractAllEntriesFromZip(zipBytes);
    const unpacked = parseStylePresetsZipEntries(entries);
    expect(unpacked.presets).toHaveLength(1);
    expect(unpacked.presets[0].prefixTags).toBe('artist:wlop');
    expect(unpacked.coverFiles.get('art_99')?.ext).toBe('png');
    expect(parseStylePresetsJsonImport(bbiJson)[0].name).toBe('柏宝绘测试串');
  });
});

describe('Batch 3B — ComfyUI simple templates & deterministic placeholder locator', () => {
  it('builds valid ComfyUI templates and substitutes checkpoint & runtime placeholders', () => {
    for (const tpl of COMFY_SIMPLE_TEMPLATES) {
      const raw = buildComfyTemplateJson(tpl.id, 'my_custom_model.safetensors');
      expect(raw).toContain('my_custom_model.safetensors');
      expect(raw).toContain('%prompt%');
      const injected = injectComfyWorkflowPlaceholders(raw, {
        prompt: '1girl, moonlight',
        negative: 'lowres',
        seed: 123456,
        width: 832,
        height: 1216,
        steps: 26,
        cfg: 6,
      });
      const serialized = JSON.stringify(injected);
      expect(serialized).toContain('1girl, moonlight');
      expect(serialized).toContain('123456');
      expect(serialized).toContain('832');
    }

    const updated = applyCheckpointToComfyWorkflow(buildComfyTemplateJson('sdxl_basic'), 'illustrious_v2.safetensors');
    expect(updated).toContain('illustrious_v2.safetensors');
  });

  it('traces raw ComfyUI Save (API Format) SDXL and Flux graphs to inject placeholders automatically', () => {
    const rawSdxlApi = JSON.stringify({
      '1': { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: 'noobaiXL.safetensors' } },
      '2': { class_type: 'CLIPTextEncode', inputs: { text: 'old positive prompt', clip: ['1', 1] } },
      '3': { class_type: 'CLIPTextEncode', inputs: { text: 'old negative prompt', clip: ['1', 1] } },
      '4': { class_type: 'EmptyLatentImage', inputs: { width: 1024, height: 1024, batch_size: 1 } },
      '5': {
        class_type: 'KSampler',
        inputs: {
          seed: 987654321,
          steps: 28,
          cfg: 5.5,
          sampler_name: 'euler_ancestral',
          scheduler: 'normal',
          denoise: 1,
          model: ['1', 0],
          positive: ['2', 0],
          negative: ['3', 0],
          latent_image: ['4', 0],
        },
      },
    });

    const sdxlRes = autoInjectComfyApiPlaceholders(rawSdxlApi);
    expect(sdxlRes.matchedSlots).toEqual(['prompt', 'negative', 'seed', 'width', 'height']);
    const sdxlGraph = JSON.parse(sdxlRes.workflowJson);
    expect(sdxlGraph['2'].inputs.text).toBe('%prompt%');
    expect(sdxlGraph['3'].inputs.text).toBe('%negative%');
    expect(sdxlGraph['5'].inputs.seed).toBe('%seed%');
    expect(sdxlGraph['4'].inputs.width).toBe('%width%');
    expect(sdxlGraph['4'].inputs.height).toBe('%height%');

    // Flux SamplerCustomAdvanced -> BasicGuider -> FluxGuidance -> CLIPTextEncode
    const rawFluxApi = JSON.stringify({
      '10': { class_type: 'CLIPTextEncode', inputs: { text: 'a girl in rain', clip: ['2', 0] } },
      '11': { class_type: 'FluxGuidance', inputs: { guidance: 3.5, conditioning: ['10', 0] } },
      '12': { class_type: 'BasicGuider', inputs: { model: ['1', 0], conditioning: ['11', 0] } },
      '13': { class_type: 'RandomNoise', inputs: { noise_seed: 42 } },
      '14': { class_type: 'EmptySD3LatentImage', inputs: { width: 832, height: 1216, batch_size: 1 } },
      '15': {
        class_type: 'SamplerCustomAdvanced',
        inputs: { noise: ['13', 0], guider: ['12', 0], latent_image: ['14', 0] },
      },
    });
    const fluxRes = autoInjectComfyApiPlaceholders(rawFluxApi);
    expect(fluxRes.matchedSlots).toContain('prompt');
    expect(fluxRes.matchedSlots).toContain('seed');
    expect(fluxRes.matchedSlots).toContain('width');
    const fluxGraph = JSON.parse(fluxRes.workflowJson);
    expect(fluxGraph['10'].inputs.text).toBe('%prompt%');
    expect(fluxGraph['13'].inputs.noise_seed).toBe('%seed%');

    // UI canvas format must give clear guidance
    expect(() => autoInjectComfyApiPlaceholders(JSON.stringify({ nodes: [], links: [] }))).toThrow(/Save \(API Format\)/);
  });

  it('applies Sub-API AI placeholder mapping safely without touching link references', () => {
    const customGraph = JSON.stringify({
      '20': { class_type: 'ExoticWildcardEncoder', inputs: { wildcard_text: '1girl', model_link: ['1', 0] } },
      '21': { class_type: 'KSampler', inputs: { seed: 777 } },
    });
    const aiReply = '```json\n{"prompt":[["20","wildcard_text"],["20","model_link"]],"negative":[],"seed":[["21","seed"]]}\n```';
    const res = applyComfyAiPlaceholderMapping(customGraph, aiReply);
    const g = JSON.parse(res.workflowJson);
    expect(g['20'].inputs.wildcard_text).toBe('%prompt%');
    expect(g['20'].inputs.model_link).toEqual(['1', 0]);
    expect(g['21'].inputs.seed).toBe('%seed%');
  });
});

describe('Batch 3C — Per-floor character appearance delta timeline', () => {
  const baseChar: RosterCharacterEntry = {
    id: makeRosterEntryId('苏晚'),
    name: '苏晚',
    aliases: ['晚晚'],
    fields: {
      ...emptyRosterFields(),
      sex: '1girl',
      hair: 'long black hair, hime cut',
      eyes: 'amber eyes',
      outfit: 'white school uniform, red ribbon',
    },
    rawTags: '',
    nlLock: '',
    source: 'manual',
    enabled: true,
    updatedAt: '2026-12-07T00:00:00.000Z',
  };

  it('resolves floor-accurate outfits without leaking future floor changes backwards', () => {
    let timeline: Record<string, CharacterFloorSnapshot[]> = {};
    timeline = recordFloorSnapshotInTimeline(timeline, '苏晚', {
      mesId: 12,
      outfit: 'black evening gown, pearl necklace',
      note: '宴会换装',
    }).next;
    // Consecutive identical outfit on floor 14 should be deduplicated
    const dupAttempt = recordFloorSnapshotInTimeline(timeline, '苏晚', {
      mesId: 14,
      outfit: 'black evening gown, pearl necklace',
    });
    expect(dupAttempt.changed).toBe(false);

    timeline = recordFloorSnapshotInTimeline(timeline, '苏晚', {
      mesId: 25,
      outfit: 'oversized grey hoodie, bare legs',
      note: '深夜居家',
    }).next;

    // Regenerating floor #5 (before first outfit change at #12) -> must keep initial school uniform!
    const atFloor5 = resolveRosterForTargetFloor([baseChar], 5, timeline);
    expect(atFloor5[0].fields.outfit).toBe('white school uniform, red ribbon');

    // Regenerating floor #18 (between #12 and #25) -> must use #12 evening gown, NOT #25 hoodie!
    const atFloor18 = resolveRosterForTargetFloor([baseChar], 18, timeline);
    expect(atFloor18[0].fields.outfit).toBe('black evening gown, pearl necklace');

    // Generating at floor #30 -> uses #25 hoodie
    const atFloor30 = resolveRosterForTargetFloor([baseChar], 30, timeline);
    expect(atFloor30[0].fields.outfit).toBe('oversized grey hoodie, bare legs');

    // Deleting messages back to floor #20 prunes floor #25 snapshot
    const pruned = pruneTimelineSnapshotsAfterFloor(timeline, 20);
    expect(pruned.prunedCount).toBe(1);
    const afterPrune = resolveRosterForTargetFloor([baseChar], 20, pruned.next);
    expect(afterPrune[0].fields.outfit).toBe('black evening gown, pearl necklace');
  });

  it('extracts garment deltas from director plans while ignoring expressions and faceless observers', () => {
    const deltas = extractDirectorFloorSnapshots(
      {},
      [
        {
          captionZh: '雨夜换上红色和服',
          presentCharacters: [
            { name: '晚晚', dynamicTags: 'red kimono, floral obi, gentle smile, looking at viewer, upper body' },
          ],
        },
      ],
      [baseChar],
      9,
    );
    expect(deltas).toHaveLength(1);
    expect(deltas[0].name).toBe('苏晚');
    expect(deltas[0].snap.mesId).toBe(9);
    expect(deltas[0].snap.outfit).toBe('red kimono');

    // Also respects maxMesId when replaying BaiBai bbiCharChanges
    const bbiStore = [{ name: '苏晚', fields: { sex: '1girl', hair: 'long black hair', outfit: 'white shirt' } }];
    const bbiChat = [
      { swipe_id: 0, extra: {} },
      { swipe_id: 0, extra: { bbiCharChanges: { swipe: 0, ops: [{ kind: 'set', name: '苏晚', field: 'outfit', value: 'wedding dress' }] } } },
    ];
    expect(extractBaiBaiRosterEntries(bbiStore, bbiChat, 0)[0].fields.outfit).toBe('white shirt');
    expect(extractBaiBaiRosterEntries(bbiStore, bbiChat, 1)[0].fields.outfit).toBe('wedding dress');
  });
});
