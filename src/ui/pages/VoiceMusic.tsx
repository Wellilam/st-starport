import { useRef } from 'preact/hooks';
import { musicPlaying, musicVolume, pauseMusic, playMusic, stepMusic, tracks } from '../../tools/tts/music';
import { MusicQueue } from '../TtsMiniPlayer';
import { StudioFold } from './StudioFold';

export function VoiceMusic() {
  const picker = useRef<HTMLInputElement>(null);
  const list = tracks.value;
  const playing = musicPlaying.value;
  return <StudioFold mobile title="本地音乐" meta={list.length ? (playing ? '播放中' : '已选') + ' · ' + list.length + ' 首' : '选曲'}>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, fontVariantNumeric: 'tabular-nums' }}>
      <small>仅在本页临时播放，不上传。朗读时音乐音量降至四分之一。</small>
      <input hidden ref={picker} type="file" accept="audio/*" multiple onChange={({ currentTarget }) => {
        tracks.value = [...list, ...Array.from(currentTarget.files!)];
        currentTarget.value = '';
      }} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" data-stn-intent="add" class="stn-btn stn-btn-small" onClick={() => picker.current!.click()}>选曲</button>
        {list.length > 0 && <>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => stepMusic(-1)}>上一首</button>
          <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => playing ? pauseMusic() : playMusic()}>{playing ? '暂停' : '播放'}</button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => stepMusic(1)}>下一首</button>
        </>}
      </div>
      {list.length > 0 && <label>音乐音量 · {Math.round(musicVolume.value * 100)}%
        <input data-stn-part="range" type="range" style={{ width: '100%' }} min="0" max="100" value={musicVolume.value * 100}
          onInput={e => { musicVolume.value = e.currentTarget.valueAsNumber / 100; }} />
      </label>}
      {list.length > 0 && <MusicQueue />}
    </div>
  </StudioFold>;
}
