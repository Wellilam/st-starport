/**
 * ComfyUI 简易架构模板与 API 工作流占位符智能定位器（纯逻辑，零 DOM 依赖，可独立单测）：
 * 1. 内置 4 套开箱即用的主流 ComfyUI API 架构模板（SDXL/Illustrious、Flux 一体包、Flux 分离 UNET、SD1.5 高清修复）；
 * 2. 一键替换底模文件名（`ckpt_name` / `unet_name`）；
 * 3. 确定性有向图反向追踪：从采样器/引导器节点沿 `positive` / `negative` / `latent_image` / `noise` 连线向上游回溯，
 *    自动把正向词、反向词、随机种子与画布宽高替换为 `%prompt%` / `%negative%` / `%seed%` / `%width%` / `%height%`；
 * 4. 副 API 辅助打标协议构造与安全映射回填（应对非标自定义第三方提示词节点）。
 */

export interface ComfyTemplateDef {
  id: 'sdxl_basic' | 'flux_aio' | 'flux_unet' | 'sd15_hires';
  label: string;
  desc: string;
  defaultCheckpoint: string;
  buildWorkflow: (ckptName?: string) => Record<string, unknown>;
}

export type ComfyPlaceholderSlot = 'prompt' | 'negative' | 'seed' | 'width' | 'height';

export interface ComfyAutoLocateResult {
  workflowJson: string;
  matchedSlots: ComfyPlaceholderSlot[];
  missingCritical: Array<'prompt'>;
  detectedCheckpoint: string;
  warnings: string[];
}

export interface ComfyPlaceholderMapping {
  prompt?: Array<[string, string]>;
  negative?: Array<[string, string]>;
  seed?: Array<[string, string]>;
  width?: Array<[string, string]>;
  height?: Array<[string, string]>;
}

export const COMFY_SIMPLE_TEMPLATES: readonly ComfyTemplateDef[] = [
  {
    id: 'sdxl_basic',
    label: 'SDXL / Illustrious 标准文生图',
    desc: '适配 NoobAI / Illustrious / Animagine / Pony 等主流二次元 SDXL 单文件底模',
    defaultCheckpoint: 'animagine-xl-3.1.safetensors',
    buildWorkflow: (ckpt = 'animagine-xl-3.1.safetensors') => ({
      '3': {
        class_type: 'KSampler',
        inputs: {
          seed: '%seed%',
          steps: '%steps%',
          cfg: '%cfg%',
          sampler_name: 'euler_ancestral',
          scheduler: 'normal',
          denoise: 1,
          model: ['4', 0],
          positive: ['6', 0],
          negative: ['7', 0],
          latent_image: ['5', 0],
        },
      },
      '4': {
        class_type: 'CheckpointLoaderSimple',
        inputs: { ckpt_name: ckpt.trim() || 'animagine-xl-3.1.safetensors' },
      },
      '5': {
        class_type: 'EmptyLatentImage',
        inputs: { width: '%width%', height: '%height%', batch_size: 1 },
      },
      '6': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%prompt%', clip: ['4', 1] },
      },
      '7': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%negative%', clip: ['4', 1] },
      },
      '8': {
        class_type: 'VAEDecode',
        inputs: { samples: ['3', 0], vae: ['4', 2] },
      },
      '9': {
        class_type: 'SaveImage',
        inputs: { filename_prefix: 'StarPort', images: ['8', 0] },
      },
    }),
  },
  {
    id: 'flux_aio',
    label: 'Flux.1 一体包 (FP8 Checkpoint)',
    desc: '适配含内置 CLIP+VAE 的单文件 Flux.1 Dev FP8 整合底模（自动挂载 FluxGuidance 3.5）',
    defaultCheckpoint: 'flux1-dev-fp8.safetensors',
    buildWorkflow: (ckpt = 'flux1-dev-fp8.safetensors') => ({
      '4': {
        class_type: 'CheckpointLoaderSimple',
        inputs: { ckpt_name: ckpt.trim() || 'flux1-dev-fp8.safetensors' },
      },
      '5': {
        class_type: 'EmptySD3LatentImage',
        inputs: { width: '%width%', height: '%height%', batch_size: 1 },
      },
      '6': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%prompt%', clip: ['4', 1] },
      },
      '10': {
        class_type: 'FluxGuidance',
        inputs: { guidance: 3.5, conditioning: ['6', 0] },
      },
      '7': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '', clip: ['4', 1] },
      },
      '3': {
        class_type: 'KSampler',
        inputs: {
          seed: '%seed%',
          steps: 20,
          cfg: 1.0,
          sampler_name: 'euler',
          scheduler: 'simple',
          denoise: 1,
          model: ['4', 0],
          positive: ['10', 0],
          negative: ['7', 0],
          latent_image: ['5', 0],
        },
      },
      '8': {
        class_type: 'VAEDecode',
        inputs: { samples: ['3', 0], vae: ['4', 2] },
      },
      '9': {
        class_type: 'SaveImage',
        inputs: { filename_prefix: 'StarPort_Flux', images: ['8', 0] },
      },
    }),
  },
  {
    id: 'flux_unet',
    label: 'Flux.1 官方分离架构 (UNET + DualCLIP)',
    desc: '适配官方分离式 UNETLoader + DualCLIPLoader (t5xxl + clip_l) + SamplerCustomAdvanced',
    defaultCheckpoint: 'flux1-dev.safetensors',
    buildWorkflow: (unet = 'flux1-dev.safetensors') => ({
      '1': {
        class_type: 'UNETLoader',
        inputs: { unet_name: unet.trim() || 'flux1-dev.safetensors', weight_dtype: 'default' },
      },
      '2': {
        class_type: 'DualCLIPLoader',
        inputs: {
          clip_name1: 't5xxl_fp8_e4m3fn.safetensors',
          clip_name2: 'clip_l.safetensors',
          type: 'flux',
        },
      },
      '3': {
        class_type: 'VAELoader',
        inputs: { vae_name: 'ae.safetensors' },
      },
      '4': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%prompt%', clip: ['2', 0] },
      },
      '5': {
        class_type: 'FluxGuidance',
        inputs: { guidance: 3.5, conditioning: ['4', 0] },
      },
      '6': {
        class_type: 'EmptySD3LatentImage',
        inputs: { width: '%width%', height: '%height%', batch_size: 1 },
      },
      '7': {
        class_type: 'RandomNoise',
        inputs: { noise_seed: '%seed%' },
      },
      '8': {
        class_type: 'BasicGuider',
        inputs: { model: ['1', 0], conditioning: ['5', 0] },
      },
      '9': {
        class_type: 'KSamplerSelect',
        inputs: { sampler_name: 'euler' },
      },
      '10': {
        class_type: 'BasicScheduler',
        inputs: { scheduler: 'simple', steps: 20, denoise: 1.0, model: ['1', 0] },
      },
      '11': {
        class_type: 'SamplerCustomAdvanced',
        inputs: {
          noise: ['7', 0],
          guider: ['8', 0],
          sampler: ['9', 0],
          sigmas: ['10', 0],
          latent_image: ['6', 0],
        },
      },
      '12': {
        class_type: 'VAEDecode',
        inputs: { samples: ['11', 0], vae: ['3', 0] },
      },
      '13': {
        class_type: 'SaveImage',
        inputs: { filename_prefix: 'StarPort_Flux', images: ['12', 0] },
      },
    }),
  },
  {
    id: 'sd15_hires',
    label: 'SD1.5 二次采样高清修复 (Hires 1.5×)',
    desc: '先按基础尺寸采样再做 1.5 倍 Latent 二次精修，适合 SD1.5 二次元与半写实底模',
    defaultCheckpoint: 'anything-v5.safetensors',
    buildWorkflow: (ckpt = 'anything-v5.safetensors') => ({
      '4': {
        class_type: 'CheckpointLoaderSimple',
        inputs: { ckpt_name: ckpt.trim() || 'anything-v5.safetensors' },
      },
      '5': {
        class_type: 'EmptyLatentImage',
        inputs: { width: '%width%', height: '%height%', batch_size: 1 },
      },
      '6': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%prompt%', clip: ['4', 1] },
      },
      '7': {
        class_type: 'CLIPTextEncode',
        inputs: { text: '%negative%', clip: ['4', 1] },
      },
      '3': {
        class_type: 'KSampler',
        inputs: {
          seed: '%seed%',
          steps: '%steps%',
          cfg: '%cfg%',
          sampler_name: 'dpmpp_2m',
          scheduler: 'karras',
          denoise: 1,
          model: ['4', 0],
          positive: ['6', 0],
          negative: ['7', 0],
          latent_image: ['5', 0],
        },
      },
      '10': {
        class_type: 'LatentUpscaleBy',
        inputs: { samples: ['3', 0], upscale_method: 'nearest-exact', scale_by: 1.5 },
      },
      '11': {
        class_type: 'KSampler',
        inputs: {
          seed: '%seed%',
          steps: 16,
          cfg: '%cfg%',
          sampler_name: 'dpmpp_2m',
          scheduler: 'karras',
          denoise: 0.54,
          model: ['4', 0],
          positive: ['6', 0],
          negative: ['7', 0],
          latent_image: ['10', 0],
        },
      },
      '8': {
        class_type: 'VAEDecode',
        inputs: { samples: ['11', 0], vae: ['4', 2] },
      },
      '9': {
        class_type: 'SaveImage',
        inputs: { filename_prefix: 'StarPort_Hires', images: ['8', 0] },
      },
    }),
  },
];

export function buildComfyTemplateJson(templateId: ComfyTemplateDef['id'], ckptName?: string): string {
  const tpl = COMFY_SIMPLE_TEMPLATES.find((t) => t.id === templateId) ?? COMFY_SIMPLE_TEMPLATES[0];
  return JSON.stringify(tpl.buildWorkflow(ckptName || tpl.defaultCheckpoint), null, 2);
}

/** 读取当前工作流 JSON 中的主底模名称（`ckpt_name` 或 `unet_name`） */
export function detectComfyWorkflowCheckpoint(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return '';
    for (const val of Object.values(parsed)) {
      if (!val || typeof val !== 'object') continue;
      const inputs = (val as Record<string, unknown>).inputs;
      if (!inputs || typeof inputs !== 'object') continue;
      const inp = inputs as Record<string, unknown>;
      if (typeof inp.ckpt_name === 'string' && inp.ckpt_name.trim()) return inp.ckpt_name.trim();
      if (typeof inp.unet_name === 'string' && inp.unet_name.trim()) return inp.unet_name.trim();
    }
  } catch { /* ignore */ }
  return '';
}

/** 将新的底模文件名写入当前 ComfyUI API 工作流 JSON 中的 `ckpt_name` / `unet_name` 节点 */
export function applyCheckpointToComfyWorkflow(rawJson: string, ckptName: string): string {
  const cleanCkpt = ckptName.trim();
  if (!cleanCkpt) return rawJson;
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('工作流不是有效的 API 对象格式');
  }
  let updated = false;
  for (const val of Object.values(parsed)) {
    if (!val || typeof val !== 'object') continue;
    const node = val as Record<string, unknown>;
    const inputs = node.inputs;
    if (!inputs || typeof inputs !== 'object') continue;
    const inp = inputs as Record<string, unknown>;
    if (typeof inp.ckpt_name === 'string') {
      inp.ckpt_name = cleanCkpt;
      updated = true;
    } else if (typeof inp.unet_name === 'string') {
      inp.unet_name = cleanCkpt;
      updated = true;
    }
  }
  if (!updated) {
    throw new Error('未在当前工作流中找到 ckpt_name 或 unet_name 底模加载节点');
  }
  return JSON.stringify(parsed, null, 2);
}

interface ComfyApiNode {
  class_type?: string;
  inputs?: Record<string, unknown>;
  _meta?: { title?: string };
}

function isLinkRef(val: unknown): val is [string | number, number] {
  return (
    Array.isArray(val) &&
    val.length === 2 &&
    (typeof val[0] === 'string' || typeof val[0] === 'number') &&
    typeof val[1] === 'number'
  );
}

const PROMPT_TEXT_KEYS = [
  'text',
  'text_g',
  'text_l',
  't5xxl',
  'clip_l',
  'prompt',
  'positive',
  'string',
  'value',
] as const;

const CONDITIONING_PASSTHROUGH_KEYS = [
  'conditioning',
  'conditioning_1',
  'conditioning_2',
  'conditioning_to',
  'cond',
  'positive',
  'input',
] as const;

/**
 * 确定性追踪 ComfyUI `Save (API Format)` JSON 的节点连线并自动注入 `%prompt%` / `%negative%` / `%seed%` / `%width%` / `%height%` 占位符。
 */
export function autoInjectComfyApiPlaceholders(rawJson: string): ComfyAutoLocateResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(rawJson ?? '').trim());
  } catch (err) {
    throw new Error(`工作流不是有效的 JSON：${(err as Error).message}`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('ComfyUI 工作流 JSON 顶层必须是节点字典对象');
  }
  const graph = structuredClone(parsed) as Record<string, ComfyApiNode>;
  if (Array.isArray((graph as Record<string, unknown>).nodes) && Array.isArray((graph as Record<string, unknown>).links)) {
    throw new Error(
      '检测到这是 ComfyUI 普通画布存档（含 nodes/links），无法直接用于 API 调用。请在 ComfyUI 设置中开启「Dev Mode Options」，点击「Save (API Format)」导出后再粘贴或导入！',
    );
  }

  const nodeEntries = Object.entries(graph).filter(
    ([, n]) => Boolean(n && typeof n === 'object' && typeof n.class_type === 'string' && n.inputs && typeof n.inputs === 'object'),
  );
  if (nodeEntries.length === 0) {
    throw new Error('未在 JSON 中识别到有效的 ComfyUI API 节点（缺少 class_type / inputs）');
  }

  const matched = new Set<ComfyPlaceholderSlot>();
  const warnings: string[] = [];
  const positivePatchedNodes = new Set<string>();

  // 先扫描已有的占位符
  const rawStr = JSON.stringify(graph);
  if (rawStr.includes('%prompt%')) matched.add('prompt');
  if (rawStr.includes('%negative%')) matched.add('negative');
  if (rawStr.includes('%seed%')) matched.add('seed');
  if (rawStr.includes('%width%')) matched.add('width');
  if (rawStr.includes('%height%')) matched.add('height');

  // 辅助函数：沿条件/字符串连线向上游递归查找文本输入槽并替换为指定占位符
  const traceAndPatchTextSlot = (
    startVal: unknown,
    placeholder: '%prompt%' | '%negative%',
    forbidNodes?: ReadonlySet<string>,
  ): string[] => {
    const patchedIds: string[] = [];
    const visited = new Set<string>();

    const visitNode = (nodeId: string, depth: number): void => {
      if (depth > 10 || visited.has(nodeId)) return;
      visited.add(nodeId);
      if (forbidNodes?.has(nodeId)) return;
      const node = graph[nodeId];
      if (!node?.inputs) return;
      const inputs = node.inputs;
      const cls = String(node.class_type ?? '');

      // 1) 若该节点自身是 CLIPTextEncode 或文本节点，查找字符串字段或继续向喂给它的字符串节点追踪
      let patchedHere = false;
      for (const key of PROMPT_TEXT_KEYS) {
        if (!(key in inputs)) continue;
        const val = inputs[key];
        if (typeof val === 'string') {
          // 跳过 Flux 空负面节点若正在找正向，允许空负面被替换为 %negative%
          inputs[key] = placeholder;
          patchedHere = true;
        } else if (isLinkRef(val)) {
          visitNode(String(val[0]), depth + 1);
          if (patchedIds.length > 0) patchedHere = true;
        }
      }
      if (patchedHere) {
        patchedIds.push(nodeId);
        return;
      }

      // 2) 若是 FluxGuidance / ConditioningCombine / BasicGuider 等条件透传节点，继续往上游找
      if (/Guidance|Conditioning|Guider|ControlNet|Apply/i.test(cls)) {
        for (const key of CONDITIONING_PASSTHROUGH_KEYS) {
          const val = inputs[key];
          if (isLinkRef(val)) {
            visitNode(String(val[0]), depth + 1);
          }
        }
      }
    };

    if (isLinkRef(startVal)) {
      visitNode(String(startVal[0]), 0);
    }
    return patchedIds;
  };

  // 1) 查找所有采样器与引导器节点，追踪 positive / negative / seed / latent_image
  for (const [, node] of nodeEntries) {
    const cls = String(node.class_type ?? '');
    const inputs = node.inputs!;
    const isSampler = /Sampler|Guider/i.test(cls);
    if (!isSampler && cls !== 'RandomNoise') continue;

    // Seed / noise_seed
    for (const seedKey of ['seed', 'noise_seed'] as const) {
      if (seedKey in inputs && (typeof inputs[seedKey] === 'number' || inputs[seedKey] === '%seed%')) {
        inputs[seedKey] = '%seed%';
        matched.add('seed');
      }
    }

    // Positive prompt
    if (!matched.has('prompt')) {
      for (const posKey of ['positive', 'conditioning', 'guider'] as const) {
        if (posKey in inputs && isLinkRef(inputs[posKey])) {
          const ids = traceAndPatchTextSlot(inputs[posKey], '%prompt%');
          if (ids.length > 0) {
            ids.forEach((id) => positivePatchedNodes.add(id));
            matched.add('prompt');
            break;
          }
        }
      }
    }

    // Negative prompt
    if (!matched.has('negative') && 'negative' in inputs && isLinkRef(inputs.negative)) {
      const ids = traceAndPatchTextSlot(inputs.negative, '%negative%', positivePatchedNodes);
      if (ids.length > 0) {
        matched.add('negative');
      }
    }

    // Latent width / height via sampler link
    if ((!matched.has('width') || !matched.has('height')) && isLinkRef(inputs.latent_image)) {
      const latNode = graph[String(inputs.latent_image[0])];
      if (latNode?.inputs && /Empty.*Latent/i.test(String(latNode.class_type ?? ''))) {
        if (typeof latNode.inputs.width === 'number') {
          latNode.inputs.width = '%width%';
          matched.add('width');
        }
        if (typeof latNode.inputs.height === 'number') {
          latNode.inputs.height = '%height%';
          matched.add('height');
        }
      }
    }
  }

  // 2) 兜底扫描：若还未命中 EmptyLatentImage 的宽高，扫描全局唯一的 Empty*LatentImage
  if (!matched.has('width') || !matched.has('height')) {
    for (const [, node] of nodeEntries) {
      if (/^Empty.*Latent/i.test(String(node.class_type ?? '')) && node.inputs) {
        if (!matched.has('width') && typeof node.inputs.width === 'number') {
          node.inputs.width = '%width%';
          matched.add('width');
        }
        if (!matched.has('height') && typeof node.inputs.height === 'number') {
          node.inputs.height = '%height%';
          matched.add('height');
        }
      }
    }
  }

  // 3) 兜底扫描：若还未命中 %prompt%，根据 _meta.title 识别 Positive / Negative CLIPTextEncode
  if (!matched.has('prompt')) {
    const clipNodes = nodeEntries.filter(([, n]) => /CLIPTextEncode/i.test(String(n.class_type ?? '')));
    for (const [id, node] of clipNodes) {
      const title = String(node._meta?.title ?? '').toLowerCase();
      if (!matched.has('prompt') && /pos|正向|正面|prompt/i.test(title) && !/neg|反向|负面/i.test(title)) {
        if (typeof node.inputs?.text === 'string') {
          node.inputs.text = '%prompt%';
          positivePatchedNodes.add(id);
          matched.add('prompt');
        }
      }
    }
    for (const [id, node] of clipNodes) {
      if (positivePatchedNodes.has(id)) continue;
      const title = String(node._meta?.title ?? '').toLowerCase();
      if (!matched.has('negative') && /neg|反向|负面/i.test(title) && typeof node.inputs?.text === 'string') {
        node.inputs.text = '%negative%';
        matched.add('negative');
      }
    }
    if (!matched.has('prompt') && clipNodes.length === 1 && typeof clipNodes[0][1].inputs?.text === 'string') {
      clipNodes[0][1].inputs.text = '%prompt%';
      matched.add('prompt');
    }
  }

  const missingCritical: Array<'prompt'> = matched.has('prompt') ? [] : ['prompt'];
  if (!matched.has('prompt')) {
    warnings.push('未能通过常规采样连线定位正向提示词节点，可点击「副模型 AI 辅助识图打标」自动识别自定义节点。');
  }

  return {
    workflowJson: JSON.stringify(graph, null, 2),
    matchedSlots: (['prompt', 'negative', 'seed', 'width', 'height'] as const).filter((s) => matched.has(s)),
    missingCritical,
    detectedCheckpoint: detectComfyWorkflowCheckpoint(JSON.stringify(graph)),
    warnings,
  };
}

/** 构造发给副 API 的轻量 ComfyUI 自定义节点占位符识别请求 */
export function buildComfyAiLocatorPrompt(rawJson: string): { system: string; user: string } {
  const parsed = JSON.parse(rawJson) as Record<string, ComfyApiNode>;
  const compact: Record<string, { class_type: string; title?: string; inputs: Record<string, unknown> }> = {};
  for (const [id, node] of Object.entries(parsed)) {
    if (!node || typeof node !== 'object' || !node.class_type || !node.inputs) continue;
    const slimInputs: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node.inputs)) {
      slimInputs[k] = typeof v === 'string' && v.length > 120 ? `${v.slice(0, 120)}…` : v;
    }
    compact[id] = {
      class_type: String(node.class_type),
      ...(node._meta?.title ? { title: String(node._meta.title) } : {}),
      inputs: slimInputs,
    };
  }
  const system = [
    '你是 ComfyUI API 工作流结构分析器。请找出工作流 JSON 中承载正向提示词(prompt)、反向提示词(negative)、随机种子(seed)、生成宽度(width)和生成高度(height)的 `[节点ID, inputs字段名]`。',
    '只输出一个合法 JSON 对象，不要输出 Markdown 代码块或多余解释，格式严格如下：',
    '{"prompt":[["6","text"]],"negative":[["7","text"]],"seed":[["3","seed"]],"width":[["5","width"]],"height":[["5","height"]]}',
    '规则：若该工作流不存在反向提示词（如原生 Flux），negative 返回空数组 []；绝不要编造不存在的节点 ID 或字段名。',
  ].join('\n');
  const user = `请分析以下 ComfyUI API 工作流节点字典并输出槽位映射 JSON：\n${JSON.stringify(compact)}`;
  return { system, user };
}

/** 解析副 API 返回的节点映射并安全写入工作流 JSON */
export function applyComfyAiPlaceholderMapping(rawJson: string, aiReply: string): ComfyAutoLocateResult {
  const stripped = String(aiReply ?? '')
    .replace(/<(?:think|thinking|thought|reasoning)\b[^>]*>[\s\S]*?<\/(?:think|thinking|thought|reasoning)>/gi, '')
    .replace(/```(?:json)?/gi, '')
    .trim();
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error('副模型未返回有效的槽位映射 JSON');
  }
  const mapping = JSON.parse(stripped.slice(start, end + 1)) as ComfyPlaceholderMapping;
  const graph = JSON.parse(rawJson) as Record<string, ComfyApiNode>;
  const matched = new Set<ComfyPlaceholderSlot>();

  const applyPairs = (
    pairs: unknown,
    slot: ComfyPlaceholderSlot,
    placeholder: string,
    expectType: 'string' | 'number',
  ) => {
    if (!Array.isArray(pairs)) return;
    for (const pair of pairs) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const nodeId = String(pair[0]);
      const inputKey = String(pair[1]);
      const node = graph[nodeId];
      if (!node?.inputs || !(inputKey in node.inputs)) continue;
      const cur = node.inputs[inputKey];
      if (isLinkRef(cur)) continue;
      if (expectType === 'string' && typeof cur !== 'string') continue;
      if (expectType === 'number' && typeof cur !== 'number' && cur !== placeholder) continue;
      node.inputs[inputKey] = placeholder;
      matched.add(slot);
    }
  };

  applyPairs(mapping.prompt, 'prompt', '%prompt%', 'string');
  applyPairs(mapping.negative, 'negative', '%negative%', 'string');
  applyPairs(mapping.seed, 'seed', '%seed%', 'number');
  applyPairs(mapping.width, 'width', '%width%', 'number');
  applyPairs(mapping.height, 'height', '%height%', 'number');

  // 合并已有占位符标记
  const finalStr = JSON.stringify(graph, null, 2);
  if (finalStr.includes('%prompt%')) matched.add('prompt');
  if (finalStr.includes('%negative%')) matched.add('negative');
  if (finalStr.includes('%seed%')) matched.add('seed');
  if (finalStr.includes('%width%')) matched.add('width');
  if (finalStr.includes('%height%')) matched.add('height');

  return {
    workflowJson: finalStr,
    matchedSlots: (['prompt', 'negative', 'seed', 'width', 'height'] as const).filter((s) => matched.has(s)),
    missingCritical: matched.has('prompt') ? [] : ['prompt'],
    detectedCheckpoint: detectComfyWorkflowCheckpoint(finalStr),
    warnings: matched.has('prompt') ? [] : ['AI 仍未找到可用的正向文本字段，请检查工作流中是否包含文本输入节点。'],
  };
}
