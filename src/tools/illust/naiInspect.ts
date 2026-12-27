import { moduleEnabled } from '../modules';
/**
 * NovelAI / AI 生图原图浏览器端解析运行时与弹窗状态管理：
 * - 双层检测：先走毫秒级二进制块读取（PNG `tEXt`/`iTXt`/`zTXt`、WebP EXIF），
 *   未命中时自动走低内存分列读取 Canvas 像素隐写水印（Stealth PNG Info：`stealth_pngcomp` / `stealth_pnginfo`）；
 * - 统一管理解析器弹窗开关与临时 `blob:` 预览 URL 生命周期回收；
 * - 提供画风预设轻量缩略图生成（优先存酒馆 `/api/images/upload`，离线回退 ~3KB WebP Data URL）与可选 AI 精筛接口。
 */
import { signal } from '@preact/signals';
import type { ParsedAiImageMeta } from '../../core/naiMeta';
import type { imageVibes } from '../../core/imageVibes';
import { uint8ToBase64 } from '../../core/illust';
import { ctx, toast } from '../../st/st';
import { callDirectorModel } from './engine';

const loadNaiMeta = () => import('../../core/naiMeta');

export type InspectorTargetTab = 'style' | 'char' | 'user' | 'params';

export interface NaiInspectorState {
  open: boolean;
  loading: boolean;
  error: string;
  fileName: string;
  previewUrl: string;
  blob: Blob | null;
  meta: ParsedAiImageMeta | null;
  vibes?: Awaited<ReturnType<typeof imageVibes>>;
  preferredTab: InspectorTargetTab;
}

const INITIAL_STATE: NaiInspectorState = {
  open: false,
  loading: false,
  error: '',
  fileName: '',
  previewUrl: '',
  blob: null,
  meta: null,
  preferredTab: 'style',
};

export const naiInspectorState = signal<NaiInspectorState>({ ...INITIAL_STATE });

export function naiInspectorOpen(): boolean {
  return naiInspectorState.value.open;
}

function revokePreviewIfNeeded(url: string): void {
  if (url && url.startsWith('blob:')) {
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
  }
}

export function closeNaiInspector(): void {
  revokePreviewIfNeeded(naiInspectorState.value.previewUrl);
  naiInspectorState.value = { ...INITIAL_STATE };
}

/**
 * 解码图片为未预乘透明通道的 ImageBitmap（保留 Alpha/RGB 最低位隐写不被色彩转换破坏）
 */
async function decodeRawBitmap(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(blob, {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      });
    } catch {
      return await createImageBitmap(blob);
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('图片解码失败'));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * 从 Canvas 中按需窄条读取隐写水印（避免在手机上一次性 getImageData 整张 4K 大图撑爆内存）：
 * 1. 先只读左起 2 列（最多 256px 高，仅约 2KB）验证 15 字节签名与 4 字节位长度；
 * 2. 命中签名后，仅读取隐写载荷实际占用的最左侧若干列！
 */
async function readStealthViaCanvas(blob: Blob): Promise<{
  stealth: { chunks: Record<string, string>; mode: 'stealth-alpha' | 'stealth-rgb' } | null;
  width: number;
  height: number;
}> {
  const bmp = await decodeRawBitmap(blob);
  const width = 'width' in bmp ? bmp.width : (bmp as HTMLImageElement).naturalWidth;
  const height = 'height' in bmp ? bmp.height : (bmp as HTMLImageElement).naturalHeight;
  try {
    if (width <= 0 || height <= 0) return { stealth: null, width: 0, height: 0 };

    const probeCols = Math.min(width, Math.max(2, Math.ceil(160 / height) + 1));
    const canvas = document.createElement('canvas');
    canvas.width = probeCols;
    canvas.height = height;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) return { stealth: null, width, height };
    g.drawImage(bmp, 0, 0);

    const probeData = g.getImageData(0, 0, probeCols, height).data;
    // 快速探测前 19 字节（15 字节签名 + 4 字节 bit 长度）
    const readHeader = (rgbMode: boolean): number | null => {
      let x = 0;
      let y = 0;
      let c = 0;
      const nextByte = (): number | null => {
        let val = 0;
        for (let b = 0; b < 8; b++) {
          if (x >= probeCols) return null;
          const idx = rgbMode ? (y * probeCols + x) * 4 + c : (y * probeCols + x) * 4 + 3;
          val = (val << 1) | (probeData[idx] & 1);
          if (rgbMode) {
            c++;
            if (c >= 3) { c = 0; y++; if (y >= height) { y = 0; x++; } }
          } else {
            y++;
            if (y >= height) { y = 0; x++; }
          }
        }
        return val;
      };
      let sig = '';
      for (let i = 0; i < 15; i++) {
        const b = nextByte();
        if (b === null) return null;
        sig += String.fromCharCode(b);
      }
      const valid = rgbMode
        ? (sig === 'stealth_rgbcomp' || sig === 'stealth_rgbinfo')
        : (sig === 'stealth_pngcomp' || sig === 'stealth_pnginfo');
      if (!valid) return null;
      const lenBuf = new Uint8Array(4);
      for (let i = 0; i < 4; i++) {
        const b = nextByte();
        if (b === null) return null;
        lenBuf[i] = b;
      }
      const bitLen = new DataView(lenBuf.buffer).getUint32(0, false);
      if (bitLen === 0 || bitLen % 8 !== 0 || bitLen > 16 * 1024 * 1024) return null;
      return bitLen;
    };

    const alphaBitLen = readHeader(false);
    const rgbBitLen = alphaBitLen === null ? readHeader(true) : null;
    if (alphaBitLen === null && rgbBitLen === null) {
      return { stealth: null, width, height };
    }

    const totalBitsNeeded = 19 * 8 + (alphaBitLen ?? Math.ceil((rgbBitLen ?? 0) / 3));
    const colsNeeded = Math.min(width, Math.ceil(totalBitsNeeded / height) + 1);

    let fullSlice = probeData;
    if (colsNeeded > probeCols) {
      canvas.width = colsNeeded;
      canvas.height = height;
      const g2 = canvas.getContext('2d', { willReadFrequently: true });
      if (!g2) return { stealth: null, width, height };
      g2.drawImage(bmp, 0, 0);
      fullSlice = g2.getImageData(0, 0, colsNeeded, height).data;
    }

    const { extractStealthChunksFromRgba } = await loadNaiMeta();
    const stealth = await extractStealthChunksFromRgba(fullSlice, Math.max(probeCols, colsNeeded), height);
    return { stealth, width, height };
  } finally {
    if ('close' in bmp && typeof bmp.close === 'function') bmp.close();
  }
}

/**
 * 解析任意图片文件/Blob 中的 NovelAI / SD / ComfyUI 元数据（无则返回 null）。
 */
export async function inspectImageBlob(blob: Blob): Promise<ParsedAiImageMeta | null> {
  const { isPngBytes, isWebpBytes, parseAiImageChunks, readPngMetadataChunks, readWebpMetadataChunks } = await loadNaiMeta();
  const bytes = new Uint8Array(await blob.arrayBuffer());

  // 第 1 层：毫秒级二进制文件块读取
  if (isPngBytes(bytes)) {
    const { chunks, width, height } = await readPngMetadataChunks(bytes);
    const direct = parseAiImageChunks(chunks, 'png-chunk', { width, height });
    if (direct) return direct;
  } else if (isWebpBytes(bytes)) {
    const webpChunks = readWebpMetadataChunks(bytes);
    const direct = parseAiImageChunks(webpChunks, 'webp-exif');
    if (direct) return direct;
  }

  // 第 2 层：透明通道 / RGB 像素最低位隐写水印读取（PNG 与无损 WebP 通用）
  if (typeof document !== 'undefined') {
    try {
      const { stealth, width, height } = await readStealthViaCanvas(blob);
      if (stealth) {
        return parseAiImageChunks(stealth.chunks, stealth.mode, { width, height });
      }
    } catch { /* 非图片或损坏流安全返回 null */ }
  }

  return null;
}

/**
 * 打开 NAI 原图解析工作台：可空手打开（展示拖拽/粘贴框），也可直接传入待解析的 File / Blob。
 */
export async function openNaiInspector(opts?: {
  blob?: Blob;
  fileName?: string;
  preferredTab?: InspectorTargetTab;
}): Promise<void> {
  if (!moduleEnabled('illust')) return;
  const preferredTab = opts?.preferredTab ?? 'style';
  if (!opts?.blob) {
    revokePreviewIfNeeded(naiInspectorState.value.previewUrl);
    naiInspectorState.value = {
      ...INITIAL_STATE,
      open: true,
      preferredTab,
    };
    return;
  }

  await loadBlobIntoInspector(opts.blob, opts.fileName || (opts.blob instanceof File ? opts.blob.name : 'image.png'), preferredTab);
}

export async function loadBlobIntoInspector(
  blob: Blob,
  fileName = 'image.png',
  preferredTab?: InspectorTargetTab,
): Promise<void> {
  const prevUrl = naiInspectorState.value.previewUrl;
  const nextUrl = URL.createObjectURL(blob);
  revokePreviewIfNeeded(prevUrl);

  const tab = preferredTab ?? naiInspectorState.value.preferredTab ?? 'style';
  naiInspectorState.value = {
    open: true,
    loading: true,
    error: '',
    fileName,
    previewUrl: nextUrl,
    blob,
    meta: null,
    preferredTab: tab,
  };

  try {
    const meta = await inspectImageBlob(blob);
    const vibes = meta && meta.generator === 'novelai' ? await (await import('../../core/imageVibes')).imageVibes(meta, fileName) : undefined;
    if (naiInspectorState.value.previewUrl !== nextUrl) return;
    if (!meta) {
      const isJpg = /\.jpe?g$/i.test(fileName) || blob.type === 'image/jpeg';
      naiInspectorState.value = {
        ...naiInspectorState.value,
        loading: false,
        meta: null,
        error: isJpg
          ? '这张图是 JPG 有损压缩格式，平台转发时已彻底抹掉了 PNG 文件头与透明通道隐写水印。请换用「发送原图」保存的 PNG / WebP 原件再试。'
          : '未在这张图片中检测到 NovelAI / SD / ComfyUI 生图参数（普通文本块与透明通道隐写水印均为空，可能已被截图或平台二次重压洗掉）。',
      };
      return;
    }
    naiInspectorState.value = {
      ...naiInspectorState.value,
      loading: false,
      meta,
      vibes,
      error: '',
    };
  } catch (e) {
    if (naiInspectorState.value.previewUrl !== nextUrl) return;
    naiInspectorState.value = {
      ...naiInspectorState.value,
      loading: false,
      meta: null,
      error: `读取图片失败：${(e as Error).message}`,
    };
  }
}

/**
 * 从当前角色卡原图（`/characters/<avatar>`）或当前穿戴 User 人设原图（`User Avatars/<id>`）直接读取 NAI 元数据
 */
export async function inspectExistingAvatar(opts: {
  kind: 'char' | 'user';
  fileId: string;
  displayName: string;
}): Promise<void> {
  const url = opts.kind === 'char'
    ? `/characters/${encodeURIComponent(opts.fileId)}`
    : `User Avatars/${encodeURIComponent(opts.fileId)}`;
  const preferredTab: InspectorTargetTab = opts.kind === 'char' ? 'char' : 'user';

  openNaiInspector({ preferredTab });
  naiInspectorState.value = {
    ...naiInspectorState.value,
    loading: true,
    fileName: `${opts.displayName} (${opts.fileId})`,
  };

  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`拉取头像原图返回 HTTP ${res.status}`);
    const blob = await res.blob();
    await loadBlobIntoInspector(blob, opts.fileId, preferredTab);
  } catch (e) {
    const msg = `无法读取「${opts.displayName}」的原始头像文件：${(e as Error).message}`;
    naiInspectorState.value = {
      ...naiInspectorState.value,
      loading: false,
      error: msg,
    };
    toast('error', msg);
  }
}

/**
 * 为画风预设生成高清轻量封面缩略图（最长边 320px WebP，约 10~18KB），适配九宫格画廊清晰展示，优先存进酒馆服务器目录，绝不塞大体积原图到设置里
 */
export async function createStyleThumbnail(blob: Blob): Promise<string> {
  if (typeof document === 'undefined') return '';
  const bmp = await decodeRawBitmap(blob);
  const srcW = 'width' in bmp ? bmp.width : (bmp as HTMLImageElement).naturalWidth;
  const srcH = 'height' in bmp ? bmp.height : (bmp as HTMLImageElement).naturalHeight;
  try {
    if (!srcW || !srcH) return '';
    const maxEdge = 320;
    const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) return '';
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, w, h);

    const thumbBlob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.82))
      ?? await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (!thumbBlob) return '';

    const bytes = new Uint8Array(await thumbBlob.arrayBuffer());
    const b64 = uint8ToBase64(bytes);
    const ext = thumbBlob.type.includes('webp') ? 'webp' : 'jpg';
    const mime = thumbBlob.type || 'image/webp';

    try {
      const c = ctx();
      const res = await fetch('/api/images/upload', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify({
          image: b64,
          format: ext,
          ch_name: 'starmap_styles',
          filename: `style_thumb_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        }),
      });
      if (res.ok) {
        const savedPath = String((await res.json())?.path ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
        if (savedPath) return savedPath;
      }
    } catch { /* 离线预览回退约 3KB 的压缩 Data URL */ }

    return `data:${mime};base64,${b64}`;
  } finally {
    if ('close' in bmp && typeof bmp.close === 'function') bmp.close();
  }
}

export async function refineStyleWithAI(rawTags: string): Promise<{ suggestedName: string; prefixTags: string; suffixTags: string }> {
  const { buildAiPromptRefineRequest, parseAiStyleRefineResponse } = await loadNaiMeta();
  const { system, user } = buildAiPromptRefineRequest(rawTags, 'style');
  const reply = await callDirectorModel(system, user);
  return parseAiStyleRefineResponse(reply);
}

export async function refineAppearanceWithAI(rawTags: string): Promise<{ subjectTag: '1girl' | '1boy' | '1other'; tags: string; outfitTags: string }> {
  const { buildAiPromptRefineRequest, parseAiAppearanceRefineResponse } = await loadNaiMeta();
  const { system, user } = buildAiPromptRefineRequest(rawTags, 'appearance');
  const reply = await callDirectorModel(system, user);
  return parseAiAppearanceRefineResponse(reply);
}
