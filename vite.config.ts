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
        description: 'Errate die Valheim-Kreatur anhand ihrer Eigenschaften.',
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
        // Die eine Datendatei kommt mit ins Precache: das Spiel ist damit
        // vollstaendig offline spielbar, es gibt keine Nachzuegler.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'data/kreaturen.json'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
})
