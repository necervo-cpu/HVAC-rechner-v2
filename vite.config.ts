import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

function preserveOutDirGit(): Plugin {
  let outDir = '_upload';
  let backupDir: string | null = null;

  const restoreGit = () => {
    if (!backupDir) return;
    const backupGit = path.join(backupDir, '.git');
    const targetGit = path.resolve(outDir, '.git');
    if (fs.existsSync(backupGit)) {
      fs.mkdirSync(path.resolve(outDir), { recursive: true });
      if (!fs.existsSync(targetGit)) {
        fs.renameSync(backupGit, targetGit);
      }
    }
    fs.rmSync(backupDir, { recursive: true, force: true });
    backupDir = null;
  };

  return {
    name: 'preserve-outdir-git',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    buildStart() {
      const gitDir = path.resolve(outDir, '.git');
      if (fs.existsSync(gitDir)) {
        backupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vite-outdir-git-'));
        fs.renameSync(gitDir, path.join(backupDir, '.git'));
      }
    },
    buildEnd(error) {
      if (error) restoreGit();
    },
    closeBundle() {
      restoreGit();
    },
  };
}

const pkg = JSON.parse(
  fs.readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
);

/** Schreibt bei jedem Build eine version.json (wird nie vorgecacht, nur per Netzwerk gelesen). */
function versionJson(): Plugin {
  return {
    name: 'version-json',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: pkg.version, build: new Date().toISOString() }),
      });
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    outDir: '_upload',
    emptyOutDir: true,
  },
  plugins: [
    preserveOutDirGit(),
    react(),
    tailwindcss(),
    versionJson(),
    VitePWA({
      registerType: 'prompt',
      // Registrierung erfolgt in src/lib/appUpdate.ts mit updateViaCache: 'none'
      injectRegister: false,
      includeAssets: ['.nojekyll'],
      manifest: {
        name: 'HVAC-R Baustellen-Rechner',
        short_name: 'HVAC-R Rechner',
        description:
          'Offline-PWA für technische Berechnungen im HVAC-R- und MSR-Service auf der Baustelle.',
        theme_color: '#0B0C0E',
        background_color: '#0B0C0E',
        display: 'standalone',
        start_url: './',
        scope: './',
        lang: 'de',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'pwa-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        importScripts: ['./sw-skip-waiting.js'],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['schemen/**'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/schemen\/.*\.(?:webp|png)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'schemen-images-cache',
              expiration: {
                maxEntries: 40,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
});
