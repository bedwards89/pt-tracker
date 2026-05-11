import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/pt-tracker/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg', 'icons/*.png'],
      manifest: {
        name: 'PT Tracker',
        short_name: 'PT Tracker',
        description: 'Log and track your physical therapy sessions',
        theme_color: '#0ea5e9',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/pt-tracker/',
        scope: '/pt-tracker/',
        icons: [
          { src: '/pt-tracker/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pt-tracker/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pt-tracker/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js',
    include: ['tests/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/state/**', 'src/utils/**'],
      thresholds: { lines: 80 },
    },
  },
})
