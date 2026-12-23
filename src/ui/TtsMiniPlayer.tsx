import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { SegmentChoices } from './common';
import {
  currentTrack, moveTrack, musicMode, musicPlaying, pauseMusic, playMusic, playNext, queuedNext, removeTrack, stepMusic, tracks,
} from '../tools/tts/music';
import { useTouchStudio } from './useStudioMobile';
/**
 * 星声播放条：正在朗读时显示「谁在说 · 第几句 · 上一句 / 暂停 / 下一句 / 停止」。
 * - `floating`：全局悬浮在聊天底部（任何页面都能随手停掉）；
 * - 默认内嵌在星声工坊顶部。
 */
import { VOICE_NAME } from '../core/name';
import {
  getTtsConfig,
  replayTts,
  stepTtsChunk,
  stopTtsPlayback,
  togglePauseTtsPlayback,
  ttsPlaybackState,
} from '../tools/tts/engine';

export function MusicQueue({ compact = false }: { compact?: boolean }) {
  const list = tracks.value;
  const current = currentTrack.value;
  const container = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!compact) return;
    const box = container.current!;
    const row = box.children[current] as HTMLElement;
    box.scrollTop = row.offsetTop + (row.offsetHeight - box.clientHeight) / 2;
  }, [compact, current, list[current]]);

  return <div style={{ minWidth: 0, width: '100%', fontVariantNumeric: 'tabular-nums' }}>
    <SegmentChoices label="音乐播放模式" options={[['order', '列表循环'], ['random', '随机'], ['repeat', '单曲循环']] as const}
      value={musicMode.value} onSelect={mode => { musicMode.value = mode; }} />
    <div ref={container} style={compact ? { position: 'relative', maxHeight: '32dvh', overflowY: 'auto', overscrollBehavior: 'contain' } : undefined}>
      {list.map((file, i) => <div key={i}
        style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', minHeight: 44, borderTop: '1px solid var(--hair)' }}>
        <button type="button" class="stm-text-btn" data-stn-action="text" aria-current={i === current ? 'true' : undefined}
          style={{ flex: '1 1 96px', textAlign: 'left', minWidth: 0, minHeight: 40, whiteSpace: 'normal', overflowWrap: 'anywhere' }}
          onClick={() => playMusic(i)}>
          {i === current ? <b>{musicPlaying.value ? '正在播放' : '当前'} · </b> : file === queuedNext.value ? <b>下一首 · </b> : (i + 1) + '. '}{file.name}
        </button>
        <div class="stm-voice-player-btns" style={{ marginLeft: 'auto' }}>
          <button type="button" class="stn-btn stn-btn-small stn-btn-ghost" title="下一首播放" aria-label={'下一首播放 ' + file.name}
            disabled={i === current || file === queuedNext.value} onClick={() => playNext(i)}>接播</button>
          <button type="button" class="stn-titlebar-btn" title="上移" aria-label={'上移 ' + file.name}
            disabled={!i} onClick={() => moveTrack(i, i - 1)}><i class="fa-solid fa-arrow-up" /></button>
          <button type="button" class="stn-titlebar-btn" title="下移" aria-label={'下移 ' + file.name}
            disabled={i === list.length - 1} onClick={() => moveTrack(i, i + 1)}><i class="fa-solid fa-arrow-down" /></button>
          <button type="button" class="stn-titlebar-btn" data-stn-intent="delete" title="移除" aria-label={'移除 ' + file.name}
            onClick={() => removeTrack(i)}><i class="fa-solid fa-xmark" /></button>
        </div>
      </div>)}
    </div>
  </div>;
}

function MiniMusic({ onHide }: { onHide?: () => void }) {
  const [open, setOpen] = useState(false);
  const playing = musicPlaying.value;
  return <div style={{ flex: '1 0 100%', minWidth: 0 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <button type="button" class="stm-text-btn" data-stn-action="text" aria-expanded={open} aria-label="音乐队列"
        style={{ flex: 1, minWidth: 0, textAlign: 'left' }} onClick={() => setOpen(!open)}>
        <i class="fa-solid fa-list" /> 队列 {currentTrack.value + 1}/{tracks.value.length}
        <span style={{ display: 'block' }} class="stm-voice-player-text">{tracks.value[currentTrack.value].name}</span>
      </button>
      <button type="button" class="stn-titlebar-btn" aria-label="上一首" onClick={() => stepMusic(-1)}><i class="fa-solid fa-backward-step" /></button>
      <button type="button" class="stn-titlebar-btn" aria-label={playing ? '暂停音乐' : '播放音乐'} onClick={() => playing ? pauseMusic() : playMusic()}>
        <i class={playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'} />
      </button>
      <button type="button" class="stn-titlebar-btn" aria-label="下一首" onClick={() => stepMusic(1)}><i class="fa-solid fa-forward-step" /></button>
      {!playing && onHide && <button type="button" class="stn-titlebar-btn" aria-label="隐藏音乐条" onClick={onHide}>
        <i class="fa-solid fa-xmark" />
      </button>}
    </div>
    {open && <MusicQueue compact />}
  </div>;
}

export function TtsMiniPlayer({ floating = false }: { floating?: boolean }) {
  const mobile = useTouchStudio();
  const st = ttsPlaybackState.value;
  const [hidden, setHidden] = useState(false);
  const playing = musicPlaying.value;
  useLayoutEffect(() => {
    if (playing) setHidden(false);
  }, [playing]);
  const music = floating && tracks.value.length > 0 && !hidden;
  if (st.status === 'idle' && !music) {
    if (floating || mobile) return null;
    return (
      <div data-stn-frame="card" class="stm-voice-player is-idle">
        <i class="fa-solid fa-microphone-lines" aria-hidden="true" />
        <span class="stm-voice-player-text">还没有在朗读。点聊天楼层右上角的 <i class="fa-solid fa-volume-high" aria-hidden="true" />、或框选文字点「朗读」即可开播。</span>
      </div>
    );
  }

  return <div data-stn-frame="card" class={`stm-voice-player ${floating ? 'is-floating stn-scope' : ''} ${st.status === 'error' ? 'is-error' : ''}`}
    style={{ flexWrap: 'wrap', ...(floating && { maxHeight: 'calc(100dvh - 110px)', overflowY: 'auto' }) }}
    role="region" aria-label={`${VOICE_NAME}播放控制`}>
    {st.status !== 'idle' && <SpeechControls />}
    {music && <MiniMusic onHide={() => setHidden(true)} />}
  </div>;
}

function SpeechControls() {
  const st = ttsPlaybackState.value;
  if (st.status === 'ended') {
    const system = getTtsConfig().provider === 'browser';
    return <>
      <small style={{ flex: '1 1 100px', overflowWrap: 'anywhere' }}>{st.sourceLabel} · {system ? '系统朗读无录音' : '已播完'}</small>
      <button type="button" class="stn-btn stn-btn-small" onClick={() => void replayTts()}>{system ? '再次朗读' : '重播'}</button>
      <button type="button" class="stn-titlebar-btn" aria-label="关闭播放条" onClick={stopTtsPlayback}>
        <i class="fa-solid fa-xmark" />
      </button>
    </>;
  }
  const busy = st.status === 'loading';
  const isError = st.status === 'error';
  const progress = st.totalChunks > 0 ? `${st.chunkIndex + 1}/${st.totalChunks}` : '';

  return (
    <>
      <span class={`stm-voice-player-dot ${st.status}`} aria-hidden="true" />
      <div class="stm-voice-player-main">
        <div class="stm-voice-player-meta">
          <b>{st.currentSpeaker || VOICE_NAME}</b>
          <small>
            {st.sourceLabel}
            {progress ? ` · 第 ${progress} 句` : ''}
            {busy ? ' · 加载中…' : ''}
          </small>
        </div>
        <div class="stm-voice-player-text" title={isError ? st.error : st.currentText}>
          {isError ? st.error : st.currentText}
        </div>
      </div>
      <div class="stm-voice-player-btns">
        <button
          type="button"
          class="stn-titlebar-btn"
          title="上一句"
          aria-label="上一句"
          disabled={st.chunkIndex <= 0}
          onClick={() => stepTtsChunk(-1)}
        >
          <i class="fa-solid fa-backward-step" />
        </button>
        <button
          type="button"
          class="stn-titlebar-btn"
          title={st.status === 'paused' ? '继续' : '暂停'}
          aria-label={st.status === 'paused' ? '继续' : '暂停'}
          disabled={busy || isError}
          onClick={() => togglePauseTtsPlayback()}
        >
          <i class={`fa-solid ${st.status === 'paused' ? 'fa-play' : 'fa-pause'}`} />
        </button>
        <button
          type="button"
          class="stn-titlebar-btn"
          title="下一句"
          aria-label="下一句"
          disabled={st.chunkIndex >= st.totalChunks - 1}
          onClick={() => stepTtsChunk(1)}
        >
          <i class="fa-solid fa-forward-step" />
        </button>
        <button data-stn-intent="stop" data-stn-part="icon"
          type="button"
          class="stn-titlebar-btn"
          title="停止朗读"
          aria-label="停止朗读"
          onClick={() => stopTtsPlayback()}
        >
          <i class="fa-solid fa-stop" />
        </button>
      </div>
    </>
  );
}
