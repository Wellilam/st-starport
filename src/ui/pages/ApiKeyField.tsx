import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { copyTextToClipboard } from '../../tools/notebook';
import { currentKeyBinding, readDisplayKey } from '../../tools/studio/apiKeyText';
import type { ApiMode, ApiVaultEntry } from '../../tools/studio/apiVault';
import { ctx } from '../../st/st';
import { looksLikeServiceAccount } from '../../tools/studio/vertex';

export function ApiKeyField({ label, value, source, mode, secretId, stored, placeholder, mobile, onInput, onPaste }: {
  stored?: Partial<ApiVaultEntry>;
  label: string; value: string; source: string; mode?: ApiMode; secretId?: string; placeholder: string;
  mobile?: boolean; onInput: (value: string) => void; onPaste?: (event: ClipboardEvent) => void;
}) {
  const id = useId();
  const [owner] = useState(() => ctx().extensionSettings);
  const current = () => owner === ctx().extensionSettings && (!stored || currentKeyBinding(stored));
  const valid = current();
  // A revealed key is for display only. Saving an unrelated edit must keep the original secret ID.
  const [revealed, setRevealed] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState('');
  const pending = useRef<AbortController>();
  useLayoutEffect(() => {
    setRevealed(null);
    setProblem('');
    setReading(false);
    return () => pending.current?.abort();
  }, [source, mode, secretId, stored?.apiKey, valid]);

  useLayoutEffect(() => {
    if (revealed === null && !reading) return;
    const hide = () => {
      if (!document.hidden) return;
      pending.current?.abort();
      setReading(false);
      setRevealed(null);
    };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [revealed, reading]);

  async function act(copy: boolean) {
    setProblem('');
    if (!current()) { setRevealed(null); setProblem('账号或连接已变更，请重新打开。'); return; }
    if (!copy && revealed !== null) { setRevealed(null); return; }
    let key = value.trim();
    if (looksLikeServiceAccount(key) || /[*•]{3,}/.test(key)) {
      setProblem('无法显示或复制服务账号和掩码密钥。');
      return;
    }
    if (!key && (secretId || stored?.apiKey)) {
      const controller = pending.current = new AbortController();
      setReading(true);
      try {
        key = await readDisplayKey({ source, mode, secretId, apiKey: stored?.apiKey ?? '', nativeProfileId: stored?.nativeProfileId }, controller.signal);
      }
      finally { if (!controller.signal.aborted) setReading(false); }
      if (controller.signal.aborted || !current()) return;
      if (!key) {
        setRevealed(null);
        setProblem('无法读取已存密钥，请检查酒馆是否允许显示密钥（allowKeysExposure），以及密钥是否仍有效。');
        return;
      }
    }
    if (copy) {
      if (!key || !await copyTextToClipboard(key, '已复制 API Key')) setProblem('复制失败，请显示密钥后手动复制。');
    } else setRevealed(value ? '' : key);
  }

  const link = mobile ? 'sp-im-link' : 'link';
  return <div class={mobile ? 'sp-im-field' : 'stm-api-v5-field'}>
    <div class={mobile ? 'sp-im-between' : 'stm-api-v5-between'}>
      <label htmlFor={id}>{label}</label>
      <div data-stn-part="tools" class="stm-api-v5-actions">
        <button type="button" data-stn-action="tool" class={link} disabled={reading} onClick={() => void act(false)}>
          {reading ? '读取中…' : revealed !== null ? '隐藏' : '显示'}
        </button>
        <button type="button" data-stn-intent="copy" class={link} disabled={reading || (!secretId && !stored?.apiKey && !value.trim())}
          onClick={() => void act(true)}>复制</button>
      </div>
    </div>
    <input id={id} class={mobile ? 'sp-im-input' : undefined} type={revealed === null ? 'password' : 'text'}
      autocomplete="off" autoCapitalize="off" spellcheck={false} disabled={reading} placeholder={placeholder}
      value={value || revealed || ''} onPaste={onPaste} onInput={event => {
        setProblem('');
        if (revealed !== null) setRevealed('');
        onInput(event.currentTarget.value);
      }} />
    {problem && <small role="alert">{problem}</small>}
  </div>;
}
