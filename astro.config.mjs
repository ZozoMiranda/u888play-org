import { defineConfig } from 'astro/config';
import { SITES } from './src/lib/sites.mjs';

const id = process.env.SITE_ID || 'guia';
if (!SITES[id]) throw new Error(`SITE_ID inválido: ${id}. Use um de: ${Object.keys(SITES).join(", ")}.`);

export default defineConfig({
  site: SITES[id].url,
  outDir: `dist/${id}`,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    define: { 'import.meta.env.SITE_ID': JSON.stringify(id) },
    build: { sourcemap: false, assetsInlineLimit: (f) => (/\.(js|ts)$/.test(f) ? true : undefined) },
  },
});
