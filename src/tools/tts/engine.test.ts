import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({
  chat: 'A',
  msg: { mes: '', swipe_id: 0 },
  cfg: { provider: 'openai', apiUrl: 'https://example.invalid/v1', defaultCharVoiceId: 'oai-onyx', readMode: 'full' },
  disk: new Map<string, unknown>(),
  fetch: vi.fn(async (_url, options) => new Response(JSON.parse(options.body).input)),
}));
vi.mock('../../st/st', () => ({
  ctx: () => ({ chat: [mock.msg], getCurrentChatId: () => mock.chat }),
  currentCharacter: () => ({ avatar: 'fixture' }),
  settings: () => ({ tts: mock.cfg }), toast: vi.fn(),
}));
vi.mock('../../st/store', () => ({}));
vi.mock('../../st/personas', () => ({ currentPersona: () => '' }));
vi.mock('../../ui/views', () => ({}));
vi.mock('../studio/apiVault', () => ({}));
vi.mock('../studio/sharedApi', () => ({}));
vi.mock('../../core/tavernProxyAuth', () => ({ fetchDirectApi: mock.fetch }));
vi.mock('../studio/idb', () => ({
  idbGet: async (key: string) => mock.disk.get(key),
  idbSet: async (key: string, value: unknown) => mock.disk.set(key, structuredClone(value)),
  idbDel: async (key: string) => mock.disk.delete(key),
}));

const played: Blob[] = [];
beforeEach(() => {
  vi.resetModules();
  mock.disk.clear();
  mock.chat = 'A';
  mock.cfg.provider = 'openai';
  mock.msg.swipe_id = 0;
  mock.fetch.mockClear();
  played.length = 0;
  vi.stubGlobal('localStorage', {
    getItem(key: string) { return Reflect.get(this, key); },
    setItem(key: string, value: string) { Reflect.set(this, key, value); },
    removeItem(key: string) { Reflect.deleteProperty(this, key); },
  });

  vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => {
    played.push(blob as Blob);
    return 'blob:test';
  });
  vi.stubGlobal('Audio', class extends EventTarget {
    pause() {}
    removeAttribute() {}
    async play() { queueMicrotask(() => this.dispatchEvent(new Event('ended'))); }
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('replays 20 chunks in order without another synthesis, including after reload', async () => {
  const player = await import('./engine');
  mock.msg.mes = Array.from({ length: 20 }, (_, i) => i + '测试'.repeat(105)).join('\n');
  await player.toggleSpeakChatFloor(0);
  expect(mock.fetch).toHaveBeenCalledTimes(20);
  await player.toggleSpeakChatFloor(0);
  expect(mock.fetch).toHaveBeenCalledTimes(20);
  expect(player.ttsPlaybackState.value.status).toBe('ended');
  await player.replayTts();
  vi.resetModules();
  const fresh = await import('./engine');
  await fresh.toggleSpeakChatFloor(0);
  expect(mock.fetch).toHaveBeenCalledTimes(20);
  expect(await Promise.all(played.map(b => b.text()))).toEqual(Array(4).fill(mock.msg.mes.split('\n')).flat());
});

it('isolates chats, swipe variants and selected passages, then clears saved audio', async () => {
  const player = await import('./engine');
  mock.msg.mes = '正文';
  await player.toggleSpeakChatFloor(0);
  mock.chat = 'B';
  await player.toggleSpeakChatFloor(0);
  mock.msg.swipe_id++;
  await player.toggleSpeakChatFloor(0);
  await player.speakSelectedPassage('选文', { mesId: 0 });
  await player.toggleSpeakChatFloor(0);
  expect(mock.disk.size).toBe(4);
  expect(mock.fetch).toHaveBeenCalledTimes(4);
  expect(await played.at(-1)!.text()).toBe('正文');
  await player.clearLocalTts();
  expect(mock.disk.size).toBe(0);
  await player.toggleSpeakChatFloor(0);
  expect(mock.fetch).toHaveBeenCalledTimes(5);
});

it('cancels stale lookups and refuses to bill for a missing indexed recording', async () => {
  const player = await import('./engine');
  mock.msg.mes = '短句';
  const lookup = player.toggleSpeakChatFloor(0);
  player.stopTtsPlayback();
  await lookup;
  expect(mock.fetch).not.toHaveBeenCalled();
  await player.toggleSpeakChatFloor(0);
  mock.disk.clear();
  await player.toggleSpeakChatFloor(0);
  expect(mock.fetch).toHaveBeenCalledTimes(1);
  expect((await import('../../st/st')).toast).toHaveBeenCalledWith('error', expect.stringContaining('读取失败'), '星声');
});

it('reads again with system speech without saving a recording', async () => {
  const player = await import('./engine');
  mock.cfg.provider = 'browser';
  mock.msg.mes = '系统朗读';
  class Utterance {}
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  const speak = vi.fn(u => { u.onstart(); u.onend(); });
  vi.stubGlobal('window', {
    SpeechSynthesisUtterance: Utterance,
    speechSynthesis: { getVoices: () => [{ name: '测试', lang: 'zh', voiceURI: 'test' }], cancel() {}, speak },
  });
  await player.toggleSpeakChatFloor(0);
  await player.replayTts();
  expect(speak).toHaveBeenCalledTimes(2);
  expect(mock.disk.size).toBe(0);
  expect(mock.fetch).not.toHaveBeenCalled();
});

it('ducks music, respects manual pause, advances and removes local tracks', async () => {
  const music = await import('./music');
  const player = await import('./engine');
  const audios: MusicAudio[] = [];
  class MusicAudio {
    volume = 1;
    onended!: () => void;
    play = vi.fn(async () => {});
    constructor(public src: string) { audios.push(this); }
    pause() {}
    removeAttribute() {}
  }
  vi.stubGlobal('Audio', MusicAudio);
  music.tracks.value = ['a', 'b', 'c'].map(name => new File([name], name));
  music.playMusic();
  const audio = audios[0];
  player.ttsPlaybackState.value = { ...player.ttsPlaybackState.value, status: 'playing' };
  expect(audio.volume).toBe(0.125);
  music.musicVolume.value = 0.8;
  expect(audio.volume).toBe(0.2);
  music.pauseMusic();
  player.stopTtsPlayback();
  expect(audio.volume).toBe(0.8);
  expect(audio.play).toHaveBeenCalledTimes(1);
  expect(music.musicPlaying.value).toBe(false);
  music.playMusic();
  audio.onended();
  expect(music.currentTrack.value).toBe(1);
  music.playMusic(0);
  music.removeTrack(0);
  expect(music.tracks.value[0].name).toBe('b');
  expect(music.musicPlaying.value).toBe(true);
  music.removeTrack(0);
  music.removeTrack(0);
  expect(music.musicPlaying.value).toBe(false);
});
