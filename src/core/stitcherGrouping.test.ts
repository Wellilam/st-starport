import { describe, expect, it } from 'vitest';
import { buildPresetGroupingModel, extractPresetInspectItems } from '../bundled/stitcher';

describe('stitcher preset grouping model', () => {
  const samplePrompts = [
    { identifier: 'p1', name: '顶部越狱①', role: 'user', content: 'A' },
    { identifier: 'p2', name: '顶部越狱②', role: 'user', content: 'B' },
    { identifier: 'p3', name: '文风控制', role: 'system', content: 'C' },
    { identifier: 'p4', name: '防截断', role: 'user', content: 'D' },
  ];
  const sampleOrder = [
    {
      character_id: 100001,
      order: [
        { identifier: 'p1', enabled: true },
        { identifier: 'p2', enabled: true },
        { identifier: 'p3', enabled: false },
        { identifier: 'p4', enabled: true },
      ],
    },
  ];

  it('extracts standard baibaiToolkit.presetPromptGroups with real group names', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        baibaiToolkit: {
          presetPromptGroups: {
            groups: [
              { id: 'g_jb', name: '破限越狱模块', enabled: true },
              { id: 'g_style', name: '核心文风包', enabled: false },
            ],
            prompts: {
              p1: { groupId: 'g_jb' },
              p2: { groupId: 'g_jb' },
              p3: 'g_style',
            },
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    expect(model.hasExplicitGroup).toBe(true);
    expect(model.groupCount).toBe(2);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups.map((g) => g.groupName)).toEqual(['破限越狱模块', '核心文风包']);
    expect(groups[1]?.groupEnabled).toBe(false);
  });

  it('extracts baibai_toolkit snake_case & group-embedded promptIds variants', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        baibai_toolkit: {
          presetPromptGroups: {
            groups: [
              { id: 'g1', title: '前置世界观模块', promptIds: ['p1', 'p2'] },
            ],
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups).toHaveLength(1);
    expect(groups[0]?.groupName).toBe('前置世界观模块');
    expect(groups[0]?.items).toHaveLength(2);
  });

  it('extracts Luker native extensions.luker.prompt_groups including nested hierarchy', () => {
    const preset = {
      prompts: samplePrompts,
      prompt_order: sampleOrder,
      extensions: {
        luker: {
          prompt_groups: [
            { id: 'root', name: '全局控制', parentId: null, identifiers: ['p1', 'p2', 'p3'] },
            { id: 'sub', name: '越狱子组', parentId: 'root', identifiers: ['p1', 'p2'] },
          ],
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups.map((g) => g.groupName)).toEqual(['全局控制 / 越狱子组', '全局控制']);
  });

  it('infers clean visual header title when explicit group name is left as placeholder', () => {
    const preset = {
      prompts: [
        { identifier: 'h1', name: '┏━━ 状态栏与思维链 ━━┓', role: 'system', content: '' },
        { identifier: 'p1', name: '状态栏正文', role: 'system', content: 'status' },
      ],
      prompt_order: [
        {
          character_id: 100001,
          order: [
            { identifier: 'h1', enabled: true },
            { identifier: 'p1', enabled: true },
          ],
        },
      ],
      extensions: {
        baibaiToolkit: {
          presetPromptGroups: {
            groups: [{ id: 'g_unnamed', name: '柏宝组', enabled: true }],
            prompts: {
              h1: { groupId: 'g_unnamed' },
              p1: { groupId: 'g_unnamed' },
            },
          },
        },
      },
    };
    const items = extractPresetInspectItems(preset).filter((x) => x.inOrder);
    const model = buildPresetGroupingModel(items, preset);
    const groups = model.entries.filter((e) => e.kind === 'group');
    expect(groups[0]?.groupName).toBe('状态栏与思维链');
  });
});
