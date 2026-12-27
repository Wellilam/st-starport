import { vibeChunkKey, type ParsedAiImageMeta } from './naiMeta';
import { VIBE_ENCODING_KEY, stripDataUrlPrefix, vibeModelKey } from './vibe';

type Fields = Record<string, unknown>;
const object = (value: unknown): Fields => value && typeof value === 'object' ? value as Fields : {};
const entries = (value: unknown): unknown[] => Array.isArray(value) ? value : value == null ? [] : [value];
const unit = (value: unknown) => typeof value === 'number' && value >= 0 && value <= 1 ? value : undefined;

interface Reference {
  name: string;
  strength?: number;
  info?: number;
  kind: string;
  payload?: Fields;
}

async function decodeChunk(raw: unknown): Promise<unknown> {
  if (typeof raw !== 'string') return raw;
  let text = raw.trim();
  if (!/^[\[{]/.test(text)) {
    const bytes = Uint8Array.from(atob(stripDataUrlPrefix(text)), c => c.charCodeAt(0));
    const format = bytes[0] === 0x1f && bytes[1] === 0x8b ? 'gzip' : bytes[0] === 0x78 ? 'deflate' : null;
    if (!format) text = new TextDecoder().decode(bytes);
    else {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
      let size = 0;
      text = await new Response(stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.byteLength;
          if (size > 32 * 1024 * 1024) throw new RangeError('解压后的 Vibe 数据块超过 32 MB。');
          controller.enqueue(chunk);
        },
      }))).text();
    }
  }
  return JSON.parse(text);
}

/** 只读取原图明确保存的参考。缓存密钥、精准参考和成图本身都不能当作 Vibe 编码。 */
export async function imageVibes(meta: ParsedAiImageMeta, fileName: string) {
  const chunks = meta.rawChunks;
  let p: Fields = {};
  if (chunks.Comment?.trimStart().startsWith('{')) {
    try { p = object(JSON.parse(chunks.Comment)); }
    catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { rows: [], problem: '原图参数不完整，无法读取 Vibe。' };
    }
  }
  const stem = fileName.replace(/\.[^.]+$/, '') || '原图';
  const strengths = entries(p.reference_strength_multiple ?? p.reference_strength);
  const infos = entries(p.reference_information_extracted_multiple ?? p.reference_information_extracted);
  const embedded: Fields[] = [];
  let problem = '';
  for (const [key, raw] of [...Object.entries(chunks), ...Object.entries(p)]) {
    if (!vibeChunkKey.test(key)) continue;
    try {
      const data = await decodeChunk(raw);
      for (const node of entries(object(data).vibes ?? data)) {
        const item = object(node);
        if (item.image || item.encodings || typeof node === 'string' || item.encoding)
          embedded.push(typeof node === 'string' ? { encoding: node } : item);
        else problem = '有无法识别的 Vibe 数据块，未导入该部分。';
      }
    } catch (error) {
      if (error instanceof RangeError) { problem = error.message; continue; }
      if (!(error instanceof SyntaxError || error instanceof DOMException || error instanceof TypeError)) throw error;
      problem = '检测到无法解码的 Vibe 数据块，未导入该部分。';
    }
  }
  const raw = entries(p.reference_image_multiple);
  const cached = entries(p.reference_image_multiple_cached);
  const single = entries(p.reference_image);
  const model = meta.inferredNaiModel;
  const modelKey = vibeModelKey(model || '');
  const count = Math.max(embedded.length, raw.length, cached.length, single.length, strengths.length, infos.length);
  const rows: Reference[] = [];
  for (let i = 0; i < count; i++) {
    const item = embedded[i] ?? {};
    const imported = object(item.importInfo);
    const original = object(item.encodings);
    const encodings: Record<string, Fields> = Object.create(null);
    let knownInfo: number | undefined;
    for (const [key, group] of Object.entries(original)) {
      for (const [hash, value] of Object.entries(object(group))) {
        const entry = object(value);
        if (typeof entry.encoding !== 'string' || !entry.encoding.trim()) continue;
        const params = object(entry.params);
        const extracted = unit(params.information_extracted);
        knownInfo ??= extracted;
        const variants = encodings[key] ??= Object.create(null);
        variants[hash] = { encoding: entry.encoding, params: { information_extracted: extracted } };
      }
    }
    const strength = unit(strengths[i]) ?? unit(imported.strength) ?? unit(item.strength);
    const info = unit(infos[i]) ?? unit(imported.information_extracted) ?? knownInfo;
    const name = typeof item.name === 'string' && item.name.trim() ? item.name : stem + ' · Vibe ' + (i + 1);
    const data = item.image || item.encoding || object(raw[i]).data || (typeof raw[i] === 'string' && raw[i])
      || object(cached[i]).data || (typeof cached[i] === 'string' && cached[i]) || single[i];
    const blob = typeof data === 'string' ? stripDataUrlPrefix(data) : '';
    const valid = blob.length >= 32 && /^[a-zA-Z0-9+/]+={0,2}$/.test(blob);
    const image = valid && /^(iVBORw0KGgo|\/9j\/|UklGR|R0lGOD)/.test(blob) ? blob : '';
    const inferred = valid && !image && !item.image && !Object.keys(encodings).length;
    if (inferred) {
      const key = modelKey === 'v3' ? 'v4-5full' : modelKey;
      encodings[key] = { [VIBE_ENCODING_KEY]: { encoding: blob, params: { information_extracted: info } } };
    }
    const keys = Object.keys(encodings);
    const kind = image ? '参考图' : keys.length ? '编码 · ' + keys.join('、') + (inferred ? '（推测）' : '') : '仅参数';
    const payload = image || keys.length ? {
      identifier: 'novelai-vibe-transfer', version: 1, type: image ? 'image' : 'encoding',
      name, image, encodings, importInfo: { model: keys[0] || modelKey, strength, information_extracted: info },
    } : undefined;
    rows.push({ name, strength, info, kind, payload });
  }
  return { rows, problem };
}

export function imageVibeFile(rows: Reference[]) {
  const vibes = rows.flatMap(row => row.payload ? [row.payload] : []);
  const single = vibes.length === 1;
  const content = single ? vibes[0] : { identifier: 'novelai-vibe-transfer-bundle', version: 1, vibes };
  return new File([JSON.stringify(content)], single ? '原图参考.naiv4vibe' : '原图参考.naiv4vibebundle', { type: 'application/json' });
}
