import { describe, expect, it } from 'vitest';
import { parseAiImageChunks, readPngMetadataChunks, stripPngMetadataChunks } from './naiMeta';
import { imageVibes, imageVibeFile } from './imageVibes';
import { parseNaiv4vibePayload } from './vibe';

const encoding = btoa('example-encoded-vibe-reference-for-roundtrip');
const image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ';
function inspect(comment: object) {
  return imageVibes(parseAiImageChunks({ Source: 'NovelAI Diffusion V4.5 Curated', Comment: JSON.stringify(comment) })!, '样图.png');
}

describe('解析台 Vibe', () => {
  it('区分柏宝绘画师串清单与包含真实编码的 Vibe', () => {
    expect(() => parseNaiv4vibePayload(JSON.stringify({ format: 'bbi-artist-backup', version: 1, artists: [] }))).toThrow('导入画风');
  });
  it('按位置补读缓存并保留不同模型各自的提取度', async () => {
    const { rows } = await inspect({
      reference_image_multiple: [null], reference_image_multiple_cached: [{ data: encoding }],
      vibes: [{ name: '参考', encodings: {
        'v4full': { first: { encoding, params: { information_extracted: 0.3 } } },
        'v4-5full': { second: { encoding, params: { information_extracted: 0.7 } } },
      } }],
    });
    const [v] = parseNaiv4vibePayload(await imageVibeFile(rows).text());
    expect(v.encodings['v4full'].infoExtracted).toBe(0.3);
    expect(v.encodings['v4-5full'].infoExtracted).toBe(0.7);
    const cached = await inspect({reference_image_multiple: [null], reference_image_multiple_cached: [{data: encoding}]});
    expect(cached.rows[0].payload).toBeDefined();
  });
  it('提取编码，保留零强度、缺失提取度和索引，排除缓存密钥与精准参考', async () => {
    const { rows } = await inspect({
      reference_image_multiple_cached: [{ cache_secret_key: 'private' }, { data: encoding, cache_secret_key: 'private' }],
      reference_strength_multiple: [0.3, 0], reference_information_extracted_multiple: [0.45],
      director_reference_images: [image],
    });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ kind: '仅参数', info: 0.45, payload: undefined });
    const file = imageVibeFile(rows);
    const text = await file.text();
    expect(text).not.toContain('private');
    expect(text).not.toContain(image);
    expect(parseNaiv4vibePayload(text)[0]).toMatchObject({
      strength: 0, encodings: { 'v4-5curated': { encoding, extractionUnknown: true } },
    });
  });
  it('原图和单项参数可往返，只有参数时不生成参考', async () => {
    const { rows } = await inspect({ reference_image: image, reference_information_extracted: 0.3, reference_strength: 0.56 });
    expect(parseNaiv4vibePayload(await imageVibeFile(rows).text())[0]).toMatchObject({ image, strength: 0.56, infoExtracted: 0.3 });
    expect((await inspect({ reference_strength_multiple: [0.4] })).rows[0].payload).toBeUndefined();
  });
  it('读重复的专用块和 Base64 合集，清除元数据时不保留专用块', async () => {
    const chunk = (value: string) => {
      const data = new TextEncoder().encode(value);
      const bytes = new Uint8Array(12 + data.length);
      new DataView(bytes.buffer).setUint32(0, data.length);
      bytes.set(new TextEncoder().encode('naiV'), 4);
      bytes.set(data, 8);
      return bytes;
    };
    const png = Uint8Array.from([137,80,78,71,13,10,26,10,
      ...chunk(JSON.stringify({ name: '第一张', image })), ...chunk(btoa(JSON.stringify({ vibes: [{ name: 'second', image }] })))]);
    const { chunks } = await readPngMetadataChunks(png);
    const { rows } = await imageVibes(parseAiImageChunks(chunks)!, '图.png');
    expect(parseNaiv4vibePayload(await imageVibeFile(rows).text()).map(v => v.name)).toEqual(['第一张', 'second']);
    expect((await readPngMetadataChunks(stripPngMetadataChunks(png))).chunks).toEqual({});
  });
  it('不把未知二进制块伪装为可导入原图', async () => {
    const { rows, problem } = await inspect({ NovelAI_Vibe_Encoding_Base64: encoding });
    expect(problem).toContain('无法解码');
    expect(rows).toEqual([]);
  });
});
