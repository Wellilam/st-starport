/**
 * 星航台模块搜索元信息（纯数据，不引入任何 UI 页面组件，供左边栏与星航台顶栏搜索共同复用）。
 */
import { GLOBAL_TAB_GROUPS, GLOBAL_TAB_LABELS, type GlobalTab } from '../ui/views';
import type { ModuleSearchEntry } from './recentModules';

export const HORIZONTAL_GLOBAL_TABS: GlobalTab[] = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
  'cards',
  'writer',
  'memory',
  'voice',
  'regex',
  'plugins',
  'scripts',
  'settings',
  'notebook',
  'backup',
  'wishes',
];

export const GLOBAL_TAB_CATEGORY_LABEL: Record<GlobalTab, string> = (() => {
  const map = {} as Record<GlobalTab, string>;
  for (const g of GLOBAL_TAB_GROUPS) {
    for (const t of g.tabs) map[t] = g.label;
  }
  return map;
})();

const GLOBAL_TAB_SEARCH_ALIASES: Partial<Record<GlobalTab, string>> = {
  cards: '角色 卡片 书架 列表 分组 角色总表 cards',
  writer: '星撰 写卡 写卡台 改卡 制卡 角色卡创作 孤岛绿灯 体检 导出 writer xingzhuan cardstudio',
  personas: '人设 衣柜 快照 编织 生成器 npc 开场白 user persona wardrobe weaver',
  illust: '星绘 生图 画图 插图 锁脸 画师串 nai illust',
  voice: '星声 配音 语音 音色 tts voice',
  memory: '星忆 记忆 总结 记账 防天眼 知情 时间线 伏笔 快照 召回 memory starmem',
  presets: '预设 提示词 缝合 生成参数 prompt preset',
  worlds: '世界书 设定 词条 lorebook wi world',
  models: '模型 api 接口 连接 副api 副 api mvu 嵌入 重排序 配置 model',
  regex: '正则 替换 隐藏思考 清理 regex',
  looks: '主题 美化 外观 样式 背景 字体 css theme look',
  plugins: '扩展 插件 查重 更新 安装 extension plugin',
  scripts: '脚本 酒馆助手 前端 script',
  settings: '常规设置 酒馆设置 原版面板 格式化 用户设置 功能开关 模块 停用 启用 general settings',
  notebook: '手账 笔记 备忘 金句 记录 notebook',
  backup: '备份 导出 恢复 存档 backup',
  wishes: '许愿池 抽卡 反馈 wish',
};

const GLOBAL_TAB_DESCRIPTIONS: Record<GlobalTab, string> = {
  cards: '角色卡总览、分类文件夹与配套管理',
  writer: '角色卡全屏写卡台、AI 红绿补丁改稿、免建档试跑与整卡体检',
  personas: 'User 人设衣柜、状态快照与 AI 人设/NPC/开场白编织',
  illust: '剧情配图、画师串、Vibe 与角色锁脸',
  voice: '角色音色配置、群像分角色与剧情朗读',
  memory: '五维防天眼叙事活档案、后台自动记录与保缓存混合召回',
  presets: '提示词排序管理、双栏缝合与生成参数',
  worlds: '世界书条目管理、双栏缝合与全局世界书',
  models: '对话/嵌入/重排序连接库、模型绑定与 MVU 副 API',
  regex: '全局/预设/角色卡正则快切、分组与批量整理',
  looks: '主题美化库、配色排版工坊与聊天背景',
  plugins: '扩展启用停用、版本更新与同类插件查重',
  scripts: '酒馆助手全局/预设/角色卡脚本开关与管理',
  settings: '酒馆常用设置、原版面板与开关总览',
  notebook: '小剧场指令备忘录与聊天金句摘录',
  backup: '星港配置导出导入与世界书备份记录',
  wishes: '向开发者投递需求与问题反馈',
};

export const GLOBAL_TAB_SEARCH_META: readonly ModuleSearchEntry[] = HORIZONTAL_GLOBAL_TABS.map((id) => ({
  id,
  label: GLOBAL_TAB_LABELS[id],
  group: GLOBAL_TAB_CATEGORY_LABEL[id] ?? '',
  desc: GLOBAL_TAB_DESCRIPTIONS[id] ?? '',
  aliases: GLOBAL_TAB_SEARCH_ALIASES[id] ?? '',
}));
