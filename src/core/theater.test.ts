import { describe, expect, it } from 'vitest';
import {
  applyTheaterRegexRules,
  buildTheaterMessages,
  buildTheaterRegexSignature,
  buildTheaterSandboxSrcdoc,
  cleanTheaterChatSnippet,
  clearTheaterRegexCache,
  deduplicateTheaterContextAgainstPreset,
  deduplicateTheaterPrompts,
  DEFAULT_THEATER_CONFIG,
  DEFAULT_THEATER_PROMPTS,
  DEFAULT_THEATER_TAG,
  deriveTheaterTitle,
  detectTheaterHtml,
  estimateTheaterTokens,
  expandTheaterMacros,
  filterStRegexRulesForTheater,
  filterTheaterPrompts,
  formatMvuStateSnapshot,
  isMvuUpdateRuleWorldEntry,
  isSafeChatContextPromptRule,
  isTheaterHtmlWidgetRule,
  joinTheaterContinuation,
  mergeTheaterPrompts,
  mergeTheaterRegexRules,
  normalizeTheaterConfig,
  normalizeTheaterRecentDrafts,
  normalizeTheaterRegexRule,
  parseStRegexLiteral,
  parseSafeTheaterSetInputCommand,
  parseTheaterPromptsImport,
  parseTheaterRegexImport,
  parseTheaterTextImport,
  pickAutoTheaterPrompts,
  pickTheaterPrompts,
  removeTheaterRecentDraft,
  restoreTheaterProtectedWidgets,
  selectWorldBookEntries,
  serializeTheaterPrompts,
  serializeTheaterRegexRules,
  stripTheaterThinkingBlocks,
  THEATER_DRAFT_HISTORY_MAX,
  THEATER_DRAFT_MAX_CHARS,
  THEATER_SETINPUT_MAX_CHARS,
  upsertTheaterRecentDraft,
  THEATER_REGEX_SLOW_THRESHOLD_MS,
  trimTheaterContextToBudget,
  worldEntriesToTheaterPrompts,
} from './theater';

describe('theater core', () => {
  it('uses only the single default tag for built-in prompts', () => {
    expect(DEFAULT_THEATER_PROMPTS.length).toBeGreaterThanOrEqual(5);
    for (const p of DEFAULT_THEATER_PROMPTS) {
      expect(p.tags).toEqual([DEFAULT_THEATER_TAG]);
    }
  });

  it('expands user, char, and random macros deterministically', () => {
    const out = expandTheaterMacros(
      '{{char}} 和 {{USER}} 在 {{random::咖啡馆::书店::海边}} 聊 {{random::旧照片::旅行}}。',
      { user: '小橘', char: '林深', rng: () => 0.49 },
    );
    expect(out).toBe('林深 和 小橘 在 书店 聊 旧照片。');
  });

  it('defaults all built-in prompts to random blind-box with zero forced fixed items', () => {
    expect(DEFAULT_THEATER_CONFIG.drawMode).toBe('random');
    expect(DEFAULT_THEATER_PROMPTS.every((p) => p.mode === 'random')).toBe(true);
  });

  it('picks random, specific, both (must-include + random), and adhoc modes accurately', () => {
    const withMustInclude = DEFAULT_THEATER_PROMPTS.map((p, i) => (i === 1 ? { ...p, mode: 'fixed' as const } : p));

    const randomTwo = pickTheaterPrompts(DEFAULT_THEATER_PROMPTS, 'random', 2, () => 0);
    expect(randomTwo.length).toBe(2);
    expect(new Set(randomTwo.map((p) => p.id)).size).toBe(2);
    expect(randomTwo.every((p) => p.mode === 'random')).toBe(true);

    const specific = pickTheaterPrompts(DEFAULT_THEATER_PROMPTS, 'specific', 1, () => 0, DEFAULT_THEATER_PROMPTS[2].id);
    expect(specific.map((p) => p.id)).toEqual([DEFAULT_THEATER_PROMPTS[2].id]);

    const both = pickTheaterPrompts(withMustInclude, 'both', 1, () => 0);
    expect(both.length).toBe(2);
    expect(both[0].mode).toBe('fixed');
    expect(both[1].mode).toBe('random');

    const adhoc = pickTheaterPrompts(withMustInclude, 'adhoc', 1, () => 0);
    expect(adhoc).toEqual([]);
  });

  it('builds structured system and user messages respecting context toggles', () => {
    const cfg = normalizeTheaterConfig({
      includeChar: true,
      includePersona: true,
      includeChat: true,
      includeWorldbook: false,
      customSystemPrompt: '字数控制在 500 字以内。',
    });
    const built = buildTheaterMessages({
      config: cfg,
      context: {
        userName: '旅人',
        charName: '阿白',
        charDescription: '温和的图书管理员',
        userPersona: '常来借书的读者',
        worldbookText: '不应出现',
        recentMessages: [{ name: '阿白', isUser: false, text: '今天借哪本？' }],
      },
      selectedPrompts: [DEFAULT_THEATER_PROMPTS[1]],
      adHocIdea: '突然下起暴雨，两人在屋檐下躲雨。',
    });
    expect(built.messages[0].role).toBe('system');
    expect(built.messages[0].content).toContain('严禁直接续写主聊天剧情');
    expect(built.messages[0].content).toContain('字数控制在 500 字以内');
    expect(built.messages[1].content).toContain('<character_reference>');
    expect(built.messages[1].content).toContain('<user_persona name="旅人">');
    expect(built.messages[1].content).toContain('<recent_chat_reference>');
    expect(built.messages[1].content).not.toContain('<worldbook_reference>');
    expect(built.messages[1].content).toContain('突然下起暴雨');
    expect(built.usedTitles).toEqual(['正文缝隙日常', '临时灵感']);
  });

  it('imports native bundles, community arrays, and SillyTavern worldbook JSON', () => {
    const json = serializeTheaterPrompts(DEFAULT_THEATER_PROMPTS.slice(0, 2));
    const roundTrip = parseTheaterPromptsImport(json);
    expect(roundTrip.kind).toBe('bundle');
    expect(roundTrip.items).toHaveLength(2);

    const communityJson = JSON.stringify([
      { title: '雨天共伞', text: '{{char}} 和 {{user}} 共撑一把伞。', tags: ['群友'], mode: 'random', enabled: true },
      { title: '平行世界随机短篇', text: DEFAULT_THEATER_PROMPTS[0].text, tags: ['默认'], mode: 'random', enabled: true },
    ]);
    const imported = parseTheaterPromptsImport(communityJson);
    expect(imported.kind).toBe('array');
    const { merged, added, skipped } = mergeTheaterPrompts(DEFAULT_THEATER_PROMPTS, imported.items);
    expect(added).toBe(1);
    expect(skipped).toBe(1);
    expect(merged.length).toBe(DEFAULT_THEATER_PROMPTS.length + 1);

    const worldbookJson = JSON.stringify({
      name: '小剧场合集',
      entries: {
        '0': { uid: 0, comment: '深夜电台', key: ['电台'], content: '{{char}} 打进了深夜电台。', disable: false },
        '1': { uid: 1, comment: '停用条目', key: [], content: '不会导入', disable: true },
        '2': { uid: 2, comment: '', key: ['雪夜', '温泉'], content: '大雪封山的温泉旅馆。', disable: false },
      },
    });
    const wbRes = parseTheaterPromptsImport(worldbookJson, { onlyEnabled: true, defaultMode: 'random' });
    expect(wbRes.kind).toBe('worldbook');
    expect(wbRes.items.map((x) => x.title)).toEqual(['深夜电台', '雪夜 / 温泉']);
    expect(wbRes.items[0].tags).toEqual(['小剧场合集']);

    const directWb = worldEntriesToTheaterPrompts(
      [{ title: '天台风吹', content: '傍晚天台的风很轻。', enabled: true }],
      { defaultMode: 'fixed', extraTag: '校园书' },
    );
    expect(directWb[0].mode).toBe('fixed');
    expect(directWb[0].tags).toEqual(['校园书']);
  });

  it('splits batch TXT/MD imports by dividers, headings, brackets, blank lines, or lines', () => {
    const byDivider = parseTheaterTextImport(
      '【雨夜便利店】\n两人一起吃关东煮。\n---\n【旧书店】\n翻出一张夹在书里的车票。',
      { defaultMode: 'random', extraTag: 'TXT合集' },
    );
    expect(byDivider).toHaveLength(2);
    expect(byDivider[0].title).toBe('雨夜便利店');
    expect(byDivider[0].tags).toEqual(['TXT合集']);
    expect(byDivider[1].title).toBe('旧书店');

    const byLines = parseTheaterTextImport('1. 海边散步：夕阳下捡贝壳\n2. 咖啡馆：不小心拿错杯子');
    expect(byLines).toHaveLength(2);
    expect(byLines[0].title).toBe('海边散步');
    expect(byLines[0].text).toBe('夕阳下捡贝壳');
  });

  it('filters prompts and normalizes bounds safely', () => {
    const hits = filterTheaterPrompts(DEFAULT_THEATER_PROMPTS, { query: '日记', tag: DEFAULT_THEATER_TAG, mode: 'random', onlyEnabled: true });
    expect(hits.map((x) => x.id)).toEqual(['builtin_char_diary']);
    expect(deriveTheaterTitle('', '<details><summary>午夜小剧场</summary>正文</details>')).toBe('午夜小剧场');
    expect(normalizeTheaterConfig({ chatLimit: 999, temperature: -5 }).chatLimit).toBe(200);
    expect(normalizeTheaterConfig({ chatLimit: 999, temperature: -5 }).temperature).toBe(0);
    expect(DEFAULT_THEATER_CONFIG.maxTokens).toBe(30000);
    expect(DEFAULT_THEATER_CONFIG.maxInputTokens).toBe(0);
    expect(DEFAULT_THEATER_CONFIG.usePresetSampling).toBe(true);
    expect(DEFAULT_THEATER_CONFIG.modelOverride).toBe('');
    expect(normalizeTheaterConfig({ modelOverride: '  gemini-helium  ' }).modelOverride).toBe('gemini-helium');
    expect(normalizeTheaterConfig({ maxTokens: 500000 }).maxTokens).toBe(128000);
    expect(normalizeTheaterConfig({ maxInputTokens: 32000 }).maxInputTokens).toBe(32000);

    const longSnap = {
      userName: '旅人',
      charName: '阿白',
      charDescription: '设'.repeat(100),
      worldbookText: '世'.repeat(200),
      recentMessages: [
        { name: '旅人', isUser: true, text: '旧'.repeat(80) },
        { name: '阿白', isUser: false, text: '新'.repeat(40) },
      ],
    };
    // 0 = 不限制完整保留
    expect(trimTheaterContextToBudget(longSnap, 0).worldbookText?.length).toBe(200);
    // 设有上限时优先保留最新消息并裁剪溢出世界书
    const trimmed = trimTheaterContextToBudget(longSnap, 120);
    expect(trimmed.recentMessages.at(-1)?.text).toBe('新'.repeat(40));
    expect(estimateTheaterTokens(trimmed.worldbookText ?? '')).toBeLessThan(200);
    expect(normalizeTheaterConfig({ presetMode: 'named-preset', presetName: '  番外预设  ' })).toMatchObject({
      presetMode: 'named-preset',
      presetName: '番外预设',
    });
    expect(normalizeTheaterConfig({ presetMode: 'invalid' as never }).presetMode).toBe('independent');
    expect(DEFAULT_THEATER_CONFIG.prompts.length).toBeGreaterThanOrEqual(5);
  });

  it('supports per-worldbook entry filtering and auto-generation prompt selection', () => {
    const entries = [
      { uid: '1', enabled: true, content: '设定 A' },
      { uid: '2', enabled: false, content: '设定 B（默认禁用但可手动勾选）' },
      { uid: '3', enabled: true, content: '   ' },
    ];
    expect(selectWorldBookEntries(entries, undefined).map((e) => e.uid)).toEqual(['1']);
    expect(selectWorldBookEntries(entries, ['2']).map((e) => e.uid)).toEqual(['2']);
    expect(selectWorldBookEntries(entries, []).map((e) => e.uid)).toEqual([]);

    const cfgSpecific = normalizeTheaterConfig({
      autoPromptMode: 'specific',
      autoSpecificPromptId: DEFAULT_THEATER_PROMPTS[2].id,
      extraWorldBooks: ['扩展书A', '扩展书A', '扩展书B'],
      worldBookEntries: { '扩展书A': ['1', '2', '1'] },
    });
    expect(cfgSpecific.extraWorldBooks).toEqual(['扩展书A', '扩展书B']);
    expect(cfgSpecific.worldBookEntries['扩展书A']).toEqual(['1', '2']);
    expect(pickAutoTheaterPrompts(cfgSpecific).map((p) => p.id)).toEqual([DEFAULT_THEATER_PROMPTS[2].id]);

    const cfgRandom = normalizeTheaterConfig({ autoPromptMode: 'random', randomCount: 1 });
    expect(pickAutoTheaterPrompts(cfgRandom, () => 0)).toHaveLength(1);
  });

  it('deduplicates char, persona, and worldbook entries already rendered in ST preset', () => {
    const snap = {
      userName: '小橘',
      charName: '林深',
      charDescription: '{{char}} 是住在海边的画师，平时总帮 {{user}} 留一杯热牛奶。',
      charPersonality: '安静温和，偶尔嘴硬。',
      charScenario: '雨季的海边小镇。',
      userPersona: '常来避雨的邻居书店老板。',
      worldbookEntries: [
        { book: '主世界书', title: '海边灯塔', content: '镇东的旧灯塔每晚八点准时亮灯，是两人的秘密据点。' },
        { book: '额外小剧场书', title: '平行校园', content: '如果两人读同一所高中，会在天台分吃同一份便当。' },
      ],
      recentMessages: [
        { name: '林深', isUser: false, text: '牛奶温好了，快喝。' },
      ],
    };

    // 空预设：完整保留
    const untouched = deduplicateTheaterContextAgainstPreset(snap, '');
    expect(untouched.omitted).toEqual({ char: false, persona: false, worldbookCount: 0 });
    expect(untouched.context.worldbookEntries).toHaveLength(2);

    // 渲染后的预设（已展开 {{char}}/{{user}} 宏，含角色、人设与主世界书条目，不含额外世界书条目）
    const renderedPreset = [
      '林深 是住在海边的画师，平时总帮 小橘 留一杯热牛奶。',
      '安静温和，偶尔嘴硬。',
      '雨季的海边小镇。',
      '常来避雨的邻居书店老板。',
      '镇东的旧灯塔每晚八点准时亮灯，是两人的秘密据点。',
    ].join('\n\n');

    const deduped = deduplicateTheaterContextAgainstPreset(snap, renderedPreset);
    expect(deduped.omitted).toEqual({ char: true, persona: true, worldbookCount: 1 });
    expect(deduped.context.charDescription).toBe('');
    expect(deduped.context.userPersona).toBe('');
    expect(deduped.context.worldbookEntries?.map((e) => e.title)).toEqual(['平行校园']);
    expect(deduped.context.worldbookText).toContain('平行校园');
    expect(deduped.context.worldbookText).not.toContain('海边灯塔');
    expect(deduped.context.recentMessages).toHaveLength(1);

    // 全部角色字段去重后，skipEmptyCharBlock=true 不再发多余空 <character_reference>
    const built = buildTheaterMessages({
      config: DEFAULT_THEATER_CONFIG,
      context: deduped.context,
      selectedPrompts: [DEFAULT_THEATER_PROMPTS[0]],
      skipEmptyCharBlock: deduped.omitted.char,
    });
    expect(built.messages[1].content).not.toContain('<character_reference>');
    expect(built.messages[1].content).not.toContain('<user_persona');
    expect(built.messages[1].content).toContain('<worldbook_reference>');
    expect(built.messages[1].content).toContain('平行校园');
    expect(built.messages[1].content).toContain('<recent_chat_reference>');
  });

  it('normalizes, parses, applies, imports, and merges SillyTavern regex beautification rules', () => {
    expect(DEFAULT_THEATER_CONFIG.autoRenderHtml).toBe(true);
    expect(DEFAULT_THEATER_CONFIG.applyRegexInRender).toBe(true);
    expect(DEFAULT_THEATER_CONFIG.regexRules).toEqual([]);

    const nativeRule = normalizeTheaterRegexRule({
      scriptName: '私密日记卡片',
      findRegex: '/<diary title="([^"]*)">([\\s\\S]*?)<\\/diary>/gi',
      replaceString: '<div class="diary"><h4>$1</h4><p>$2</p><small>{{char}} → {{user}}</small></div>',
      trimStrings: ['[draft]'],
      disabled: false,
    });
    expect(nativeRule).not.toBeNull();
    expect(nativeRule?.enabled).toBe(true);

    const helperRule = normalizeTheaterRegexRule({
      script_name: '聊天条美化',
      find_regex: '/\\[msg\\]([\\s\\S]*?)\\[\\/msg\\]/g',
      replace_string: '<section class="msg">{{match}}</section>',
      enabled: false,
    });
    expect(helperRule?.name).toBe('聊天条美化');
    expect(helperRule?.enabled).toBe(false);

    expect(parseStRegexLiteral('/abc/GGi')?.flags).toBe('gi');
    expect(parseStRegexLiteral('[unclosed')).toBeNull();
    expect(parseStRegexLiteral('foo\\d+')?.flags).toBe('g');

    const applied = applyTheaterRegexRules(
      '前文\n<diary title="雨夜">今天 [draft]借了伞。</diary>\n[msg]不该命中[/msg]',
      [nativeRule!, helperRule!],
      { user: '小橘', char: '林深' },
    );
    expect(applied.matchedNames).toEqual(['私密日记卡片']);
    expect(applied.text).toContain('<div class="diary"><h4>雨夜</h4><p>今天 借了伞。</p><small>林深 → 小橘</small></div>');
    expect(applied.text).toContain('[msg]不该命中[/msg]');

    // substituteRegex = 2 会对宏值做正则转义
    const macroRule = normalizeTheaterRegexRule({
      name: '高亮角色',
      findRegex: '/{{char}}/g',
      replaceString: '<div class="hi">$&</div>',
      substituteRegex: 2,
      enabled: true,
    })!;
    expect(applyTheaterRegexRules('A.B 来了', [macroRule], { char: 'A.B' }).text).toBe('<div class="hi">A.B</div> 来了');
    expect(applyTheaterRegexRules('AXB 来了', [macroRule], { char: 'A.B' }).text).toBe('AXB 来了');

    // 支持单条 / 数组 / 导出包 / 预设 JSON / 角色卡 JSON 导入与去重合并
    const bundle = serializeTheaterRegexRules([nativeRule!]);
    expect(parseTheaterRegexImport(bundle)).toHaveLength(1);
    expect(parseTheaterRegexImport(JSON.stringify({
      scriptName: '单条导入',
      findRegex: '/<x>(.*?)<\\/x>/g',
      replaceString: '<div>$1</div>',
    }))).toHaveLength(1);
    expect(parseTheaterRegexImport(JSON.stringify({
      data: {
        extensions: {
          regex_scripts: [
            { scriptName: '卡内正则', findRegex: '/<card>(.*?)<\\/card>/g', replaceString: '<article>$1</article>' },
          ],
        },
      },
    }))[0].name).toBe('卡内正则');
    expect(() => parseTheaterRegexImport('{"foo": 123}')).toThrow();

    const merged = mergeTheaterRegexRules([nativeRule!], [nativeRule!, macroRule]);
    expect(merged.added).toBe(1);
    expect(merged.skipped).toBe(1);
    expect(merged.merged).toHaveLength(2);
  });

  it('detects HTML documents, fenced blocks with prose, fragments, and builds safe sandbox srcdoc', () => {
    expect(detectTheaterHtml('普通的一段文字，没有任何 HTML 标签。')).toEqual({
      isHtml: false,
      mode: 'none',
      html: '',
    });

    const fullDoc = '<!doctype html><html><head><style>body{color:red}</style></head><body><h1>Hi</h1></body></html>';
    expect(detectTheaterHtml(fullDoc)).toMatchObject({ isHtml: true, mode: 'document' });
    expect(detectTheaterHtml('```html\n' + fullDoc + '\n```')).toMatchObject({ isHtml: true, mode: 'document' });

    const mixed = '序言 <safe>\n\n```html\n<div class="box">卡片</div>\n```\n\n尾声';
    const mixedRes = detectTheaterHtml(mixed);
    expect(mixedRes.isHtml).toBe(true);
    expect(mixedRes.mode).toBe('fragment');
    expect(mixedRes.html).toContain('&lt;safe&gt;');
    expect(mixedRes.html).toContain('<div class="box">卡片</div>');
    expect(mixedRes.html).toContain('<p class="stn-theater-prose">尾声</p>');

    const fragRes = detectTheaterHtml('<style>.a{color:gold}</style><div class="a">内容</div>');
    expect(fragRes).toMatchObject({ isHtml: true, mode: 'fragment' });

    // 未闭合的 ```html 围栏（例如流式截断或正则移除了末尾 ```）绝不泄漏字面量 ```html
    const unclosedFrag = detectTheaterHtml('```html\n<style>.a{color:gold}</style><div class="a">卡片</div>');
    expect(unclosedFrag.isHtml).toBe(true);
    expect(unclosedFrag.mode).toBe('fragment');
    expect(unclosedFrag.html).not.toContain('```');
    const unclosedLine = detectTheaterHtml('```html\n<div>内容</div>\n```');
    expect(unclosedLine.isHtml).toBe(true);
    expect(unclosedLine.html).not.toContain('```');

    const srcdocFrag = buildTheaterSandboxSrcdoc({
      html: '<style>.a{color:gold}</style><div class="a">内容</div>',
      mode: 'fragment',
      frameId: 'f_1',
      textColor: 'red;}</style><script>alert(1)</script>',
    });
    expect(srcdocFrag).toContain('stn-theater-height');
    expect(srcdocFrag).toContain('"f_1"');
    expect(srcdocFrag).not.toContain('alert(1)');
    expect(srcdocFrag.indexOf('background:transparent')).toBeLessThan(srcdocFrag.indexOf('.a{color:gold}'));

    const srcdocDoc = buildTheaterSandboxSrcdoc({
      html: fullDoc,
      mode: 'document',
      frameId: 'f_2',
    });
    expect(srcdocDoc).toContain('stn-theater-height');
    expect(srcdocDoc).toContain('</body></html>');
    expect(srcdocDoc).not.toContain('stn-theater-prose');
    for (const preview of [srcdocDoc, srcdocFrag]) {
      expect(preview).toContain("default-src 'none'");
      expect(preview.indexOf('Content-Security-Policy')).toBeLessThan(preview.indexOf('<style>'));
    }
  });

  it('caches compiled regexes safely, resets lastIndex, detects slow rules, and skips paused rules', () => {
    clearTheaterRegexCache();
    const re1 = parseStRegexLiteral('/foo\\d+/gi');
    expect(re1).not.toBeNull();
    expect(re1?.test('foo123')).toBe(true);
    expect(re1?.lastIndex).toBeGreaterThan(0);

    const re2 = parseStRegexLiteral('/foo\\d+/gi');
    expect(re2).toBe(re1);
    expect(re2?.lastIndex).toBe(0);
    expect(re2?.test('foo456')).toBe(true);
    expect(parseStRegexLiteral('[unclosed')).toBeNull();
    expect(parseStRegexLiteral('[unclosed')).toBeNull();

    const ruleSlow = normalizeTheaterRegexRule({
      id: 'r_slow',
      name: '疑似慢正则',
      findRegex: '/<a>(.*?)<\\/a>/g',
      replaceString: '<div class="a">$1</div>',
      enabled: true,
    })!;
    const ruleFast = normalizeTheaterRegexRule({
      id: 'r_fast',
      name: '快速正则',
      findRegex: '/<b>(.*?)<\\/b>/g',
      replaceString: '<div class="b">$1</div>',
      enabled: true,
    })!;

    // 模拟 ruleSlow 耗时 620ms，ruleFast 耗时 5ms
    const ticks = [0, 620, 700, 705];
    let tickIdx = 0;
    const mockNow = () => ticks[tickIdx++] ?? 800;

    const firstPass = applyTheaterRegexRules(
      '<a>一</a> <b>二</b>',
      [ruleSlow, ruleFast],
      undefined,
      { now: mockNow, slowThresholdMs: THEATER_REGEX_SLOW_THRESHOLD_MS },
    );
    expect(firstPass.slowHits).toEqual([{ id: 'r_slow', name: '疑似慢正则', elapsedMs: 620 }]);
    expect(firstPass.skippedPausedNames).toEqual([]);
    expect(firstPass.matchedNames).toEqual(['疑似慢正则', '快速正则']);

    // 熔断后跳过 r_slow，仍正常执行 r_fast
    const pausedPass = applyTheaterRegexRules(
      '<a>一</a> <b>二</b>',
      [ruleSlow, ruleFast],
      undefined,
      { pausedRuleIds: new Set(['r_slow']) },
    );
    expect(pausedPass.skippedPausedNames).toEqual(['疑似慢正则']);
    expect(pausedPass.matchedNames).toEqual(['快速正则']);
    expect(pausedPass.text).toContain('<a>一</a>');
    expect(pausedPass.text).toContain('<div class="b">二</div>');

    // buildTheaterRegexSignature 稳定性与敏感性
    const sigBase = buildTheaterRegexSignature(true, [ruleSlow, ruleFast], undefined, { user: 'U', char: 'C' });
    const sigDisabledDiff = buildTheaterRegexSignature(
      true,
      [ruleSlow, ruleFast, { ...ruleSlow, id: 'r_off', name: '停用规则', enabled: false }],
      undefined,
      { user: 'U', char: 'C' },
    );
    expect(sigDisabledDiff).toBe(sigBase);
    expect(buildTheaterRegexSignature(false, [ruleSlow, ruleFast], undefined, { user: 'U', char: 'C' })).not.toBe(sigBase);
    expect(buildTheaterRegexSignature(true, [ruleSlow, ruleFast], new Set(['r_slow']), { user: 'U', char: 'C' })).not.toBe(sigBase);
    expect(buildTheaterRegexSignature(true, [ruleSlow, ruleFast], undefined, { user: 'U2', char: 'C' })).not.toBe(sigBase);
  });

  it('cleans thinking/MVU blocks, skips only MVU update rules (keeping stage lore), formats read-only stat_data, and filters ST regex scopes', () => {
    // 1. 兜底清洗近期聊天中的思考块与 MVU 变量更新协议块
    const cleaned = cleanTheaterChatSnippet(
      '<thinking>推理过程</thinking>\n正文第一段。\n<UpdateVariable>_.set("好感度", 80)</UpdateVariable>\n<UpdateAnalysis>分析</UpdateAnalysis>\n<StatusPlaceHolderImpl/>\n正文第二段。',
    );
    expect(cleaned).toContain('正文第一段。');
    expect(cleaned).toContain('正文第二段。');
    expect(cleaned).not.toContain('推理过程');
    expect(cleaned).not.toContain('UpdateVariable');
    expect(cleaned).not.toContain('UpdateAnalysis');
    expect(cleaned).not.toContain('StatusPlaceHolderImpl');

    // 2. MVU 世界书智能区分：跳过纯更新规则 / [InitVar]，完整保留带条件的阶段人设！
    const wbEntries = [
      { uid: '1', title: '[InitVar]', enabled: true, content: '好感度: 10\n地点: 便利店' },
      { uid: '2', title: '[mvu_update]变量更新规则', enabled: true, content: '每次回复后按规则更新。' },
      { uid: '3', title: '状态与输出说明', enabled: true, content: '请在文末输出 <UpdateVariable> 并使用 _.set("hp", 90)。' },
      {
        uid: '4',
        title: '阶段二·亲密人设',
        enabled: true,
        content: '<%_ if (getvar("stat_data.好感度") >= 60) { _%>林深此时会主动牵起 {{user}} 的手。<%_ } _%>',
      },
      { uid: '5', title: '世界观·海边灯塔', enabled: true, content: '灯塔建于1928年。' },
    ];
    expect(isMvuUpdateRuleWorldEntry(wbEntries[0])).toBe(true);
    expect(isMvuUpdateRuleWorldEntry(wbEntries[1])).toBe(true);
    expect(isMvuUpdateRuleWorldEntry(wbEntries[2])).toBe(true);
    expect(isMvuUpdateRuleWorldEntry(wbEntries[3])).toBe(false);
    expect(isMvuUpdateRuleWorldEntry(wbEntries[4])).toBe(false);

    const autoPicked = selectWorldBookEntries(wbEntries, undefined, { excludeMvuUpdateRules: true });
    expect(autoPicked.map((e) => e.uid)).toEqual(['4', '5']);

    // 用户显式勾选时仍以用户选择为准
    const manualPicked = selectWorldBookEntries(wbEntries, ['1', '4'], { excludeMvuUpdateRules: true });
    expect(manualPicked.map((e) => e.uid)).toEqual(['1', '4']);

    // 3. 只读 MVU stat_data 格式化（剥离 $meta / extensible）
    const mvuText = formatMvuStateSnapshot({
      好感度: 75,
      地点: '旧车站',
      $meta: { extensible: true },
      背包: { 钥匙: 1, __meta: { locked: true } },
    });
    expect(mvuText).toContain('"好感度": 75');
    expect(mvuText).toContain('"旧车站"');
    expect(mvuText).not.toContain('$meta');
    expect(mvuText).not.toContain('__meta');
    expect(formatMvuStateSnapshot({ $meta: { extensible: true } })).toBe('');
    expect(formatMvuStateSnapshot({ a: 'x'.repeat(500) }, 120).endsWith('…')).toBe(true);

    // 4. 酒馆正则作用域过滤（prompt vs display / placement / depth）
    const rxPrompt = normalizeTheaterRegexRule({
      scriptName: '去预设思维链',
      findRegex: '/<cot>[\\s\\S]*?<\\/cot>/g',
      replaceString: '',
      promptOnly: true,
      markdownOnly: false,
      placement: [2],
      minDepth: 0,
      maxDepth: 5,
    })!;
    const rxDisplay = normalizeTheaterRegexRule({
      scriptName: '折叠思维链',
      findRegex: '/<cot>([\\s\\S]*?)<\\/cot>/g',
      replaceString: '<details>$1</details>',
      promptOnly: false,
      markdownOnly: true,
      placement: [2],
    })!;
    const rxDirect = normalizeTheaterRegexRule({
      scriptName: '通用美化',
      findRegex: '/\\[hi\\](.*?)\\[\\/hi\\]/g',
      replaceString: '<b>$1</b>',
      promptOnly: false,
      markdownOnly: false,
      placement: [2],
    })!;
    const rxUserOnly = normalizeTheaterRegexRule({
      scriptName: '仅用户输入',
      findRegex: '/test/g',
      replaceString: 'ok',
      promptOnly: true,
      placement: [1],
    })!;
    const allSt = [rxPrompt, rxDisplay, rxDirect, rxUserOnly];
    expect(filterStRegexRulesForTheater(allSt, { stage: 'prompt', placement: 2, depth: 2 }).map((r) => r.name))
      .toEqual(['去预设思维链']);
    expect(filterStRegexRulesForTheater(allSt, { stage: 'prompt', placement: 2, depth: 8 }).map((r) => r.name))
      .toEqual([]);
    expect(filterStRegexRulesForTheater(allSt, { stage: 'display', placement: 2, depth: 0 }).map((r) => r.name))
      .toEqual(['折叠思维链', '通用美化']);

    // 5. buildTheaterMessages 防 MVU 泄露护栏与只读状态块
    const built = buildTheaterMessages({
      config: { ...DEFAULT_THEATER_CONFIG, includeMvuState: true },
      context: {
        userName: '小橘',
        charName: '林深',
        mvuStateText: mvuText,
        recentMessages: [],
      },
      selectedPrompts: [DEFAULT_THEATER_PROMPTS[0]],
    });
    expect(built.messages[0].content).toContain('<UpdateVariable>');
    expect(built.messages[1].content).toContain('<mvu_state_reference');
    expect(built.messages[1].content).toContain('"好感度": 75');
  });

  it('supports original $ / ¥ TXT import, original JSON backup import, deduplication, continuation, injectMode, and promptSets', () => {
    // 1. 原版 $ / ¥ 标题【标签】批量文本导入
    const dollarTxt = [
      '$雨夜便利店【日常，轻松】',
      '两人买关东煮顺便躲雨。',
      '',
      '¥旧书店奇遇【治愈, 校园】',
      '翻出一张泛黄的车票。',
    ].join('\n');
    const parsedDollar = parseTheaterTextImport(dollarTxt, { defaultMode: 'random', extraTag: '群友' });
    expect(parsedDollar).toHaveLength(2);
    expect(parsedDollar[0]).toMatchObject({
      title: '雨夜便利店',
      text: '两人买关东煮顺便躲雨。',
      tags: ['日常', '轻松', '群友'],
      mode: 'random',
    });
    expect(parsedDollar[1]).toMatchObject({
      title: '旧书店奇遇',
      text: '翻出一张泛黄的车票。',
      tags: ['治愈', '校园', '群友'],
    });

    // 2. 原版脚本 JSON 备份导入（保留 fixedPrompts / randomPrompts 归属及 selected 状态）
    const origJson = JSON.stringify({
      fixedPrompts: [{ title: '固定格式', content: '统一用第三人称。', selected: true }],
      randomPrompts: [{ name: '随机约会', text: '去水族馆看水母。', selected: false }],
    });
    const importedOrig = parseTheaterPromptsImport(origJson);
    expect(importedOrig.items).toHaveLength(2);
    expect(importedOrig.items[0]).toMatchObject({ title: '固定格式', mode: 'fixed', enabled: true });
    expect(importedOrig.items[1]).toMatchObject({ title: '随机约会', mode: 'random', enabled: false });

    // 3. 题词去重（保留启用状态并合并标签）
    const dedup = deduplicateTheaterPrompts([
      { id: '1', title: '雨夜', text: '躲雨聊聊天。', tags: ['默认'], mode: 'random', enabled: false },
      { id: '2', title: '雨夜', text: '躲雨聊聊天。', tags: ['收藏'], mode: 'random', enabled: true },
      { id: '3', title: '晴天', text: '天台吃便当。', tags: [], mode: 'random', enabled: true },
    ]);
    expect(dedup.removed).toBe(1);
    expect(dedup.items).toHaveLength(2);
    expect(dedup.items[0].enabled).toBe(true);
    expect(dedup.items[0].tags).toEqual(['默认', '收藏']);

    // 4. 续写消息拼接与重叠去重
    const cont = buildTheaterMessages({
      config: DEFAULT_THEATER_CONFIG,
      context: { userName: '小橘', charName: '林深', recentMessages: [] },
      selectedPrompts: [DEFAULT_THEATER_PROMPTS[0]],
      continueFrom: '第一段写到这里',
    });
    expect(cont.messages).toHaveLength(4);
    expect(cont.messages[2]).toEqual({ role: 'assistant', content: '第一段写到这里' });
    expect(cont.messages[3].role).toBe('user');

    expect(joinTheaterContinuation('<div>你好', '<span>世界</span></div>')).toBe('<div>你好\n<span>世界</span></div>');
    expect(joinTheaterContinuation('<div class="a', '">内容</div>')).toBe('<div class="a">内容</div>');
    expect(joinTheaterContinuation('这是一段足够长用来检测重叠的结尾文字。', '这是一段足够长用来检测重叠的结尾文字。接下来继续写。'))
      .toBe('这是一段足够长用来检测重叠的结尾文字。接下来继续写。');

    // 5. injectMode 与 promptSets 归一化
    const cfg = normalizeTheaterConfig({
      injectMode: 'add-swipe',
      promptSets: [
        { id: 's1', name: '古风', enabledIds: ['a', 'a', 'b'], fixedIds: ['a'] },
        { id: 's2', name: '  ', enabledIds: [], fixedIds: [] },
      ],
      activePromptSetId: 's1',
    });
    expect(cfg.injectMode).toBe('add-swipe');
    expect(cfg.promptSets).toEqual([{ id: 's1', name: '古风', enabledIds: ['a', 'b'], fixedIds: ['a'] }]);
    expect(cfg.activePromptSetId).toBe('s1');
    expect(normalizeTheaterConfig({ activePromptSetId: 'missing' }).activePromptSetId).toBe('');
  });

  it('normalizes, recovers interrupted streaming drafts, upserts, caps, and removes recent theater drafts', () => {
    const recovered = normalizeTheaterRecentDrafts([
      {
        id: 'd1',
        title: '',
        titles: ['雨夜便利店'],
        content: '正在流式输出的半段文字',
        createdAt: 1700000000000,
        charName: '林深',
        floor: 3,
        status: 'streaming',
      },
      { id: 'd1', title: '重复 ID', content: '不应保留', status: 'done' },
      { id: 'empty', title: '空记录', content: '   ', status: 'done' },
      { id: 'bad', content: 123 },
      {
        id: 'long',
        title: '超长内容',
        content: 'x'.repeat(THEATER_DRAFT_MAX_CHARS + 50),
        createdAt: 1700000001000,
        status: 'done',
      },
    ], { markStreamingAsStopped: true });

    expect(recovered).toHaveLength(2);
    expect(recovered[0]).toMatchObject({
      id: 'd1',
      title: '雨夜便利店',
      titles: ['雨夜便利店'],
      charName: '林深',
      floor: 3,
      status: 'stopped',
    });
    expect(recovered[1].id).toBe('long');
    expect(recovered[1].content).toHaveLength(THEATER_DRAFT_MAX_CHARS);

    // 更新已有草稿保持原位，不重复新增
    const updated = upsertTheaterRecentDraft(recovered, { ...recovered[1], content: '已更新' });
    expect(updated).toHaveLength(2);
    expect(updated[1].content).toBe('已更新');

    // 新增超过上限时从末尾淘汰最旧草稿
    let list = updated;
    for (let i = 0; i < THEATER_DRAFT_HISTORY_MAX + 3; i++) {
      list = upsertTheaterRecentDraft(list, {
        id: `n_${i}`,
        title: `草稿 ${i}`,
        titles: [`草稿 ${i}`],
        content: `正文 ${i}`,
        createdAt: 1700000002000 + i,
        charName: '林深',
        floor: null,
        status: 'done',
      });
    }
    expect(list).toHaveLength(THEATER_DRAFT_HISTORY_MAX);
    expect(list[0].id).toBe(`n_${THEATER_DRAFT_HISTORY_MAX + 2}`);

    const afterRemove = removeTheaterRecentDraft(list, list[0].id);
    expect(afterRemove).toHaveLength(THEATER_DRAFT_HISTORY_MAX - 1);
    expect(afterRemove.some((d) => d.id === list[0].id)).toBe(false);
  });

  it('injects isolated in-memory storage shim without relaxing CSP in both sandbox modes', () => {
    expect(DEFAULT_THEATER_CONFIG.allowExternalRenderAssets).toBe(false);
    expect(DEFAULT_THEATER_CONFIG.allowExternalRenderScripts).toBe(false);
    expect(normalizeTheaterConfig({ allowExternalRenderAssets: true }).allowExternalRenderAssets).toBe(true);
    expect(normalizeTheaterConfig({ allowExternalRenderScripts: true }).allowExternalRenderScripts).toBe(true);

    const docHtml = '<!doctype html><html><head><style>.a{color:red}</style></head><body><script>localStorage.setItem("k","v")</script></body></html>';
    for (const [mode, html] of [['document', docHtml], ['fragment', '<div class="x">hi</div>']] as const) {
      const srcdoc = buildTheaterSandboxSrcdoc({ html, mode, frameId: `shim_${mode}` });
      expect(srcdoc).toContain("default-src 'none'");
      expect(srcdoc).not.toContain('https:');
      expect(srcdoc).not.toContain('unsafe-eval');
      expect(srcdoc).toContain('img-src data: blob:');
      expect(srcdoc).toContain('font-src data:');
      expect(srcdoc).toContain('localStorage');
      expect(srcdoc).toContain('sessionStorage');
      expect(srcdoc).toContain('document.cookie');
      expect(srcdoc).toContain('triggerSlash');
      expect(srcdoc).toContain('stn-theater-setinput');
      expect(srcdoc.indexOf('Content-Security-Policy')).toBeLessThan(srcdoc.indexOf('__stn_probe__'));
      expect(srcdoc.indexOf('__stn_probe__')).toBeLessThan(srcdoc.indexOf('<style>'));

      const extDoc = buildTheaterSandboxSrcdoc({ html, mode, frameId: `ext_${mode}`, allowExternalAssets: true });
      expect(extDoc).toContain("img-src https: data: blob:");
      expect(extDoc).toContain("font-src https: data:");
      expect(extDoc).toContain("style-src 'unsafe-inline' https:");
      expect(extDoc).toContain("connect-src 'none'");
      expect(extDoc).toContain("script-src 'unsafe-inline'");
      expect(extDoc).not.toContain("script-src 'unsafe-inline' https:");
      expect(extDoc).toContain('<meta name="referrer" content="no-referrer">');
      expect(extDoc.indexOf('Content-Security-Policy')).toBeLessThan(extDoc.indexOf('__stn_probe__'));
      expect(extDoc.indexOf('__stn_probe__')).toBeLessThan(extDoc.indexOf('<style>'));

      const scriptDoc = buildTheaterSandboxSrcdoc({ html, mode, frameId: `scr_${mode}`, allowExternalScripts: true });
      expect(scriptDoc).toContain("script-src 'unsafe-inline' 'unsafe-eval' https:");
      expect(scriptDoc).toContain("connect-src https: wss:");
      expect(scriptDoc).toContain("object-src 'none'");
      expect(scriptDoc).toContain("frame-src 'none'");
      expect(scriptDoc).toContain('<meta name="referrer" content="no-referrer">');
      expect(scriptDoc.indexOf('Content-Security-Policy')).toBeLessThan(scriptDoc.indexOf('__stn_probe__'));
      expect(scriptDoc.indexOf('__stn_probe__')).toBeLessThan(scriptDoc.indexOf('<style>'));
    }
  });

  it('strips paired, prefill-style, and custom reasoning delimiters without harming prose', () => {
    expect(DEFAULT_THEATER_CONFIG.hideThinkingInRender).toBe(true);
    expect(normalizeTheaterConfig({ hideThinkingInRender: false }).hideThinkingInRender).toBe(false);

    // Paired <thinking> / <think>
    const paired = stripTheaterThinkingBlocks('<thinking>\n分析一下\n</thinking>\n\n真正的小剧场正文。');
    expect(paired).toEqual({ text: '真正的小剧场正文。', stripped: true });

    // Prefill 风格：开标签在 preset 预填中，模型返回直接以思考内容开头并以 </thinking> 结束
    const prefill = stripTheaterThinkingBlocks('# Phase.捕捉输入 - 输入分析：诗绪里\n\n</thinking>\n\n窗外下着细雨。');
    expect(prefill).toEqual({ text: '窗外下着细雨。', stripped: true });

    // ST 自定义 reasoning 分隔符
    const custom = stripTheaterThinkingBlocks('[[COT]]步骤1[[/COT]]\n\n正文开始。', { prefix: '[[COT]]', suffix: '[[/COT]]' });
    expect(custom).toEqual({ text: '正文开始。', stripped: true });

    // 无思考标签时不误伤正文
    const clean = stripTheaterThinkingBlocks('只是普通的小剧场故事。');
    expect(clean).toEqual({ text: '只是普通的小剧场故事。', stripped: false });

    // cleanTheaterChatSnippet 同步剥离 prefill 思维链 + MVU 协议块
    expect(cleanTheaterChatSnippet('推理...\n</think>\n剧情正文。<UpdateVariable>_.set("a",1)</UpdateVariable>')).toBe('剧情正文。');
  });

  it('guards cross-preset chat cleanup rules and maps TavernHelper regex metadata', () => {
    const wipeUser = normalizeTheaterRegexRule({
      scriptName: '不发历史用户输入',
      findRegex: '^([\\s\\S]*)$',
      replaceString: '',
      promptOnly: true,
      placement: [1],
    })!;
    const wrapTag = normalizeTheaterRegexRule({
      scriptName: '包裹最新输入',
      findRegex: '/^([\\s\\S]*)$/',
      replaceString: '<latest_user_input>\n$1\n</latest_user_input>',
      promptOnly: true,
      placement: [1],
    })!;
    const stripCot = normalizeTheaterRegexRule({
      scriptName: '隐藏思考',
      findRegex: '/<cot>[\\s\\S]*?<\\/cot>/g',
      replaceString: '',
      promptOnly: true,
      placement: [2],
    })!;

    expect(isSafeChatContextPromptRule(wipeUser, { crossPreset: false })).toBe(false);
    expect(isSafeChatContextPromptRule(wipeUser, { crossPreset: true })).toBe(false);
    expect(isSafeChatContextPromptRule(wrapTag, { crossPreset: false })).toBe(true);
    expect(isSafeChatContextPromptRule(wrapTag, { crossPreset: true })).toBe(false);
    expect(isSafeChatContextPromptRule(stripCot, { crossPreset: true })).toBe(true);

    // TavernHelper TavernRegex object mapping
    const thRule = normalizeTheaterRegexRule({
      script_name: '助手格式正则',
      find_regex: '/<card>(.*?)<\\/card>/g',
      replace_string: '<div>$1</div>',
      source: { user_input: false, ai_output: true, world_info: true },
      destination: { display: true, prompt: false },
      min_depth: 1,
      max_depth: 5,
    })!;
    expect(thRule.placement).toEqual([2, 5]);
    expect(thRule.markdownOnly).toBe(true);
    expect(thRule.promptOnly).toBe(false);
    expect(thRule.minDepth).toBe(1);
    expect(thRule.maxDepth).toBe(5);
  });

  it('replaces {{match}} in a single pass and handles mixed prose with embedded HTML documents and fences', () => {
    const priceRule = normalizeTheaterRegexRule({
      name: '小票',
      findRegex: '/<r>([\\s\\S]*?)<\\/r>/g',
      replaceString: '<div class="r">{{match}}</div>',
      enabled: true,
    })!;
    const priceOut = applyTheaterRegexRules('<r>总价 $16.00 与 $1 券</r>', [priceRule]);
    expect(priceOut.text).toBe('<div class="r"><r>总价 $16.00 与 $1 券</r></div>');

    // 无语言标签的 ```\n<!DOCTYPE html>...``` 围栏
    const bareDocFence = '前情提要\n\n```\n<!DOCTYPE html><html><body><h1>Hi</h1></body></html>\n```\n\n后记';
    const bareRes = detectTheaterHtml(bareDocFence);
    expect(bareRes.isHtml).toBe(true);
    expect(bareRes.mode).toBe('fragment');
    expect(bareRes.html).toContain('<p class="stn-theater-prose">前情提要</p>');
    expect(bareRes.html).toContain('<h1>Hi</h1>');
    expect(bareRes.html).toContain('<p class="stn-theater-prose">后记</p>');
    expect(bareRes.html).not.toContain('```');

    // 4 反引号围栏 ````html
    const fourFence = '````html\n<div class="card">四反引号</div>\n````';
    const fourRes = detectTheaterHtml(fourFence);
    expect(fourRes).toMatchObject({ isHtml: true, mode: 'fragment', html: '<div class="card">四反引号</div>' });

    // 嵌入式 <details> 包裹完整 HTML 文档 + 外侧多段纯文本正文
    const mixedDetailsDoc = [
      '<details><summary><b>日程表</b></summary>',
      '<!DOCTYPE html><html><body><div id="cal">ok</div></body></html>',
      '</details>',
      '',
      '第一段小说正文。',
      '',
      '第二段小说正文。',
    ].join('\n');
    const mixedRes = detectTheaterHtml(mixedDetailsDoc);
    expect(mixedRes.isHtml).toBe(true);
    expect(mixedRes.mode).toBe('fragment');
    expect(mixedRes.html).toContain('<details><summary><b>日程表</b></summary>');
    expect(mixedRes.html).toContain('<p class="stn-theater-prose">第一段小说正文。</p>');
    expect(mixedRes.html).toContain('<p class="stn-theater-prose">第二段小说正文。</p>');

    // 同预设多条美化混排：未加围栏的 CoT/折叠卡片 + 纯文本 + 带围栏的 HTML 文档，不能把已有 HTML 标签转义成 &lt;div
    const combo = [
      '<div class="cot-card">思考</div>',
      '',
      '正片第一段。',
      '',
      '```',
      '<!DOCTYPE html><html><body><div>选项栏</div></body></html>',
      '```',
    ].join('\n');
    const comboRes = detectTheaterHtml(combo);
    expect(comboRes.isHtml).toBe(true);
    expect(comboRes.mode).toBe('fragment');
    expect(comboRes.html).toContain('<div class="cot-card">思考</div>');
    expect(comboRes.html).not.toContain('&lt;div');
    expect(comboRes.html).toContain('<div>选项栏</div>');
  });

  it('validates restricted /setinput commands strictly for sandboxed triggerSlash bridge', () => {
    expect(parseSafeTheaterSetInputCommand('/setinput 请推进日程\n第二行')).toBe('请推进日程\n第二行');
    expect(parseSafeTheaterSetInputCommand('  /SETINPUT 你好  ')).toBe('你好');
    expect(parseSafeTheaterSetInputCommand('/send 越权发送')).toBeNull();
    expect(parseSafeTheaterSetInputCommand('/del 0')).toBeNull();
    expect(parseSafeTheaterSetInputCommand('/setinput hi | /trigger')).toBeNull();
    expect(parseSafeTheaterSetInputCommand('/setinput hi || /send')).toBeNull();
    expect(parseSafeTheaterSetInputCommand('/setinput    ')).toBeNull();
    expect(parseSafeTheaterSetInputCommand(`/setinput ${'a'.repeat(THEATER_SETINPUT_MAX_CHARS + 1)}`)).toBeNull();
    expect(parseSafeTheaterSetInputCommand(null)).toBeNull();
    expect(parseSafeTheaterSetInputCommand('/setinput 选项 A｜选项 B')).toBe('选项 A｜选项 B');
  });

  it('classifies HTML widget rules accurately without catching tiny wrapper rules', () => {
    expect(isTheaterHtmlWidgetRule({ replaceString: '<!DOCTYPE html><html><body>hi</body></html>' })).toBe(true);
    expect(isTheaterHtmlWidgetRule({ replaceString: '<style>.a{color:red}</style><div class="a">$1</div>' })).toBe(true);
    expect(isTheaterHtmlWidgetRule({ replaceString: '<script>console.log(1)</script><div>$1</div>' })).toBe(true);
    expect(isTheaterHtmlWidgetRule({ replaceString: `<div style="padding:12px">${'x'.repeat(230)}</div>` })).toBe(true);

    // 短包裹/清理规则不应被误判为完整 HTML 卡片
    expect(isTheaterHtmlWidgetRule({ replaceString: '' })).toBe(false);
    expect(isTheaterHtmlWidgetRule({ replaceString: '<details><summary>摘要</summary>$1</details>' })).toBe(false);
    expect(isTheaterHtmlWidgetRule({ replaceString: '<div style="max-width:100%;">$1</div>' })).toBe(false);
    expect(isTheaterHtmlWidgetRule({ replaceString: '“<ruby>$1<rt>$2</rt></ruby>”' })).toBe(false);
  });

  it('protects rendered HTML widgets against greedy fake-thinking and prose cleanup regexes', () => {
    const calendarRule = normalizeTheaterRegexRule({
      scriptName: '【日程表】卡片美化',
      findRegex: '/<calendar_widget>([\\s\\S]*?)<\\/calendar_widget>/',
      replaceString: '<!DOCTYPE html><html><head><style>body{margin:0;}</style></head><body><div class="calendar-card">$1</div><script>/* indent keep */\n  const ok = "极其好看";</script></body></html>',
      markdownOnly: true,
      enabled: true,
    })!;
    const stripIndent = normalizeTheaterRegexRule({
      scriptName: '杀全文缩进',
      findRegex: '/^[ \\t]+/gm',
      replaceString: '',
      markdownOnly: true,
      enabled: true,
    })!;
    const stripWord = normalizeTheaterRegexRule({
      scriptName: '一键去极其',
      findRegex: '/极其[的地得]?/g',
      replaceString: '',
      markdownOnly: true,
      enabled: true,
    })!;
    const stripHtmlComment = normalizeTheaterRegexRule({
      scriptName: '去除html注释',
      findRegex: '/<!--[\\s\\S]*?-->/g',
      replaceString: '',
      markdownOnly: true,
      enabled: true,
    })!;

    const baseSample = [
      '</details>',
      '<summary>**✰诗绪里行程**</summary>',
      '<calendar_widget>',
      'Date: 8/27|周五',
      'Event: character|行政楼身份信息核验|去核验|09:00|行政楼|整理手套',
      '</calendar_widget>',
      '</details>',
      '',
      '<content>',
      '「时间：4023年08月24日周四 | 20:34」极其安静的房间。',
    ].join('\n');

    const cleanupVariants = [
      { name: 'before-content', findRegex: '/^[\\s\\S]*?(?=<content>)/', replaceString: '', input: baseSample, expectedProse: '安静的房间。' },
      { name: 'until-details', findRegex: '/[\\s\\S]*<\\/details>/', replaceString: '', input: baseSample, expectedProse: '安静的房间。' },
      { name: 'until-thinking', findRegex: '/^[\\s\\S]*<\\/thinking>/', replaceString: '', input: `${baseSample}\n</thinking>\n正文收尾`, expectedProse: '正文收尾' },
      { name: 'capture-content-only', findRegex: '/^[\\s\\S]*?(<content>[\\s\\S]*)$/', replaceString: '$1', input: baseSample, expectedProse: '安静的房间。' },
    ];

    for (const v of cleanupVariants) {
      const fakeCot = normalizeTheaterRegexRule({
        scriptName: `【打工喵】去假思维链-${v.name}`,
        findRegex: v.findRegex,
        replaceString: v.replaceString,
        markdownOnly: true,
        enabled: true,
      })!;
      const applied = applyTheaterRegexRules(
        v.input,
        [calendarRule, fakeCot, stripIndent, stripWord, stripHtmlComment],
        undefined,
        { protectHtmlWidgets: true, keepWidgetTokens: true },
      );
      const afterThinking = stripTheaterThinkingBlocks(applied.text);
      const finalText = restoreTheaterProtectedWidgets(afterThinking.text, applied.protectedWidgets);
      const detected = detectTheaterHtml(finalText);

      expect(detected.isHtml).toBe(true);
      expect(detected.html).toContain('<div class="calendar-card">');
      expect(detected.html).toContain('行政楼身份信息核验');
      // 卡片内部 JS 缩进和文案不被后续清理正则破坏
      expect(detected.html).toContain('  const ok = "极其好看";');
      // 外部多余标签与正文清理生效
      expect(detected.html).not.toContain('<summary>**✰诗绪里行程**</summary>');
      expect(detected.html).toContain(v.expectedProse);
      expect(detected.html).not.toContain('极其安静');
    }

    // stripTheaterThinkingBlocks 的 prefill 截断跨过受保护卡片时，思考被清理但卡片保留
    const prefillSample = '分析步骤...\n\uE000STN_WIDGET_1\uE001\n</thinking>\n正式正文';
    const widgets = new Map([['\uE000STN_WIDGET_1\uE001', '<div class="keep">卡片</div>']]);
    const stripped = stripTheaterThinkingBlocks(prefillSample);
    expect(stripped.stripped).toBe(true);
    const restored = restoreTheaterProtectedWidgets(stripped.text, widgets);
    expect(restored).toContain('<div class="keep">卡片</div>');
    expect(restored).toContain('正式正文');
    expect(restored).not.toContain('分析步骤');
  });
});
