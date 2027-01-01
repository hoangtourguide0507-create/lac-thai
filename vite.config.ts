import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

const fixturesDir = fileURLToPath(new URL('./src/test-fixtures/content/', import.meta.url));

/**
 * Which addresses the built site may load from or send data to. GitHub Pages cannot send
 * headers, so the policy sits in the HTML. Adding Google Tag Manager, Google Ads or
 * Facebook Pixel means adding their addresses here, or the browser blocks them.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // api.github.com: /admin. The other two: booking form (Apps Script redirects its answer).
  "connect-src 'self' https://api.github.com https://script.google.com https://script.googleusercontent.com",
  'frame-src https://www.google.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const securityMeta: Plugin = {
  name: 'lacthai-security-meta',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
      injectTo: 'head-prepend',
    },
    { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
  ],
};

export default defineConfig({
  plugins: [
    securityMeta,
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'logo-lac-thai.webp', 'logo-mark.webp'],
      manifest: {
        name: 'Nhà hàng Lạc Thái | Vị Thái chuẩn cho người sành',
        short_name: 'Lạc Thái',
        description:
          'Nhà hàng chuyên phục vụ các món ăn Thái Lan. Không gian sang trọng và đẳng cấp. Hotline: 0906 67 82 83',
        theme_color: '#0F1714',
        background_color: '#0A100E',
        display: 'standalone',
        start_url: '.',
        lang: 'vi',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,json,woff2}'],
        // Photos and menu pages in /media are cached when first viewed, not all at install.
        globIgnores: ['media/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/media/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'lacthai-media-cache',
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    // Page and service tests run on a frozen copy of the site content, so that
    // editing the live content from /admin never breaks the deploy's test step.
    // The live files in src/content are checked by src/content/__tests__.
    alias: [
      {
        find: /^\.\.\/content\/(.+)\.json$/,
        replacement: `${fixturesDir}$1.json`,
      },
    ],
    // Tests must never post to the real booking webhook (it emails the
    // restaurant), so the configured URL from .env is blanked here.
    env: { VITE_RESERVATION_WEBHOOK_URL: '' },
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/__tests__/**',
        'src/test-setup.ts',
        'src/main.tsx',
        'src/test-fixtures/**',
        'src/domain/models/**',
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
      },
    },
  },
});
