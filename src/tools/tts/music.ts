import { effect, signal } from '@preact/signals';
import { toast } from '../../st/st';
import { ttsPlaybackState } from './engine';

export const tracks = signal<File[]>([]);
export const currentTrack = signal(0);
export const musicPlaying = signal(false);
export const musicVolume = signal(0.5);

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
  if (currentTrack.value !== index) unload();
  currentTrack.value = index;
  if (!audio) {
    audio = new Audio(URL.createObjectURL(tracks.value[index]));
    adjustVolume();
    audio.onerror = () => musicFailed(audio?.error?.message);
    audio.onended = () => {
      const next = currentTrack.value + 1;
      if (next < tracks.value.length) playMusic(next);
      else unload();
    };
  }
  const ticket = ++request;
  musicPlaying.value = true;
  void audio.play().catch(error => {
    if (ticket === request) musicFailed(error);
  });
}

export function pauseMusic() {
  request++;
  audio?.pause();
  musicPlaying.value = false;
}

export function removeTrack(index: number) {
  const current = currentTrack.value;
  const resume = musicPlaying.value && current === index;
  if (current === index) unload();
  tracks.value = tracks.value.filter((_, i) => i !== index);
  currentTrack.value = Math.max(0, Math.min(current - Number(index < current), tracks.value.length - 1));
  if (resume && tracks.value.length) playMusic();
}
