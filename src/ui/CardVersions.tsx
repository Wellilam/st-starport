import { render } from 'preact';
import { useState } from 'preact/hooks';
import { ctx, currentCharacter } from '../st/st';
import { archiveVersion, findChar, thumbnailUrl } from '../tools/cards/cards';
import { createVersion, switchVersion, versionsOf } from '../tools/cards/versions';
import { ApiDialog } from './pages/ApiV5Parts';
import { changeCardCover } from './pages/parts';
import { closeSheet, openDetail } from './views';
import './cardVersions.css';

export function openCardVersions(avatar: string) {
  const mount = document.createElement('div');
  render(<CardVersions avatar={avatar} close={() => render(null, mount)} />, mount);
}

function CardVersions({ avatar, close }: { avatar: string; close: () => void }) {
  void archiveVersion.value;
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const versions = versionsOf(avatar);
  const current = currentCharacter()?.avatar;
  const active = versions.find(v => v.avatar === current);
  const chat = ctx().getCurrentChatId();
  const source = versions.find(v => v.avatar === avatar);
  const run = async (action: () => Promise<void>) => {
    setProblem('');
    setBusy(true);
    try { await action(); }
    catch (err) { setProblem((err as Error).message); }
    finally { setBusy(false); }
  };
  return <ApiDialog title="角色版本" className="stm-card-versions" busy={busy} problem={problem} onClose={close}>
    {source && <>
      <b>{findChar(avatar)!.char.name} · {source.label}</b>
      <p>从此版复制卡面、设定和世界书绑定，聊天单独保存。绑定同一本书时，修改书中内容会影响两版。</p>
      <form onSubmit={e => {
        e.preventDefault();
        if (!busy && label.trim()) void run(async () => { await createVersion(avatar, label.trim()); setLabel(''); });
      }}>
        <input class="text_pole" data-stn-part="field" aria-label="新版本名" placeholder="新版本名，如校园篇"
          disabled={busy} value={label} onInput={e => setLabel(e.currentTarget.value)} />
        <button data-stn-intent="save" type="submit" class="stn-btn stn-btn-primary" disabled={busy || !label.trim()}>另存新版本</button>
      </form>
    </>}
    {versions.length > 1 && active && chat && <p>「复制当前聊天续聊」会在目标版本新建存档，保留原档，改用目标卡的世界书。聊天专属书、书签和其他分支不随副本迁移。</p>}
    {versions.map(v => <section key={v.avatar}>
      <img src={thumbnailUrl(v.avatar)} alt="" />
      <div>
        <b>{v.label}{v === active && ' · 当前聊天'}</b>
        <small>{v.books.join('、') || '未绑定世界书'}</small>
        <div class="stn-btn-row">
          <button class="stn-btn stn-btn-small" type="button" disabled={busy} onClick={() => {
            close(); openDetail({ kind: 'card', avatar: v.avatar }, '角色版本', '世界书');
          }}>管理世界书</button>
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => {
            const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
            input.onchange = () => {
              const file = input.files?.[0];
              if (file) void run(async () => { await changeCardCover(v.avatar, file); close(); });
            };
            input.click();
          }}>更换封面</button>
          {v !== active && <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void run(async () => {
            await switchVersion(v.avatar); closeSheet(); close();
          })}>打开此版</button>}
          {active && v !== active && chat && <button type="button" class="stn-btn stn-btn-small" disabled={busy}
            onClick={() => void run(async () => { await switchVersion(v.avatar, { avatar: current, chat }); closeSheet(); close(); })}>复制当前聊天续聊</button>}
        </div>
      </div>
    </section>)}
    <p>更换封面会打开对应版本，再由酒馆裁剪保存。</p>
  </ApiDialog>;
}
