import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('../../st/st', () => ({ toast: vi.fn() }));
vi.mock('./engine', () => ({ ttsPlaybackState: { value: { status: 'idle' } } }));

class MockAudio {
  currentTime = 12;
  onended!: () => void;
  play = vi.fn(async () => {});
  pause = vi.fn();
  removeAttribute() {}
  constructor(public src: string) { audios.push(this); }
}

const audios: MockAudio[] = [];
const [a, b, c, d] = ['a', 'b', 'c', 'd'].map(value => new File([value], 'same.mp3'));
let music: typeof import('./music');

beforeEach(async () => {
  vi.resetModules();
  vi.stubGlobal('Audio', MockAudio);
  audios.length = 0;
  music = await import('./music');
  music.tracks.value = [a, b, c, d];
});

afterEach(() => {
  while (music.tracks.value.length) music.removeTrack(0);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('moves same-name files across the current track without restarting it', () => {
  music.playMusic(2);
  music.playNext(0);
  expect(music.tracks.value[2]).toBe(a);
  music.playNext(3);
  music.playNext(2);
  expect(music.tracks.value).toHaveLength(4);
  expect(music.tracks.value[2]).toBe(d);
  music.moveTrack(1, 0);
  expect(music.queuedNext.value).toBeUndefined();
  music.moveTrack(0, 1);
  music.removeTrack(0);
  expect(music.tracks.value[music.currentTrack.value]).toBe(c);
  expect(audios).toHaveLength(1);
  expect(audios[0].pause).not.toHaveBeenCalled();
  expect(audios[0].play).toHaveBeenCalledTimes(1);
  expect(audios[0].currentTime).toBe(12);
});

it('removes current, last and pending entries, respecting pause and empty queue', () => {
  const revoke = vi.spyOn(URL, 'revokeObjectURL');
  music.playMusic(1);
  music.playNext(3);
  music.removeTrack(2);
  expect(music.queuedNext.value).toBeUndefined();
  music.removeTrack(1);
  expect(music.tracks.value[music.currentTrack.value]).toBe(c);
  expect(music.musicPlaying.value).toBe(true);
  music.pauseMusic();
  audios[1].onended();
  music.removeTrack(1);
  expect(music.currentTrack.value).toBe(0);
  expect(music.musicPlaying.value).toBe(false);
  music.removeTrack(0);
  music.stepMusic(1);
  music.stepMusic(-1);
  music.playMusic();
  expect(audios).toHaveLength(2);
  expect(revoke).toHaveBeenCalledTimes(2);
});

it('wraps both ways and honors one request before natural repeat, allowing manual skips', () => {
  music.stepMusic(-1);
  expect(music.currentTrack.value).toBe(3);
  audios[0].onended();
  expect(music.currentTrack.value).toBe(0);
  music.musicMode.value = 'repeat';
  music.playNext(3);
  audios[1].onended();
  expect(music.tracks.value[music.currentTrack.value]).toBe(d);
  audios[2].onended();
  expect(audios[2].currentTime).toBe(0);
  expect(audios[2].play).toHaveBeenCalledTimes(2);
  music.stepMusic(1);
  expect(music.currentTrack.value).toBe(2);
  music.stepMusic(-1);
  expect(music.currentTrack.value).toBe(1);
});

it('prioritizes the next request once then shuffles away from the current song', () => {
  music.musicMode.value = 'random';
  vi.spyOn(Math, 'random').mockReturnValue(0.99);
  music.playNext(2);
  music.stepMusic(1);
  expect(music.tracks.value[music.currentTrack.value]).toBe(c);
  audios[0].onended();
  expect(music.currentTrack.value).toBe(0);
  music.stepMusic(-1);
  expect(music.currentTrack.value).toBe(3);
  music.tracks.value.slice(1).forEach(() => music.removeTrack(0));
  audios[2].onended();
  expect(audios[2].currentTime).toBe(0);
  expect(music.currentTrack.value).toBe(0);
});
