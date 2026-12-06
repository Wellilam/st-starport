import { useRef, useState } from 'preact/hooks';
import {
  generateHarmonyPalette,
  scanCssDecorTexts,
  scanCssImages,
} from '../../core/themeCssScan';
import { currentStTheme, loadThemes, lookOn, stThemes } from '../../look/look';
import {
  activeFontId,
  addCloudFontUrl,
  addLocalFontFile,
  compressCoversDefault,
  deleteStudioFont,
  exportModifiedStTheme,
  replaceThemeCoverSlot,
  resetStudioTypo,
  resetThemeCoverSlot,
  selectStudioFont,
  setCompressCoversDefault,
  startSliderPeek,
  studioFonts,
  studioTick,
  studioTypo,
  themeModsMap,
  updateStudioTypo,
  updateThemeDecorText,
  updateThemePalette,
} from '../../tools/studio/themeStudio';
import { Empty } from '../common';
import { Section } from './parts';

export type StudioSubMode = 'fonts' | 'palette' | 'assets';

export function FontsTypoPanel() {
  const fonts = studioFonts.value;
  const curFont = activeFontId.value;
  const typo = studioTypo.value;
  const fileRef = useRef<HTMLInputElement>(null);
  const [addingWeb, setAddingWeb] = useState(false);
  const [webName, setWebName] = useState('');
  const [webUrl, setWebUrl] = useState('');
  const [webFam, setWebFam] = useState('');

  const hasTypoMod = typo.fontSize > 0 || typo.lineHeight > 0 || typo.paraGap >= 0 || typo.letterSpacing > -10;

  return (
    <div class="stm-studio-stack">
      <Section
        title="正文排版实时调节（拖动滑块自动半透明透视预览）"
        hint="按住滑块左右拖动时，此窗口会自动变淡透明，方便你直接看清后方聊天气泡的字号与行距变化。"
        actions={hasTypoMod ? (
          <button type="button" class="stm-ghost-pill" onClick={resetStudioTypo}>
            <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 恢复默认排版
          </button>
        ) : undefined}
      >
        <div class="stm-slider-grid">
          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>正文字号</span>
              <b>{typo.fontSize >= 12 ? `${typo.fontSize}px` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="11"
              max="24"
              step="0.5"
              value={typo.fontSize >= 12 ? typo.fontSize : 11}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ fontSize: v < 12 ? 0 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>行间距</span>
              <b>{typo.lineHeight >= 1.1 ? typo.lineHeight.toFixed(2) : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="1.15"
              max="2.4"
              step="0.05"
              value={typo.lineHeight >= 1.2 ? typo.lineHeight : 1.15}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ lineHeight: v < 1.2 ? 0 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>段落间距</span>
              <b>{typo.paraGap >= 0 ? `${typo.paraGap.toFixed(1)}em` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="-0.1"
              max="2.0"
              step="0.1"
              value={typo.paraGap >= 0 ? typo.paraGap : -0.1}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ paraGap: v < 0 ? -1 : v });
              }}
            />
          </label>

          <label class="stm-slider-item">
            <div class="stm-slider-head">
              <span>字间距</span>
              <b>{typo.letterSpacing > -10 ? `${typo.letterSpacing.toFixed(1)}px` : '跟随主题'}</b>
            </div>
            <input
              type="range"
              min="-0.6"
              max="3.0"
              step="0.1"
              value={typo.letterSpacing > -10 ? typo.letterSpacing : -0.6}
              onPointerDown={startSliderPeek}
              onTouchStart={startSliderPeek}
              onInput={(e) => {
                const v = Number((e.currentTarget as HTMLInputElement).value);
                updateStudioTypo({ letterSpacing: v <= -0.55 ? -99 : v });
              }}
            />
          </label>
        </div>
      </Section>

      <Section
        title="自定义字体库"
        hint="支持上传本地 .ttf / .otf / .woff2 字体文件（保存在本地浏览器数据库）或添加在线字体 CSS 链接。"
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2,font/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = (e.currentTarget as HTMLInputElement).files?.[0];
                if (f) void addLocalFontFile(f);
                (e.currentTarget as HTMLInputElement).value = '';
              }}
            />
            <button type="button" class="stm-ghost-pill" onClick={() => setAddingWeb(!addingWeb)}>
              <i class="fa-solid fa-link" aria-hidden="true" /> 网络字体
            </button>
            <button type="button" class="stm-ghost-pill primary" onClick={() => fileRef.current?.click()}>
              <i class="fa-solid fa-upload" aria-hidden="true" /> 导入本地字体
            </button>
          </>
        }
      >
        <div class="stm-folder-pills">
          <button
            type="button"
            class={`stm-pill ${typo.scope === 'chat' ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ scope: 'chat' })}
          >
            仅作用于聊天正文
          </button>
          <button
            type="button"
            class={`stm-pill ${typo.scope === 'all' ? 'active' : ''}`}
            onClick={() => updateStudioTypo({ scope: 'all' })}
          >
            作用于全局界面
          </button>
        </div>

        {addingWeb && (
          <div class="stm-studio-editor-box">
            <div class="stm-greet-meta-grid">
              <label class="stn-field">
                <span class="stn-field-label">显示名称</span>
                <input class="text_pole" type="text" placeholder="霞鹜文楷" value={webName} onInput={(e) => setWebName((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stn-field">
                <span class="stn-field-label">CSS font-family 名（若链接为 .css 必填）</span>
                <input class="text_pole" type="text" placeholder="LXGW WenKai" value={webFam} onInput={(e) => setWebFam((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
            <label class="stn-field">
              <span class="stn-field-label">字体文件或 CSS 地址 (URL)</span>
              <input class="text_pole" type="url" placeholder="https://.../result.css 或 .woff2" value={webUrl} onInput={(e) => setWebUrl((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <div class="stm-greet-foot">
              <button type="button" class="stm-ghost-pill" onClick={() => setAddingWeb(false)}>取消</button>
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                onClick={async () => {
                  await addCloudFontUrl(webName, webUrl, webFam);
                  setWebName('');
                  setWebUrl('');
                  setWebFam('');
                  setAddingWeb(false);
                }}
              >
                添加并启用
              </button>
            </div>
          </div>
        )}

        <div class="stm-api-vault-grid">
          <div class={`stm-api-card ${!curFont ? 'is-active' : ''}`}>
            <div class="stm-api-card-main">
              <b>默认字体（跟随酒馆与当前美化）</b>
            </div>
            {curFont && (
              <button type="button" class="stm-ghost-pill" onClick={() => void selectStudioFont('')}>切回默认</button>
            )}
          </div>
          {fonts.map((f) => {
            const on = curFont === f.id;
            return (
              <div key={f.id} class={`stm-api-card ${on ? 'is-active' : ''}`}>
                <div class="stm-api-card-main">
                  <div class="stm-greet-title-row">
                    <b>{f.name}</b>
                    <span class="stm-greet-grp">{f.kind === 'local' ? '本地字体' : '在线字体'}</span>
                  </div>
                </div>
                <div class="stm-greet-acts">
                  {!on && (
                    <button type="button" class="stm-ghost-pill primary" onClick={() => void selectStudioFont(f.id)}>
                      启用
                    </button>
                  )}
                  <button type="button" class="stm-ghost-pill danger" onClick={() => void deleteStudioFont(f.id)}>
                    <i class="fa-regular fa-trash-can" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

export function PaletteRemapPanel() {
  void studioTick.value;
  void loadThemes();
  const tName = !lookOn.value ? currentStTheme() : '';
  const baseTheme = stThemes.value.find((x) => x.name === tName);
  const [seedHex, setSeedHex] = useState('#5b8def');

  if (!tName || !baseTheme) {
    return <Empty>当前处于星航内置外观模式；请先在「主题库」切到任意一套酒馆第三方美化（如月色书房），即可对其实时改色重映射。</Empty>;
  }

  const pal = themeModsMap.value[tName]?.palette ?? {};
  const fields: { key: 'blurTint' | 'chatTint' | 'mainText' | 'italicsText' | 'quoteText'; label: string; fallback: string }[] = [
    { key: 'blurTint', label: '面板底色', fallback: String(baseTheme.blur_tint_color || '#f3f1ec') },
    { key: 'chatTint', label: '聊天区底色', fallback: String(baseTheme.chat_tint_color || '#f7f5f0') },
    { key: 'mainText', label: '正文主字色', fallback: String(baseTheme.main_text_color || '#262421') },
    { key: 'italicsText', label: '动作 / 旁白斜体', fallback: String(baseTheme.italics_text_color || '#6e6a63') },
    { key: 'quoteText', label: '引号对白字色', fallback: String(baseTheme.quote_text_color || '#3f362c') },
  ];

  const toHex6 = (raw: string): string => {
    const m = raw.trim().match(/^#([0-9a-f]{6})/i);
    if (m) return `#${m[1]}`;
    const rgb = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) {
      const h = (n: string) => Math.min(255, Number(n)).toString(16).padStart(2, '0');
      return `#${h(rgb[1])}${h(rgb[2])}${h(rgb[3])}`;
    }
    return '#888888';
  };

  return (
    <div class="stm-studio-stack">
      <Section
        title={`主题调色盘 · ${tName}`}
        hint="无损覆盖当前美化的五大核心色值（不破坏原主题文件），可随时一键还原或导出为新主题。"
        actions={
          <>
            <button type="button" class="stm-ghost-pill" onClick={() => updateThemePalette(tName, null)}>
              <i class="fa-solid fa-rotate-left" aria-hidden="true" /> 还原原色
            </button>
            <button type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
              <i class="fa-solid fa-download" aria-hidden="true" /> 导出改装主题
            </button>
          </>
        }
      >
        <div class="stm-harmony-bar">
          <label class="stm-color-seed">
            <input type="color" value={seedHex} onInput={(e) => setSeedHex((e.currentTarget as HTMLInputElement).value)} />
            <span>主色种子</span>
          </label>
          <button
            type="button"
            class="stm-ghost-pill"
            onClick={() => updateThemePalette(tName, generateHarmonyPalette(seedHex, 'light'))}
          >
            <i class="fa-solid fa-sun" aria-hidden="true" /> 生成浅色和谐盘
          </button>
          <button
            type="button"
            class="stm-ghost-pill"
            onClick={() => updateThemePalette(tName, generateHarmonyPalette(seedHex, 'dark'))}
          >
            <i class="fa-solid fa-moon" aria-hidden="true" /> 生成深色和谐盘
          </button>
        </div>

        <div class="stm-palette-edit-grid">
          {fields.map((f) => {
            const curVal = pal[f.key] || f.fallback;
            return (
              <label key={f.key} class="stm-palette-picker-card">
                <input
                  type="color"
                  value={toHex6(curVal)}
                  onPointerDown={startSliderPeek}
                  onInput={(e) => updateThemePalette(tName, { [f.key]: (e.currentTarget as HTMLInputElement).value })}
                />
                <div class="stm-palette-picker-meta">
                  <b>{f.label}</b>
                  <code>{curVal}</code>
                </div>
              </label>
            );
          })}
        </div>

        <label class="stn-check-row" style={{ marginTop: '8px' }}>
          <input
            type="checkbox"
            class="stn-cb"
            checked={Boolean(pal.lockSidebarNeutral)}
            onChange={(e) => updateThemePalette(tName, { lockSidebarNeutral: (e.currentTarget as HTMLInputElement).checked })}
          />
          <span class="stn-check-text">
            <span>仅改酒馆美化，锁定星港侧栏为清爽素白配色</span>
            <small>开启后即使把酒馆改成高饱和彩色主题，星港面板也保持干净好读的素色底。</small>
          </span>
        </label>
      </Section>
    </div>
  );
}

export function CoversAndTextsPanel() {
  void studioTick.value;
  void loadThemes();
  const tName = !lookOn.value ? currentStTheme() : '';
  const baseTheme = stThemes.value.find((x) => x.name === tName);

  if (!tName || !baseTheme) {
    return <Empty>请先切到一套酒馆第三方美化（如月色书房），即可自动扫描其中的背景插图与装饰文案。</Empty>;
  }

  const css = String(baseTheme.custom_css ?? '');
  const slots = scanCssImages(css);
  const texts = scanCssDecorTexts(css);
  const mod = themeModsMap.value[tName] ?? {};
  const replacedCovers = mod.covers ?? {};
  const replacedTexts = mod.texts ?? {};

  return (
    <div class="stm-studio-stack">
      <Section
        title={`主题插图替换（共扫出 ${slots.length} 处图片）`}
        hint="自动提取当前美化 CSS 中的背景图、贴纸与装饰框；上传新图时默认自动压成高清 WebP（动图 GIF 原样保留），省内存不卡顿。"
        actions={
          <>
            {Object.keys(replacedCovers).length > 0 && (
              <button type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName)}>
                全部还原
              </button>
            )}
            <button type="button" class="stm-ghost-pill primary" onClick={() => void exportModifiedStTheme(tName)}>
              <i class="fa-solid fa-download" aria-hidden="true" /> 导出改装主题 (.json)
            </button>
          </>
        }
      >
        <label class="stn-check-row">
          <input
            type="checkbox"
            class="stn-cb"
            checked={compressCoversDefault.value}
            onChange={(e) => setCompressCoversDefault((e.currentTarget as HTMLInputElement).checked)}
          />
          <span class="stn-check-text">
            <span>上传插图时默认开启 WebP 高清压缩</span>
            <small>大幅降低浏览器存档体积（GIF 动图自动跳过压缩）</small>
          </span>
        </label>

        {!slots.length ? (
          <small class="stn-muted">当前美化 CSS 中没有引用外部装饰图片。</small>
        ) : (
          <div class="stm-cover-slot-grid">
            {slots.map((sl) => {
              const rep = replacedCovers[sl.url];
              return (
                <div key={sl.url} class={`stm-cover-slot-card ${rep ? 'is-replaced' : ''}`}>
                  <img class="stm-cover-slot-thumb" src={sl.url} alt="" loading="lazy" />
                  <div class="stm-cover-slot-main">
                    <b>{sl.label}</b>
                    <small class="stn-muted">{rep ? `已替换 (${rep.origKB}KB → ${rep.newKB}KB)` : sl.selector}</small>
                  </div>
                  <div class="stm-greet-acts">
                    <label class="stm-ghost-pill primary" style={{ cursor: 'pointer' }}>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const f = (e.currentTarget as HTMLInputElement).files?.[0];
                          if (f) void replaceThemeCoverSlot(tName, sl.url, f);
                          (e.currentTarget as HTMLInputElement).value = '';
                        }}
                      />
                      换图
                    </label>
                    {rep && (
                      <button type="button" class="stm-ghost-pill" onClick={() => void resetThemeCoverSlot(tName, sl.url)}>
                        还原
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      <Section
        title={`装饰文案改写（共扫出 ${texts.length} 处）`}
        hint="直接改写当前美化里的英文标语、署名角标或顶部装饰字，编辑框随字数自动撑高。"
      >
        {!texts.length ? (
          <small class="stn-muted">当前美化 CSS 中没有检测到可改写的装饰文字。</small>
        ) : (
          <div class="stm-studio-stack">
            {texts.map((tx) => {
              const cur = tx.selector in replacedTexts ? replacedTexts[tx.selector] : tx.origText;
              const changed = tx.selector in replacedTexts;
              return (
                <div key={tx.selector} class="stm-decor-text-card">
                  <div class="stm-greet-title-row" style={{ justifyContent: 'space-between' }}>
                    <span>
                      <b>{tx.label}</b> <small class="stn-muted">{tx.selector}</small>
                    </span>
                    {changed && (
                      <button type="button" class="stm-ghost-pill" onClick={() => updateThemeDecorText(tName, tx.selector, null)}>
                        还原原文
                      </button>
                    )}
                  </div>
                  <textarea
                    class="text_pole stm-auto-textarea"
                    rows={Math.min(8, Math.max(1, cur.split('\n').length))}
                    value={cur}
                    onInput={(e) => updateThemeDecorText(tName, tx.selector, (e.currentTarget as HTMLTextAreaElement).value)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}
