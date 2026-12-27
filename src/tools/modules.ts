export const modules = [
  { id: 'illust', name: '星绘', detail: '插图、生图任务、画廊与图片解析' },
  { id: 'voice', name: '星声', detail: '选段朗读、自动配音与播放器' },
  { id: 'memory', name: '星忆', detail: '记忆提取、摘要与提示词注入' },
  { id: 'orbit', name: '星轨', detail: '离场角色推演与提示词注入' },
  { id: 'writer', name: '星撰', detail: '写卡台与角色编辑入口' },
] as const;
export type ModuleId = typeof modules[number]['id'];

// 当前页面只在启动时读取一次。保存草稿不会让已注册的宿主钩子处于半关闭状态。
let disabled: ReadonlySet<string> = new Set();

export function configureModules(ids: readonly ModuleId[] = []) {
  disabled = new Set(ids);
}

export function moduleEnabled(id: string): boolean {
  if (['paint', 'gallery', 'bonus', 'inspect', 'draw', 'roster', 'vibe'].includes(id)) id = 'illust';
  return !disabled.has(id);
}
