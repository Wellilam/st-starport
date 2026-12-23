import { effect, signal } from '@preact/signals';
import { toast } from '../../st/st';
import { ttsPlaybackState } from './engine';

export const tracks = signal<File[]>([]);
export const currentTrack = signal(0);
export const musicPlaying = signal(false);
export const musicVolume = signal(0.5);

export const musicMode = signal<'order' | 'random' | 'repeat'>('order');
export const queuedNext = signal<File | undefined>(undefined);

let audio: HTMLAudioElement | undefined;
let request = 0;

function adjustVolume() {
  const { status, chunkIndex } = ttsPlaybackState.value;
  const volume = musicVolume.value;
  if (audio) audio.volume = volume * (status === 'playing' || (status === 'loading' && chunkIndex > 0) ? 0.25 : 1);
}
effect(adjustVolume);

function unload() {
  request++;
  if (audio) {
    audio.onended = audio.onerror = null;
    audio.pause();
    URL.revokeObjectURL(audio.src);
    audio.removeAttribute('src');
    audio = undefined;
  }
  musicPlaying.value = false;
}

function musicFailed(error: unknown) {
  unload();
  toast('error', '音乐播放失败，请检查文件格式或播放权限。' + String(error), '星声');
}

export function playMusic(index = currentTrack.value) {
  if (!tracks.value.length) return;
  if (currentTrack.value !== index) {
    queuedNext.value = undefined;
    unload();
  }
  currentTrack.value = index;
  if (!audio) {
    audio = new Audio(URL.createObjectURL(tracks.value[index]));
    adjustVolume();
    audio.onerror = () => musicFailed(audio?.error?.message);
    audio.onended = () => {
      if (musicPlaying.value) stepMusic(1, true);
    };
  }
  const ticket = ++request;
  musicPlaying.value = true;
  void audio.play().catch(error => {
    if (ticket === request) musicFailed(error);
  });
}

export function stepMusic(direction: -1 | 1, ended = false) {
  const list = tracks.value;
  const current = currentTrack.value;
  if (!list.length) return;
  let next = (current + direction + list.length) % list.length;
  if (direction === 1 && queuedNext.value) next = list.indexOf(queuedNext.value);
  else if (ended && musicMode.value === 'repeat') next = current;
  else if (musicMode.value === 'random' && list.length > 1) {
    next = (current + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
  }
  if (next === current && audio) audio.currentTime = 0;
  playMusic(next);
}

export function moveTrack(from: number, to: number) {
  const list = [...tracks.value];
  const current = list[currentTrack.value];
  const [file] = list.splice(from, 1);
  list.splice(to, 0, file);
  tracks.value = list;
  currentTrack.value = list.indexOf(current);
  if (list[currentTrack.value + 1] !== queuedNext.value) queuedNext.value = undefined;
}

export function playNext(index: number) {
  const current = currentTrack.value;
  if (index === current) return;
  const file = tracks.value[index];
  moveTrack(index, index < current ? current : current + 1);
  queuedNext.value = file;
}

export function pauseMusic() {
  request++;
  audio?.pause();
  musicPlaying.value = false;
}

export function removeTrack(index: number) {
  const current = currentTrack.value;
  const resume = musicPlaying.value && current === index;
  if (current === index || tracks.value[index] === queuedNext.value) queuedNext.value = undefined;
  if (current === index) unload();
  tracks.value = tracks.value.filter((_, i) => i !== index);
  currentTrack.value = Math.max(0, Math.min(current - Number(index < current), tracks.value.length - 1));
  if (resume && tracks.value.length) playMusic();
}
