import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

// SIGANA client build config.
// - root: client (React 19 + TS 5 app lives here)
// - /api is proxied to the Express server in dev
// - PWA caches the app shell for offline Mode Darurat & /posko, but NEVER
//   caches /api/* responses or bulk map tiles (see runtimeCaching below).
export default defineConfig({
  root: 'client',
  publicDir: 'public',
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.PORT ?? 3000}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: '../dist/client',
    emptyOutDir: true,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Siaga Bencana (SIGANA)',
        short_name: 'SIGANA',
        description:
          'Pendamping kesiapsiagaan keluarga berbasis data resmi MAGMA Indonesia (PVMBG).',
        start_url: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#ff5f00',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}'], // fonts must work offline
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // API responses are always fresh from the network (never cached
            // for offline use — Mode Darurat relies on localStorage instead).
            urlPattern: /^\/api\//,
            handler: 'NetworkOnly',
          },
          {
            // MAGMA WMS hazard map layers: never bulk-cached offline.
            urlPattern: /^https:\/\/vsi\.esdm\.go\.id\/.*/,
            handler: 'NetworkOnly',
          },
          {
            // OpenStreetMap basemap tiles: never bulk-cached offline.
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\/.*/,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
});
