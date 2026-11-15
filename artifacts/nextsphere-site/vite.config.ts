import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';
import { findPortraitDemo } from './demoMedia';
import { staticRouteMeta } from './staticRouteMeta';

const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 3000;

const basePath = process.env.BASE_PATH ?? '/';
const mediaDir = path.resolve(import.meta.dirname, 'public/media');
const portraitDemo = findPortraitDemo(mediaDir);
const portraitDemoEn = findPortraitDemo(mediaDir, 'en');

export default defineConfig({
  base: basePath,
  define: {
    __NEXTSPHERE_DEMO_PORTRAIT__: JSON.stringify(portraitDemo),
    __NEXTSPHERE_DEMO_PORTRAIT_EN__: JSON.stringify(portraitDemoEn),
  },
  plugins: [
    staticRouteMeta(),
    {
      name: 'nextsphere-essential-bootstrap-consent',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          // Vite rebuilds the entry tag and drops its custom consent attribute.
          // Exempt only our compiled app entry, never optional tracking scripts.
          return html.replace(
            /<script\b(?=[^>]*\btype=["']module["'])(?=[^>]*\bsrc=["'][^"']*\/assets\/index-[^"']+\.js["'])[^>]*>/g,
            (tag) => tag.includes('data-cookieconsent=') ? tag : tag.replace('<script', '<script data-cookieconsent="ignore"'),
          );
        },
      },
    },
    {
      name: 'nextsphere-demo-formats',
      configureServer(server) {
        // Isolated video work can merge after the website is already running.
        // Refresh metadata only when a complete export/poster actually changes it.
        let snapshot = JSON.stringify([portraitDemo, portraitDemoEn]);
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onMedia = (file: string) => {
          if (path.dirname(file) !== mediaDir || !/^nextsphere.*\.(mp4|jpg|png|webp)$/i.test(path.basename(file))) return;
          clearTimeout(timer);
          timer = setTimeout(() => {
            const next = JSON.stringify([findPortraitDemo(mediaDir), findPortraitDemo(mediaDir, 'en')]);
            if (next === snapshot) return;
            snapshot = next;
            void server.restart();
          }, 750);
        };
        server.watcher.add(mediaDir);
        for (const event of ['add', 'change', 'unlink'] as const) server.watcher.on(event, onMedia);
        server.httpServer?.once('close', () => {
          clearTimeout(timer);
          for (const event of ['add', 'change', 'unlink'] as const) server.watcher.off(event, onMedia);
        });
      },
    },
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      output: {
        // Do not pull a lazy page's transitive dependencies into eager vendors.
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (!id.includes('/node_modules/')) return;
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
          if (/\/node_modules\/(?:framer-motion|motion-dom|motion-utils)\//.test(id)) return 'motion-vendor';
          // Charts belong to the on-demand analytics route, not the public home.
          if (/\/node_modules\/(?:recharts|recharts-scale|d3-[^/]+|victory-vendor|react-smooth|decimal\.js-light|lodash)\//.test(id)) {
            return 'analytics-charts';
          }
        },
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
