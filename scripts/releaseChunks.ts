import { init, parse } from 'es-module-lexer';
import MagicString from 'magic-string';
import type { Plugin } from 'vite';

// Lazy views import shared code from the main chunk. Embedding their hashed URLs
// in that same chunk invalidates every sibling on each edit. Keep that edge in
// a per-install ES module, initialized before the entry's first static import.
export function releaseChunks(): Plugin {
  let manifest: string;
  let registry: string;
  const lazy = new Map<string, string>();
  return {
    name: 'starport-release-chunks',
    apply: 'build',
    config(config) {
      manifest = config.define!.__STN_BUILD_MANIFEST__;
      return { define: { __STN_BUILD_MANIFEST__: '__stnRelease.manifest' } };
    },
    outputOptions(options) {
      // Only split the initial static graph. Keep frequently edited illustration
      // code out of the shared primitives used by unrelated lazy views.
      const ids = [...this.getModuleIds()];
      const walk = (roots: string[], edge: 'importedIds' | 'importers') => {
        const seen = new Set(roots);
        for (const id of seen) {
          for (const next of this.getModuleInfo(id)![edge]) {
            if (!this.getModuleInfo(next)!.isExternal) seen.add(next);
          }
        }
        return seen;
      };
      const startup = walk(ids.filter(id => this.getModuleInfo(id)!.isEntry), 'importedIds');
      const roots = [...startup].filter(id =>
        this.getModuleInfo(id)!.importers.some(parent => !startup.has(parent)));
      const shared = walk(roots, 'importedIds');
      const engine = [...startup].filter(id => id.endsWith('/src/tools/illust/engine.ts'));
      const consumers = walk([...startup].filter(id => id.endsWith('/src/core/illust.ts')), 'importers');
      const dependencies = walk(engine, 'importedIds');
      const common = walk(roots.filter(id => !consumers.has(id)), 'importedIds');
      options.onlyExplicitManualChunks = true;
      options.manualChunks = id => {
        if (!startup.has(id)) return;
        if (id.includes('/node_modules/')) return 'vendor';
        if (!shared.has(id)) return;
        if (common.has(id)) return 'shared';
        return dependencies.has(id) ? 'illustration' : 'tools';
      };
    },
    renderStart() {
      lazy.clear();
      registry = this.getFileName(this.emitFile({
        type: 'asset', name: 'registry.js', source: 'export const release = {};\n',
      }));
    },
    async renderChunk(code, chunk, _options, { chunks }) {
      const out = new MagicString(code);
      if (chunk.dynamicImports.length) {
        await init;
        for (const { d, n, s, e } of parse(code)[0]) {
          if (d < 0 || !n?.startsWith('./')) continue;
          const target = chunks[n.slice(2)];
          if (!target) continue;
          // Different folders can each have an index.ts. Use Rollup's chunk
          // order for collisions only, never the async render hook order.
          const peers = Object.values(chunks).filter(c => c.name === target.name && c.isDynamicEntry);
          const key = peers.length > 1 ? target.name + ':' + peers.indexOf(target) : target.name;
          lazy.set(target.fileName, key);
          out.overwrite(s, e, `__stnRelease.files[${JSON.stringify(key)}]`);
        }
      }
      if (!out.hasChanged() && !code.includes('__stnRelease.manifest')) return;
      out.prepend(`import {release as __stnRelease} from "./${registry}";\n`);
      return { code: out.toString(), map: out.generateMap({ hires: true }) };
    },
    generateBundle(_options, bundle) {
      const files: Record<string, string> = {};
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue;
        const key = lazy.get(item.preliminaryFileName);
        if (key) files[key] = './' + item.fileName;
      }
      if (Object.keys(files).length !== lazy.size) this.error('Incomplete lazy chunk table');
      const setup = this.getFileName(this.emitFile({
        type: 'asset', name: 'release.js',
        source: `import {release} from "./${registry}";\nrelease.manifest=${manifest};\nrelease.files=${JSON.stringify(files)};\n`,
      }));
      const entry = Object.values(bundle).find(item => item.type === 'chunk' && item.isEntry);
      if (!entry) this.error('Missing StarPort entry');
      this.emitFile({
        type: 'asset', fileName: 'index.js',
        source: `import "./${setup}";\nimport "./${entry.fileName}";\n`,
      });
    },
  };
}
