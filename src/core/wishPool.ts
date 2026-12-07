/**
 * 星港 · 许愿池核心纯逻辑（前后端同构规范）：
 * - 统一校验反馈分类、标题自动提取、安全文件名转写、图片体积与数量约束；
 * - 生成方便人类直接阅读且方便本地 AI 批量扫描处理的 `wishes/YYYY-MM-DD_HHmmss_分类_标题_短ID.md` 与 `wishes/assets/*` 归档结构；
 * - 支持将同一套图文结构无损打包为离线 `.zip` 兜底包。
 */
import { buildZipArchive } from './illust';

/**
 * 默认许愿池 HTTPS 收信中转地址（经 Cloudflare CDN 保护，不暴露源站与密钥；玩家端开箱即用零配置）。
 */
export const DEFAULT_WISH_ENDPOINT = 'https://cpa.graxiv.com/starport-wish/api/wish';

export const MAX_WISH_IMAGES = 4;
export const MAX_WISH_IMAGE_BYTES = 1_500_000; // 单图压缩后上限 1.5 MB
export const MAX_WISH_CONTENT_LEN = 5000;
export const MAX_WISH_TITLE_LEN = 80;

export type WishCategory = 'wish' | 'ui' | 'bug' | 'other';

export interface WishCategoryMeta {
  id: WishCategory;
  label: string;
  shortTag: string;
  icon: string;
  placeholder: string;
}

export const WISH_CATEGORIES: readonly WishCategoryMeta[] = [
  {
    id: 'wish',
    label: '功能许愿',
    shortTag: '许愿',
    icon: 'fa-wand-magic-sparkles',
    placeholder: '说说你想要什么新功能、希望它在什么场景下怎么运作…（支持在框内直接 Ctrl+V 粘贴参考图）',
  },
  {
    id: 'ui',
    label: '界面与体验',
    shortTag: '体验',
    icon: 'fa-palette',
    placeholder: '哪里的按钮不好点、排版太挤、字号或配色看着累？截张图丢进来最直观…',
  },
  {
    id: 'bug',
    label: 'Bug 报错',
    shortTag: '报错',
    icon: 'fa-bug',
    placeholder: '说说当时点了哪里、出现了什么异常或报错提示…（可直接 Ctrl+V 粘贴报错截图）',
  },
  {
    id: 'other',
    label: '碎碎念 / 其他',
    shortTag: '其他',
    icon: 'fa-comment-dots',
    placeholder: '使用感受、脑洞建议或任何想和作者说的话…',
  },
] as const;

export interface WishImagePayload {
  name: string;
  mime: string;
  /** 不含 `data:image/...;base64,` 前缀的纯 Base64 字符串 */
  base64: string;
  width?: number;
  height?: number;
  sizeBytes: number;
}

export interface WishClientEnv {
  starportVersion: string;
  edition: 'private' | 'public';
  viewport: string;
  mobile: boolean;
  browser: string;
}

export interface WishSubmissionPayload {
  category: WishCategory;
  title?: string;
  content: string;
  author?: string;
  contact?: string;
  images: WishImagePayload[];
  clientEnv?: WishClientEnv;
  submittedAt?: string;
}

export interface WishHistoryRecord {
  id: string;
  category: WishCategory;
  title: string;
  excerpt: string;
  imageCount: number;
  createdAt: string;
  mode: 'cloud' | 'zip';
  mdPath?: string;
}

export interface BuiltWishArchive {
  wishId: string;
  title: string;
  categoryMeta: WishCategoryMeta;
  mdPath: string;
  markdown: string;
  commitMessage: string;
  assetFiles: Array<{
    path: string;
    fileName: string;
    mime: string;
    base64: string;
  }>;
}

export function getWishCategoryMeta(category: string | undefined): WishCategoryMeta {
  return WISH_CATEGORIES.find((c) => c.id === category) ?? WISH_CATEGORIES[0];
}

/** 若玩家未填标题，自动从正文首行提取简明标题，降低手机端打字负担 */
export function deriveWishTitle(rawTitle: string | undefined, rawContent: string): string {
  const explicit = String(rawTitle ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim();
  if (explicit) return explicit.slice(0, MAX_WISH_TITLE_LEN);

  const firstLine = String(rawContent ?? '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[#>*\-\s]+/, '').trim())
    .find(Boolean) ?? '';
  if (!firstLine) return '未命名许愿';
  return firstLine.length > 28 ? `${firstLine.slice(0, 28)}…` : firstLine;
}

/** 生成跨 Windows / Linux / Git 均安全可读的文件名片段（保留中英文与数字） */
export function sanitizeWishSlug(input: string, maxLen = 24): string {
  const cleaned = String(input ?? '')
    .replace(/[\\/:*?"<>|\x00-\x1f\r\n\t]+/g, ' ')
    .replace(/[.…]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .trim();
  if (!cleaned) return 'wish';
  return cleaned.slice(0, maxLen).replace(/-$/g, '') || 'wish';
}

/** 归一化许愿池收信中转 URL：若只填了 Worker 根域名，自动补齐 `/api/wish` */
export function normalizeWishEndpointUrl(rawUrl: string | undefined): string {
  const trimmed = String(rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    if (!u.pathname || u.pathname === '/') {
      u.pathname = '/api/wish';
    }
    return u.toString();
  } catch {
    return '';
  }
}

export function extForImageMime(mime: string): 'webp' | 'png' | 'jpg' | 'gif' {
  const low = String(mime ?? '').toLowerCase();
  if (low.includes('webp')) return 'webp';
  if (low.includes('png')) return 'png';
  if (low.includes('gif')) return 'gif';
  return 'jpg';
}

export function estimateBase64Bytes(b64: string): number {
  const clean = String(b64 ?? '').replace(/\s+/g, '');
  if (!clean) return 0;
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

export function validateWishSubmission(
  payload: WishSubmissionPayload,
): { ok: true } | { ok: false; error: string } {
  const content = String(payload.content ?? '').trim();
  const images = Array.isArray(payload.images) ? payload.images : [];
  if (!content && images.length === 0) {
    return { ok: false, error: '请写下你的想法，或至少附上一张截图再投递哦' };
  }
  if (content.length > MAX_WISH_CONTENT_LEN) {
    return { ok: false, error: `正文内容最多 ${MAX_WISH_CONTENT_LEN} 字（当前 ${content.length} 字）` };
  }
  if (images.length > MAX_WISH_IMAGES) {
    return { ok: false, error: `单次最多附带 ${MAX_WISH_IMAGES} 张图片` };
  }
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const bytes = estimateBase64Bytes(img.base64);
    if (!bytes) {
      return { ok: false, error: `第 ${i + 1} 张图片数据为空` };
    }
    if (bytes > MAX_WISH_IMAGE_BYTES) {
      return { ok: false, error: `第 ${i + 1} 张图片体积超过 1.5MB，请换一张或裁剪后再试` };
    }
  }
  return { ok: true };
}

function formatBeijingTimestamp(date: Date): {
  datePart: string;
  timePart: string;
  isoWithOffset: string;
  readable: string;
} {
  // 固定转换为 UTC+8 北京时间，确保无论在 Cloudflare 边缘节点还是本地打包文件名格式完全一致
  const bjMs = date.getTime() + 8 * 3600 * 1000;
  const bj = new Date(bjMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = bj.getUTCFullYear();
  const mm = pad(bj.getUTCMonth() + 1);
  const dd = pad(bj.getUTCDate());
  const hh = pad(bj.getUTCHours());
  const mi = pad(bj.getUTCMinutes());
  const ss = pad(bj.getUTCSeconds());
  const datePart = `${yyyy}-${mm}-${dd}`;
  const timePart = `${hh}${mi}${ss}`;
  return {
    datePart,
    timePart,
    isoWithOffset: `${datePart}T${hh}:${mi}:${ss}+08:00`,
    readable: `${datePart} ${hh}:${mi}:${ss} (UTC+8)`,
  };
}

function yamlQuote(val: string): string {
  return JSON.stringify(String(val ?? '').replace(/\r?\n/g, ' ').trim());
}

function makeShortId(): string {
  return Math.random().toString(36).slice(2, 8).padEnd(6, '0');
}

/**
 * 将一条许愿或报错组装为标准 Markdown 归档文件与配图资产清单：
 * - `mdPath`: `wishes/YYYY-MM-DD_HHmmss_分类_标题_短ID.md`
 * - `assetFiles[i].path`: `wishes/assets/YYYY-MM-DD_短ID_序号.webp`
 * - Markdown 内使用相对路径 `![附图 1](./assets/...)`，GitHub 网页和本地 AI 读文件均可直接定位图片。
 */
export function buildWishMarkdownFiles(
  payload: WishSubmissionPayload,
  opts?: { now?: Date; shortId?: string },
): BuiltWishArchive {
  const now = opts?.now ?? new Date();
  const shortId = (opts?.shortId ?? makeShortId()).replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'w00001';
  const ts = formatBeijingTimestamp(now);
  const catMeta = getWishCategoryMeta(payload.category);
  const content = String(payload.content ?? '').trim();
  const title = deriveWishTitle(payload.title, content || `${catMeta.label}附图`);
  const slug = sanitizeWishSlug(title, 24);
  const author = String(payload.author ?? '').trim().slice(0, 40) || '匿名旅人';
  const contact = String(payload.contact ?? '').trim().slice(0, 60);
  const wishId = `${ts.datePart.replace(/-/g, '')}-${ts.timePart}-${shortId}`;
  const mdPath = `wishes/${ts.datePart}_${ts.timePart}_${catMeta.shortTag}_${slug}_${shortId}.md`;

  const images = Array.isArray(payload.images) ? payload.images.slice(0, MAX_WISH_IMAGES) : [];
  const assetFiles = images.map((img, idx) => {
    const ext = extForImageMime(img.mime);
    const fileName = `${ts.datePart}_${shortId}_${idx + 1}.${ext}`;
    return {
      path: `wishes/assets/${fileName}`,
      fileName,
      mime: img.mime,
      base64: String(img.base64 ?? '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, ''),
    };
  });

  const env = payload.clientEnv;
  const frontmatterLines = [
    '---',
    `id: ${yamlQuote(wishId)}`,
    'status: "open"',
    `category: ${yamlQuote(catMeta.id)}`,
    `category_label: ${yamlQuote(catMeta.label)}`,
    `title: ${yamlQuote(title)}`,
    `author: ${yamlQuote(author)}`,
    ...(contact ? [`contact: ${yamlQuote(contact)}`] : []),
    `images_count: ${assetFiles.length}`,
    ...(env
      ? [
          `starport_version: ${yamlQuote(env.starportVersion)}`,
          `edition: ${yamlQuote(env.edition)}`,
          `viewport: ${yamlQuote(env.viewport)}`,
          `mobile: ${env.mobile ? 'true' : 'false'}`,
          `browser: ${yamlQuote(env.browser)}`,
        ]
      : []),
    `created_at: ${yamlQuote(ts.isoWithOffset)}`,
    '---',
  ];

  const metaSummaryParts = [
    `**分类**：${catMeta.label}`,
    `**署名**：${author}`,
    ...(contact ? [`**联系方式**：${contact}`] : []),
    `**时间**：${ts.readable}`,
    ...(env ? [`**环境**：星港 v${env.starportVersion} (${env.mobile ? '移动端' : '桌面端'} ${env.viewport} · ${env.browser})`] : []),
  ];

  const bodyLines: string[] = [
    ...frontmatterLines,
    '',
    `# [${catMeta.shortTag}] ${title}`,
    '',
    `> ${metaSummaryParts.join(' ｜ ')}`,
    '',
    '## 详细描述',
    '',
    content || '（未填写文字，详见下方附图）',
    '',
  ];

  if (assetFiles.length > 0) {
    bodyLines.push(`## 附带截图 (${assetFiles.length} 张)`, '');
    assetFiles.forEach((asset, idx) => {
      const orig = images[idx];
      const dim = orig?.width && orig?.height ? ` (${orig.width}×${orig.height})` : '';
      bodyLines.push(`### 附图 ${idx + 1}${dim}`, '', `![附图 ${idx + 1}](./assets/${asset.fileName})`, '');
    });
  }

  const markdown = `${bodyLines.join('\n').trimEnd()}\n`;
  const commitMessage = `wish(${catMeta.shortTag}): ${title} [${shortId}]`;

  return {
    wishId,
    title,
    categoryMeta: catMeta,
    mdPath,
    markdown,
    commitMessage,
    assetFiles,
  };
}

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/** 将许愿 Markdown 与所有配图打包为与仓库目录完全一致的离线 `.zip` 包（可直接解压进 `starport-wishes` 根目录） */
export function buildWishOfflineZip(
  payload: WishSubmissionPayload,
  opts?: { now?: Date; shortId?: string },
): { archive: BuiltWishArchive; zipBytes: Uint8Array; zipFileName: string } {
  const archive = buildWishMarkdownFiles(payload, opts);
  const encoder = new TextEncoder();
  const files: Array<{ path: string; data: Uint8Array }> = [
    { path: archive.mdPath, data: encoder.encode(archive.markdown) },
    ...archive.assetFiles.map((a) => ({
      path: a.path,
      data: base64ToUint8(a.base64),
    })),
  ];
  const zipBytes = buildZipArchive(files);
  const zipFileName = archive.mdPath.replace(/^wishes\//, '').replace(/\.md$/i, '.zip');
  return { archive, zipBytes, zipFileName };
}
