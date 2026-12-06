import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const edition = env.VITE_EDITION ?? 'public';
  if (edition !== 'free' && edition !== 'public' && edition !== 'full') {
    throw new Error('VITE_EDITION must be free, public, or full');
  }

  const rawBase = env.VITE_BASE?.trim() || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const root = fileURLToPath(new URL('./', import.meta.url)).replaceAll('\\', '/');

  const editionEntry =
    edition === 'free'
      ? './data/editions/free/index.ts'
      : edition === 'public'
        ? './data/editions/public/index.ts'
        : './data/editions/full/minimal.ts';

  return {
    base,
    resolve: {
      alias: {
        '@stories': fileURLToPath(
          new URL(
            `./src/content/stories/${edition === 'full' ? 'full' : 'free'}.ts`,
            import.meta.url,
          ),
        ),
        '@edition': fileURLToPath(new URL(editionEntry, import.meta.url)),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (/\/data\/editions\/public\/open-lexicon\.json$/.test(id)) {
              return 'open-lexicon';
            }
            const book = /\/data\/editions\/full\/(?:imported|r9)\/([a-z0-9]+)\.json$/.exec(
              id,
            )?.[1];
            return book ? `exam-${book}` : undefined;
          },
        },
      },
    },
    plugins: [
      {
        name: 'enforce-edition-isolation',
        generateBundle() {
          for (const moduleId of this.getModuleIds()) {
            const path = moduleId.replaceAll('\\', '/').split('?')[0];
            if (!path?.startsWith(root)) continue;
            const relative = path.slice(root.length);
            if (
              relative.startsWith('staging/') ||
              relative.startsWith('data/delivery/') ||
              relative.startsWith('reports/vocab-import-r5/') ||
              relative.startsWith('reports/vocab-quality-r5-1/') ||
              relative.startsWith('reports/vocab-release-r1/')
            ) {
              this.error(`Unreleased input in product bundle: ${moduleId}`);
            }
            if (
              edition !== 'full' &&
              (relative.startsWith('data/editions/full/') ||
                relative === 'src/content/stories/full.ts')
            ) {
              this.error(`Restricted full edition module in ${edition} bundle: ${moduleId}`);
            }
          }
        },
      },
      react(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          id: base,
          name: '星期八 · WEEKDAY 08',
          short_name: '星期八',
          description: '为不爱背单词的人设计的极简英语应试背词工具',
          lang: 'zh-CN',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#131923',
          theme_color: '#131923',
          icons: [
            {
              src: `${base}icons/icon-192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}icons/icon-512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{html,js,css,jpg,webp}'],
          cleanupOutdatedCaches: true,
          skipWaiting: false,
          clientsClaim: false,
          navigateFallback: `${base}index.html`,
        },
      }),
    ],
  };
});
