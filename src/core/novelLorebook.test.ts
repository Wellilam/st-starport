import { expect, it } from 'vitest';
import { ensureValidWorldbookObject as normalize, extractWorldbookInspectItems as preview } from '../bundled/stitcher';

it('keeps NovelAI rules in preview and after saving and reopening', () => {
  const entries = [
    { text: 'Always', displayName: 'Rule', keys: [], enabled: true, forceActivation: true },
    { text: 'Port', keys: ['sea'], enabled: true, forceActivation: false },
    { text: 'Legacy', keys: ['old'] },
    { text: 'Off', enabled: false, forceActivation: true },
    { text: 'Original', displayName: 'Title', forceActivation: true, keys: ['old'], enabled: false,
      content: '', comment: '', constant: false, key: [], disable: false },
  ];
  const draft = normalize({ lorebookVersion: 5, entries });
  const saved = normalize(JSON.parse(JSON.stringify(draft)));
  expect(saved).toMatchObject({ lorebookVersion: 5, entries: { ...entries } });
  for (const book of [draft, saved]) {
    expect(preview(book, [0, 1, 2, 3, 4])).toMatchObject([
      { content: 'Always', title: 'Rule', constant: true, keys: [], enabled: true },
      { content: 'Port', constant: false, keys: ['sea'], enabled: true },
      { content: 'Legacy', constant: false, keys: ['old'], enabled: true },
      { content: 'Off', constant: true, enabled: false },
      { content: '', comment: '', constant: false, keys: [], enabled: true },
    ]);
  }
});

it('ignores NovelAI aliases outside a marked lorebook', () => {
  const entries = [{ text: 'Other', displayName: 'Other', forceActivation: true, keys: ['key'] }];
  for (const book of [{ entries }, { data: { character_book: { entries } } }]) {
    expect(normalize(book).entries[0]).toMatchObject({ content: '', comment: '', constant: false });
  }
});
