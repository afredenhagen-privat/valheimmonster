import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // GitHub Pages liefert unter /valheimmonster/ aus, lokal unter /
  base: process.env.DEPLOY_TARGET === 'gh-pages' ? '/valheimmonster/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Valheimmonster',
        short_name: 'Valheimmonster',
        description: 'Errate Valheim-Kreaturen, Gegenstaende und Bauteile an ihren Eigenschaften.',
        theme_color: '#14231f',
        background_color: '#0d1a18',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Alle drei Datendateien kommen mit ins Precache: das Spiel ist damit
        // vollstaendig offline spielbar, auch nach einem Moduswechsel.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'data/*.json'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
})
