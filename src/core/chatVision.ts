/**
 * 聊天输入框「防 413 智能压图 + 多模态识图防呆守护」纯逻辑层：
 * 1. 超大图（> 380KB 或长边超 1280/1440px）自动离线压缩，PNG/WebP 保透明底，GIF 动图原样保留；
 * 2. 识别当前模型是否为纯文本模型（如 DeepSeek V3/R1），避免盲目开启 media_inlining 导致 400 报错；
 * 3. 多模态模型被旧预设悄悄关掉 media_inlining 时自动开启。
 */

export const IMAGE_COMPRESS_THRESHOLD_BYTES = 380 * 1024;
export const DESKTOP_IMAGE_MAX_EDGE = 1440;
export const MOBILE_IMAGE_MAX_EDGE = 1280;
export const ANIMATED_GIF_WARN_BYTES = 4 * 1024 * 1024;

export type VisionSupportKind = 'supported' | 'text-only' | 'unknown';

export function formatFileBytes(bytes: number): string {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function shouldCompressChatImage(
  file: { type?: string; size?: number } | null | undefined,
  opts: { maxBytes?: number } = {},
): boolean {
  if (!file || typeof file !== 'object') return false;
  const mime = String(file.type || '').toLowerCase();
  if (!mime.startsWith('image/')) return false;
  // GIF 动图表情包与 SVG 矢量图不经静态画布重编码，保留动态效果
  if (mime === 'image/gif' || mime === 'image/svg+xml') return false;
  const maxBytes = opts.maxBytes ?? IMAGE_COMPRESS_THRESHOLD_BYTES;
  return Number(file.size || 0) > maxBytes;
}

/**
 * 判断当前模型对原生图片输入（image_url / inlineData）的支持情况：
 * - `supported`：明确支持识图的多模态模型（Claude 3/4, Gemini, GPT-4o/4.1/5, Grok, Qwen-VL, GLM-4V 等）
 * - `text-only`：明确不支持原生多模态图片的纯文本模型（如 DeepSeek-V3 / DeepSeek-R1 / QwQ 等），强开会报 400
 * - `unknown`：反代自定义别名或未知模型
 */
export function classifyModelVisionSupport(modelId: string): VisionSupportKind {
  const m = String(modelId || '').trim().toLowerCase();
  if (!m) return 'unknown';

  // 先匹配带明确视觉后缀的模型（避免 deepseek-vl 被后面的 deepseek 纯文规则误伤）
  if (
    /(?:^|[-_/])(vl|vision|omni|multimodal|pixtral|llava|minicpm-v|internvl|cogvlm)(?:$|[-_/\d.])/.test(m) ||
    /qwen.*-vl|glm-4v|deepseek-vl|yi-vision|step-1v/.test(m)
  ) {
    return 'supported';
  }

  // 明确仅支持纯文本的主流模型（发 image_url 块在多数中转/官方接口会直接 HTTP 400）
  if (
    /deepseek-(?:chat|reasoner|coder|v2|v3|r1)\b/.test(m) ||
    /^deepseek$/i.test(m) ||
    /\b(?:qwq|yi-lightning|yi-large|command-r|ernie-speed|moonshot-v1-(?:8k|32k|128k)$)/.test(m) ||
    /\bgpt-3\.5\b/.test(m)
  ) {
    return 'text-only';
  }

  // 主流原生多模态家族
  if (
    /claude-3|claude-(?:sonnet|opus|haiku)-4|claude-4/.test(m) ||
    /\bgemini-(?:1\.5|2|2\.5|3|pro|flash|exp)/.test(m) ||
    /\bgpt-(?:4o|4\.1|4\.5|5|4-turbo|4-vision)/.test(m) ||
    /\b(?:o1|o3|o4-mini)(?:$|[-_])/.test(m) ||
    /\bgrok-(?:2|3|4)/.test(m) ||
    /\bllama-(?:3\.2-(?:11b|90b)|4)\b/.test(m) ||
    /\bmistral-(?:large-2411|small-3\.[12]|medium-3)\b/.test(m) ||
    /\bmoonshot-v1-.*vision|\bkimi-latest|\bkimi-k2\.5/.test(m)
  ) {
    return 'supported';
  }

  return 'unknown';
}

function replaceExt(name: string, ext: string): string {
  const base = String(name || 'image').replace(/\.[^./\\]+$/, '') || 'image';
  return `${base}.${ext}`;
}

async function decodeImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(file);
    return {
      source: bmp,
      width: bmp.width,
      height: bmp.height,
      cleanup: () => bmp.close?.(),
    };
  }
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width || 0,
        height: img.naturalHeight || img.height || 0,
        cleanup: () => URL.revokeObjectURL(objUrl),
      });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objUrl);
      reject(err);
    };
    img.src = objUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((b) => resolve(b || null), mime, quality);
  });
}

export interface CompressedImageResult {
  file: File;
  compressed: boolean;
  origBytes: number;
  newBytes: number;
}

export async function compressChatImageFile(
  file: File,
  opts: {
    maxBytes?: number;
    maxEdge?: number;
    quality?: number;
    isMobile?: boolean;
  } = {},
): Promise<CompressedImageResult> {
  const origBytes = Number(file?.size || 0);
  const mime = String(file?.type || '').toLowerCase();
  if (!file || !mime.startsWith('image/') || mime === 'image/gif' || mime === 'image/svg+xml') {
    return { file, compressed: false, origBytes, newBytes: origBytes };
  }

  const maxBytes = opts.maxBytes ?? IMAGE_COMPRESS_THRESHOLD_BYTES;
  const maxEdge = opts.maxEdge ?? (opts.isMobile ? MOBILE_IMAGE_MAX_EDGE : DESKTOP_IMAGE_MAX_EDGE);
  const quality = opts.quality ?? 0.84;

  let decoded: Awaited<ReturnType<typeof decodeImageSource>> | null = null;
  try {
    decoded = await decodeImageSource(file);
    const { source, width, height } = decoded;
    if (!width || !height) {
      return { file, compressed: false, origBytes, newBytes: origBytes };
    }

    const longest = Math.max(width, height);
    if (longest <= maxEdge && origBytes <= maxBytes) {
      return { file, compressed: false, origBytes, newBytes: origBytes };
    }

    const scale = longest > maxEdge ? maxEdge / longest : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      canvas.width = 0;
      canvas.height = 0;
      return { file, compressed: false, origBytes, newBytes: origBytes };
    }

    // PNG / WebP 优先输出 WebP 以保留表情包透明底；普通照片输出高兼容 JPEG
    const preferWebp = mime === 'image/png' || mime === 'image/webp';
    const outMime = preferWebp ? 'image/webp' : 'image/jpeg';
    if (outMime === 'image/jpeg') {
      ctx2d.fillStyle = '#ffffff';
      ctx2d.fillRect(0, 0, targetW, targetH);
    }
    ctx2d.drawImage(source, 0, 0, targetW, targetH);

    let blob = await canvasToBlob(canvas, outMime, quality);
    if ((!blob || blob.type !== outMime) && outMime === 'image/webp') {
      ctx2d.fillStyle = '#ffffff';
      ctx2d.globalCompositeOperation = 'destination-over';
      ctx2d.fillRect(0, 0, targetW, targetH);
      ctx2d.globalCompositeOperation = 'source-over';
      blob = await canvasToBlob(canvas, 'image/jpeg', quality);
    }

    // 立即归零画布释放手机端 WebKit 显存纹理
    canvas.width = 0;
    canvas.height = 0;

    if (!blob || (blob.size >= origBytes && longest <= maxEdge)) {
      return { file, compressed: false, origBytes, newBytes: origBytes };
    }

    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const nextFile = new File([blob], replaceExt(file.name, ext), {
      type: blob.type || 'image/jpeg',
      lastModified: Date.now(),
    });
    return {
      file: nextFile,
      compressed: true,
      origBytes,
      newBytes: nextFile.size,
    };
  } catch {
    return { file, compressed: false, origBytes, newBytes: origBytes };
  } finally {
    decoded?.cleanup();
  }
}
