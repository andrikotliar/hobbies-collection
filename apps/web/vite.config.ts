import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import ReactVite from '@vitejs/plugin-react';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  server: {
    port: 18080,
    host: true,
    open: true,
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
  },
  resolve: {
    tsconfigPaths: true,
    // Keep workspace changes visible to Vite even when pnpm injects packages into node_modules.
    alias: {
      '@hobbies-collection/contracts': resolve(
        import.meta.dirname,
        '../../packages/api-contracts/src/index.ts',
      ),
      '@hobbies-collection/shared': resolve(
        import.meta.dirname,
        '../../packages/shared/src/index.ts',
      ),
    },
  },
  plugins: [
    tanstackRouter({
      autoCodeSplitting: true,
      routeFileIgnorePrefix: '-',
    }),
    ReactVite(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: [
          'assets/**/*',
          'fonts/*',
          'images/**/*',
          'favicon.png',
          'index.html',
          'icons/**/*',
          'placeholders/**/*',
        ],
      },
      manifest: {
        name: 'Hobbies Collection',
        short_name: 'Hobbies',
        background_color: '#fff',
        theme_color: '#fff',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon-180x180_v3.png',
            sizes: '180x180',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-192x192_v3.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/icons/icon-512x512_v3.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
