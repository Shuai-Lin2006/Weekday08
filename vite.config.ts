import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const edition = loadEnv(mode, process.cwd(), 'VITE_').VITE_EDITION ?? 'free';
  if (edition !== 'free' && edition !== 'full') {
    throw new Error('VITE_EDITION must be free or full');
  }

  return {
    resolve: {
      alias: {
        '@edition': fileURLToPath(new URL(`./data/editions/${edition}/index.ts`, import.meta.url)),
      },
    },
    plugins: [
      {
        name: 'enforce-edition-isolation',
        generateBundle() {
          if (edition === 'free') {
            for (const moduleId of this.getModuleIds()) {
              if (moduleId.replaceAll('\\', '/').includes('/data/editions/full/')) {
                this.error(`Full lexicon module in free edition: ${moduleId}`);
              }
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
