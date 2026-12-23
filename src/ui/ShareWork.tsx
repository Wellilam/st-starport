import { useEffect, useRef, useState } from 'preact/hooks';
import { session, publishWork } from '../core/starYuanCodex';
import { inspectImageBlob } from '../tools/illust/naiInspect';
import { ActionFeedback, CheckRow, TextField } from './common';
import { IllustMobileSheet } from './IllustMobileSheet';
import { readGalleryOriginal, workFields, type Shot } from './galleryRecord';
import { Catalog } from './pages/StarYuanCodexAction';

type Fields = ReturnType<typeof workFields>;
const params = { model: '模型', sampler: '采样器', seed: '种子', steps: '步数', cfgScale: '提示词引导' };

export default function ShareWork({ url, shot, close }: { url: string; shot?: Shot; close: () => void }) {
  const [picture, setPicture] = useState<{ blob: Blob; preview: string }>();
  const [fields, setFields] = useState<Fields>();
  const [error, setError] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof publishWork>>>();
  const [busy, setBusy] = useState(false);
  const [keepMetadata, setKeepMetadata] = useState(false);
  const sending = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let preview: string;
    void readGalleryOriginal(url, controller.signal, async blob => {
      const meta = shot?.naiHistory ? null : await inspectImageBlob(blob);
      return { blob, draft: workFields(shot, meta) };
    }).then(image => {
      if (controller.signal.aborted) return;
      if (!image) throw new Error('无法读取这张原图，请选择酒馆本地的 PNG、JPEG 或 WebP 图片。');
      preview = URL.createObjectURL(image.blob);
      setPicture({ blob: image.blob, preview });
      setFields(image.draft);
    }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => {
      controller.abort();
      sending.current?.abort();
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [url]);

  async function submit() {
    if (!picture || !fields || sending.current || result) return;
    const controller = new AbortController();
    sending.current = controller;
    setBusy(true);
    setError('');
    try {
      const published = await publishWork(picture.blob, fields, { keepMetadata, signal: controller.signal });
      if (!controller.signal.aborted) setResult(published);
    } catch (e) {
      if (controller.signal.aborted) return;
      if (!session.value) setKeepMetadata(false);
      const reason = (e as Error).message;
      setError((e as Error).name === 'TimeoutError' ? '上传超时，请先查看「我的发布」。保持分享方式和参数不变可重试。' :
        reason + '。如已发布，请到星渊「我的发布」核对。');
    } finally {
      sending.current = null;
      setBusy(false);
    }
  }

  if (!session.value && !result) return <Catalog close={close} />;
  const change = (key: keyof Fields) => (value: string) => {
    setFields(prev => ({ ...prev!, [key]: value }));
    setError('');
  };
  return <IllustMobileSheet title="分享到星渊" onClose={close} busy={busy} footer={<>
    {error && <ActionFeedback text={error} tone="error" />}
    {result ? <a class="sp-im-btn primary" href={result.href} target="_blank" rel="noopener noreferrer">查看作品</a> :
      <button type="button" class="sp-im-btn primary" disabled={!fields?.prompt.trim() || busy} onClick={submit}>
        {busy ? '正在发布…' : keepMetadata ? '确认发布含元数据的原图' : '确认发布纯净图'}
      </button>}
  </>}>
    {picture && <img src={picture.preview} alt="本次分享的原图" style={{ width: '100%', maxHeight: '34dvh', objectFit: 'contain' }} />}
    {result ? <ActionFeedback tone="success" text={(result.duplicate ? '这张作品已发布，无需重复提交。' : '已发布到星渊文生图专区。') + '网页端需单独登录。'} /> :
      fields ? <fieldset data-stn-part="card" class="sp-im-card" disabled={busy} style={{ margin: 0, border: 0, minWidth: 0 }}>
        <strong>星渊登录成员可见</strong>
        <CheckRow label="本次保留原图元数据" checked={keepMetadata} onChange={checked => {
          setKeepMetadata(checked);
          setError('');
        }} />
        {keepMetadata
          ? <p role="alert">成员可下载原图，读取其中的原始提示词、画师串、种子及其他隐私信息。修改下方展示内容不会改动原图里的信息。</p>
          : <p>上传前会在本机清除图片元数据和 NovelAI 隐写信息。请检查画面和下方内容有没有泄露隐私。</p>}
        <TextField label="作品名（可选）" value={fields.title} onInput={change('title')} />
        <TextField label="正向提示词（必填）" rows={5} value={fields.prompt} onInput={change('prompt')} />
        <TextField label="负向提示词" rows={3} value={fields.negativePrompt} onInput={change('negativePrompt')} />
        <small>作品页展示框内的提示词。未记录的参数可留空。</small>
        {(Object.keys(params) as (keyof typeof params)[]).map(key =>
          <TextField key={key} label={params[key]} value={fields[key]} onInput={change(key)} />)}
      </fieldset> : !error && <ActionFeedback tone="loading" text="正在读取原图…" />}
  </IllustMobileSheet>;
}
