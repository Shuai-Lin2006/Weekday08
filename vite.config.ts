import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const edition = loadEnv(mode, process.cwd(), 'VITE_').VITE_EDITION ?? 'free';
  if (edition !== 'free' && edition !== 'full') {
    throw new Error('VITE_EDITION must be free or full');
  }

  const root = fileURLToPath(new URL('./', import.meta.url)).replaceAll('\\', '/');

  return {
    resolve: {
      alias: {
        '@stories': fileURLToPath(new URL(`./src/content/stories/${edition}.ts`, import.meta.url)),
        '@edition': fileURLToPath(
          new URL(
            edition === 'free'
              ? './data/editions/free/index.ts'
              : './data/editions/full/product.ts',
            import.meta.url,
          ),
        ),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            const book = /\/data\/editions\/full\/imported\/([a-z0-9]+)\.json$/.exec(id)?.[1];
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
              relative.startsWith('reports/vocab-quality-r5-1/')
            ) {
              this.error(`Unreleased input in product bundle: ${moduleId}`);
            }
            if (
              edition === 'free' &&
              (relative.startsWith('data/editions/full/') ||
                relative === 'src/content/stories/full.ts')
            ) {
              this.error(`Full edition module in free bundle: ${moduleId}`);
            }
          }
        },
      },
      react(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          id: '/',
          name: '星期八号',
          short_name: '星期八号',
          description: '离线英语词汇学习',
          lang: 'zh-CN',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#121418',
          theme_color: '#121418',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{html,js,css,jpg}'],
          cleanupOutdatedCaches: true,
          skipWaiting: false,
          clientsClaim: false,
          navigateFallback: '/index.html',
        },
      }),
    ],
  };
});
