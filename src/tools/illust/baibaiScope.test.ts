import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { settings, type Any } from '../../st/st';

let room: Any;
let engine: typeof import('./engine');
const candidate = (name: string, tag: string) => ({ name, tag: '1girl, ' + tag });
beforeEach(async () => {
  room = {
    extensionSettings: { baibai_image: { enabled: true } },
    characters: [{name:'同名',avatar:'A.png'},{name:'同名',avatar:'B.png'},{name:'单卡',avatar:'C.png'}],
    characterId: 0, chat: [], chatMetadata: {}, powerUserSettings: {personas:{}},
    saveSettingsDebounced: vi.fn(), eventTypes: {}, eventSource: {on:vi.fn(), emit:vi.fn()},
  };
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>room}, addEventListener:vi.fn(), location:{origin:'https://test.invalid'}});
  vi.stubGlobal('document',{getElementById:()=>null, querySelector:()=>null, querySelectorAll:()=>[], addEventListener:vi.fn()});
  settings().illust = {baibaiImportedAt:'already imported'};
  engine = await import('./engine');
}, 15000);
afterEach(() => vi.unstubAllGlobals());

it.each(['baibai_image', 'baibai_image_fushu'])('keeps %s chat appearances in the current save even on full sync', key => {
  const a = {[key + '_char_tags']: [candidate('同名','red hair'), candidate('单卡','blue hair')]};
  const b = {[key + '_char_tags']: [candidate('同名','brown hair')]};
  for (const [meta, tags] of [[a,'red hair'], [b,'brown hair'], [{},undefined], [a,'red hair']] as const) {
    room.chatMetadata = meta;
    engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
    expect(engine.getEffectiveChatRosterState().entries[0]?.rawTags).toBe(tags);
    expect(settings().charAppearances).toEqual({});
    expect(settings().charRoster).toEqual({});
  }
});

it('reads fork-only legacy tags without migrating settings or accepting stale chat API rows', () => {
  delete room.extensionSettings.baibai_image;
  room.extensionSettings.baibai_image_fushu = {enabled:true};
  settings().illust = {steps:29};
  const old = {...candidate('同名','violet hair'), fields:{hair:''}, raw:'', scope:'chat'};
  const getCharacters = vi.fn(() => ({characters:[old]}));
  (window as Any).STBaiBaiImage = (window as Any).STBaiBaiImageFushu = {getCharacters};
  room.chatMetadata.baibai_image_fushu_char_tags = {entries:[old]};
  const bundle = engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
  expect(bundle.found).toBe(true);
  expect(bundle.charCandidates).toMatchObject([{provider:'fushu',scope:'chat',tags:'violet hair'}]);
  expect(getCharacters).toHaveBeenCalledTimes(1);
  expect(settings().illust).toEqual({steps:29});
  room.chatMetadata = {};
  expect(engine.syncFromBaiBaiImage({silent:true}).charCandidates).toEqual([]);
  expect(engine.getEffectiveChatRosterState().entries).toEqual([]);
});

it('never borrows a global identity from the other provider or binds a shared card/persona name', () => {
  room.powerUserSettings.personas = {'P.png':' 单卡 '};
  room.extensionSettings.baibai_image_char_global = [candidate('单卡','green hair')];
  room.chatMetadata.baibai_image_fushu_char_tags = [candidate('单卡','blue hair')];
  (window as Any).STBaiBaiImage = (window as Any).STBaiBaiImageFushu = {
    getCharacters: () => ({characters:[{...candidate('单卡','blue hair'),scope:'chat'}]}),
  };
  for (const primary of [(window as Any).STBaiBaiImageFushu, {getCharacters:()=>({characters:[]})}]) {
    (window as Any).STBaiBaiImage = primary;
    engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
    expect(settings().charAppearances).toEqual({});
    expect(settings().personaAppearances).toEqual({});
  }
  expect(engine.getEffectiveChatRosterState().entries[0].rawTags).toBe('blue hair');
  room.chatMetadata = {};
  engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
  expect(engine.getEffectiveChatRosterState().entries[0].rawTags).toBe('green hair');
  expect(settings().charAppearances).toEqual({});
  expect(settings().personaAppearances).toEqual({});
});

it('resolves late registration by provider and only accepts explicit public globals', () => {
  const api = (hair:string) => ({getCharacters: () => ({characters:[
    {...candidate('单卡',hair),fields:{hair:''},scope:'global'},candidate('其他','orange hair'),
  ]})});
  (window as Any).STBaiBaiImage = (window as Any).STBaiBaiImageFushu = api('blue hair');
  room.chat = [{extra:{bbiFushuCharChanges:{swipe:0,ops:[{kind:'new',...candidate('单卡','pink hair')}]}}}];
  const first = engine.syncFromBaiBaiImage({silent:true});
  expect(first.charCandidates).toMatchObject([{scope:'global',provider:'fushu',tags:'blue hair'}]);
  expect(engine.getEffectiveChatRosterState().entries[0].rawTags).toBe('blue hair');
  (window as Any).STBaiBaiImage = api('green hair');
  expect(engine.inspectBaiBaiSnapshot().charCandidates).toMatchObject([{provider:'original',tags:'green hair'}]);
  expect(engine.getEffectiveChatRosterState().entries[0].rawTags).toBe('green hair');
});

it('isolates a throwing provider, keeps local data and does not poll the API during rendering', () => {
  const failure = new Error('not ready');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const original = vi.fn(() => { throw failure; });
  const fushu = vi.fn(() => ({characters:[{...candidate('配角','green hair'),scope:'global'}]}));
  (window as Any).STBaiBaiImage = {getCharacters:original};
  (window as Any).STBaiBaiImageFushu = {getCharacters:fushu};
  room.chatMetadata.baibai_image_char_tags = [candidate('同名','red hair')];
  try {
    expect(engine.getEffectiveChatRosterState().entries[0].rawTags).toBe('red hair');
    expect(engine.syncFromBaiBaiImage({silent:true}).charCandidates).toHaveLength(2);
    engine.inspectBaiBaiSnapshot();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('原版'), failure);
    original.mockClear();
    fushu.mockClear();
    for (let i = 0; i < 3; i++) {
      expect(engine.getEffectiveChatRosterState().entries.map(e => e.rawTags)).toEqual(['red hair','green hair']);
    }
    expect(original).not.toHaveBeenCalled();
    expect(fushu).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
  }
});

it('preserves manual globals, persona values and tombstones on full configuration refresh', () => {
  room.powerUserSettings.personas = {'P.png':'玩家甲'};
  room.extensionSettings.baibai_image_char_global = [candidate('单卡','red hair'),candidate('玩家甲','pink hair')];
  engine.syncFromBaiBaiImage({silent:true});
  expect(settings().personaAppearances['P.png'].tags).toBe('pink hair');
  engine.setPersonaAnchor('P.png',{name:'玩家甲',subjectTag:'1girl',tags:'silver hair'});
  engine.clearCharAnchor('C.png');
  const existing = engine.getGlobalRosterEntries().find(e => e.name === '单卡')!;
  engine.upsertGlobalRosterEntry({...existing,rawTags:'violet hair',source:'manual'});
  engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
  expect(engine.getEffectiveChatRosterState().entries.find(e => e.name === '单卡')?.rawTags).toBe('violet hair');
  expect(settings().personaAppearances['P.png'].tags).toBe('silver hair');
  expect(settings().charAppearances['C.png']).toBeUndefined();
  expect(settings().deleted?.charAppearances?.['C.png']).toBeTruthy();
  engine.deleteGlobalRosterEntry(existing.id);
  engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
  expect(settings().deleted?.charRoster?.[existing.id]).toBeTruthy();
  expect(engine.getEffectiveChatRosterState().entries.some(e => e.name === '单卡')).toBe(false);
});

it('isolates per-provider floor changes and ignores other swipes and later floors', () => {
  const change = (swipe:number, value:string) => ({swipe,ops:[{kind:'set', name:'单卡', field:'hair',value}]});
  room.chatMetadata.baibai_image_fushu_char_tags = [{name:'单卡',fields:{hair:'blue hair'}}];
  room.chat = [
    {swipe_id:1,extra:{bbiCharChanges:change(1,'green hair'), bbiFushuCharChanges:change(0,'red hair')}},
    {swipe_id:0,extra:{bbiFushuCharChanges:change(0,'pink hair')}},
  ];
  expect(engine.getEffectiveChatRosterState({targetFloor:0}).entries[0].fields.hair).toBe('blue hair');
  expect(engine.getEffectiveChatRosterState({targetFloor:1}).entries[0].fields.hair).toBe('pink hair');
  settings().illust!.baibaiAutoSync = false;
  expect(engine.getEffectiveChatRosterState().entries).toEqual([]);
});

it('only fills unique global matches and respects removals and saved anchors', () => {
  room.extensionSettings.baibai_image_char_global = [candidate('同名','white hair'),candidate('单卡','pink hair')];
  const prefs = settings();
  prefs.deleted!.charAppearances = {'C.png':'2026-01-01'};
  engine.syncFromBaiBaiImage({silent:true});
  expect(Object.keys(prefs.charAppearances)).toEqual([]);
  delete prefs.deleted!.charAppearances!['C.png'];
  engine.syncFromBaiBaiImage({silent:true});
  expect(Object.keys(prefs.charAppearances)).toEqual(['C.png']);
  room.extensionSettings.baibai_image_char_global[1] = candidate('单卡','blue hair');
  engine.syncFromBaiBaiImage({silent:true});
  expect(prefs.charAppearances['C.png'].tags).toContain('pink hair');
});

it('syncs other data without enabling or disabling native chat controls', () => {
  for (const enabled of [undefined, false, true]) {
    settings().illust = enabled === undefined ? {} : {enabled};
    room.extensionSettings.baibai_image_char_global = [candidate('单卡','pink hair')];
    engine.syncFromBaiBaiImage({silent:true,overwriteConfig:true});
    expect(settings().illust?.enabled).toBe(enabled);
    expect(settings().illust?.baibaiImportedAt).toBeTruthy();
  }
});

it('only persists a real choice when changing illustration and voice settings', async () => {
  const {updateTtsConfig} = await import('../tts/engine');
  const {chatToolEnabled} = await import('../chatFeatures');
  for (const enabled of [undefined, true, false]) {
    if (enabled !== undefined) {
      engine.updateIllustConfig({enabled});
      updateTtsConfig({enabled});
    }
    engine.updateIllustConfig({steps: 23});
    updateTtsConfig({volume: 0.4});
    for (const tool of ['illust','tts'] as const) {
      expect(settings()[tool]?.enabled).toBe(enabled);
      expect(chatToolEnabled(tool, false)).toBe(enabled === true);
      expect(chatToolEnabled(tool, true)).toBe(enabled !== false);
    }
  }
});
