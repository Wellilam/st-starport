import { describe, expect, it } from 'vitest';
import { extractPresetInspectItems, favoritePromptSource, toggleFavoritePrompt, type FavoritePrompt } from '../bundled/stitcher.js';

describe('收藏预设条目', () => {
  it('同名宿主预设与外部文件分别收藏，旧收藏重载后可以独立取消', () => {
    const favorites: FavoritePrompt[] = [];
    const [item] = extractPresetInspectItems({ prompts: [{ identifier: 'main', content: '宿主' }] });
    toggleFavoritePrompt(favorites, item, 'A');
    delete favorites[0].sourceType;
    item.raw.content = '外部';
    expect(toggleFavoritePrompt(favorites, item, 'A', 'external')).toBe(true);
    const reloaded = structuredClone(favorites);
    expect(reloaded.map(f => f.prompt.content)).toEqual(['外部', '宿主']);
    expect(toggleFavoritePrompt(reloaded, item, 'A', 'external')).toBe(false);
    expect(reloaded.map(f => f.prompt.content)).toEqual(['宿主']);
    expect(toggleFavoritePrompt(reloaded, item, 'A', 'host')).toBe(false);
  });

  it('跨预设同 ID 独立收藏，能从原条目或收藏夹移除', () => {
    const favorites: FavoritePrompt[] = [];
    const [item] = extractPresetInspectItems({ prompts: [{ identifier: 'same', content: 'A' }] });
    expect(toggleFavoritePrompt(favorites, item, '预设甲')).toBe(true);
    item.raw.content = 'B';
    expect(toggleFavoritePrompt(favorites, item, '预设乙')).toBe(true);
    const picked = extractPresetInspectItems(favoritePromptSource(favorites));
    expect(picked.map(p => p.content)).toEqual(['B', 'A']);
    expect(picked[0].identifier).not.toBe(picked[1].identifier);
    expect(toggleFavoritePrompt(favorites, picked[1], null)).toBe(false);
    expect(favorites.map(f => f.source)).toEqual(['预设乙']);
    expect(toggleFavoritePrompt(favorites, item, '预设乙')).toBe(false);
    expect(favorites).toHaveLength(0);
  });

  it('保存正文和顺序表开关，重载后缝入的副本独立于原件和收藏', () => {
    const favorites: FavoritePrompt[] = [];
    const prompt = { identifier: 'main', content: '保留', role: 'user', system_prompt: true,
      injection_position: 1, injection_depth: 3, injection_order: 42, injection_trigger: ['normal'] };
    const [item] = extractPresetInspectItems({
      prompts: [prompt], prompt_order: [{ character_id: 100001, order: [{ identifier: 'main', enabled: true }] }],
    });
    toggleFavoritePrompt(favorites, item, '预设');
    prompt.injection_trigger.push('swipe');
    const reloaded = JSON.parse(JSON.stringify(favorites));
    const [picked] = extractPresetInspectItems(favoritePromptSource(reloaded));
    expect(picked).toMatchObject({ content: '保留', role: 'user', enabled: true, isBuiltin: false,
      raw: { injection_position: 1, injection_depth: 3, injection_order: 42, injection_trigger: ['normal'] } });
    expect(picked.identifier).not.toBe('main');
    (picked.raw.injection_trigger as string[]).push('continue');
    expect(reloaded[0].prompt.injection_trigger).toEqual(['normal']);
  });

  it('不收藏宿主占位符', () => {
    const favorites: FavoritePrompt[] = [];
    const [marker] = extractPresetInspectItems({ prompts: [{ identifier: 'chatHistory', marker: true }] });
    expect(toggleFavoritePrompt(favorites, marker, '预设')).toBe(false);
    expect(favorites).toHaveLength(0);
  });
});
