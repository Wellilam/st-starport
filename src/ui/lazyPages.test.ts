import { build } from 'esbuild';
import { expect, it } from 'vitest';

it('导航和当前面板的静态依赖不包含工具箱和各业务页面', async () => {
  const { metafile } = await build({
    entryPoints: ['src/shell/Sheet.tsx', 'src/shell/DrawerSearch.tsx', 'src/ui/PanelBody.tsx',
      'src/ui/FlowView.tsx', 'src/ui/VarsView.tsx', 'src/ui/pages/CardLocalViews.tsx'],
    format: 'esm', bundle: true, write: false, metafile: true, outdir: 'unused', packages: 'external',
    external: ['/scripts/*', '*.css', '*?raw', '*?url', '*?worker&inline'],
    plugins: [{
      name: 'static-only',
      setup(builder) {
        builder.onResolve({ filter: /.*/ }, args => args.kind === 'dynamic-import' ? { external: true } : undefined);
      },
    }],
  });
  const inputs = Object.keys(metafile.inputs);
  expect(inputs.filter(path => /\/(SheetBody|GlobalToolbox|CardPage|IllustGlobalPage|IllustChatView|VoiceStudioPage|VibeSection|ApiModelsPage|MvuApiConfigCard)\.tsx$/.test(path))).toEqual([]);
  const shared = metafile.inputs['src/ui/pages/lazyPages.ts'].imports;
  for (const path of ['./ApiModelsPage', '../MvuApiConfigCard']) {
    expect(shared).toContainEqual(expect.objectContaining({ path, kind: 'dynamic-import' }));
  }
  const panel = metafile.inputs['src/ui/PanelBody.tsx'].imports;
  for (const path of ['./FlowView', './VarsView']) {
    expect(panel).toContainEqual(expect.objectContaining({ path, kind: 'dynamic-import' }));
  }
});

it('桌面只预取搜索，独立星忆、星轨、星撰不触发工具箱', async () => {
  const mod = 'node:fs';
  const fs = await import(/* @vite-ignore */ mod);
  const sheet = fs.readFileSync(new URL('../shell/Sheet.tsx', import.meta.url), 'utf8');
  const shell = fs.readFileSync(new URL('../shell/Shell.tsx', import.meta.url), 'utf8');
  expect(sheet).toContain('const needsBody = open && !isMemorySolo && !isOrbitSolo && !isWriterSolo');
  expect(sheet).toContain('useLazyState(needsBody, loadSheetBody)');
  expect(shell).toContain('useLazyState(searching || warm, loadDrawerSearch)');
});
