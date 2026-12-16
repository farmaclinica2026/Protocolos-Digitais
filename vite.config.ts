import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import legacy from '@vitejs/plugin-legacy';

function pwaOfflinePrecachePlugin(): Plugin {
  return {
    name: 'pwa-offline-precache',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(distDir)) return;

      const buildAssets: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
          if (
            entry.isFile() &&
            (entry.name.endsWith('.js') || entry.name.endsWith('.css')) &&
            !entry.name.includes('-legacy-')
          ) {
            buildAssets.push(`/assets/${entry.name}`);
          }
        }
      }
      buildAssets.sort();

      const indexHtmlPath = path.join(distDir, 'index.html');
      const indexContent = fs.existsSync(indexHtmlPath)
        ? fs.readFileSync(indexHtmlPath, 'utf-8')
        : '';

      const buildHash = crypto
        .createHash('sha256')
        .update(indexContent + buildAssets.join(','))
        .digest('hex')
        .slice(0, 8);

      for (const swFile of ['sw.js', 'service-worker.js']) {
        const swPath = path.join(distDir, swFile);
        if (fs.existsSync(swPath)) {
          let swCode = fs.readFileSync(swPath, 'utf-8');
          swCode = swCode
            .replace('const BUILD_ASSETS = [];', `const BUILD_ASSETS = ${JSON.stringify(buildAssets)};`)
            .replace('const BUILD_HASH = "dev";', `const BUILD_HASH = "${buildHash}";`);
          fs.writeFileSync(swPath, swCode, 'utf-8');
        }
      }
    }
  };
}

function legacyCssCompatPlugin(): Plugin {
  return {
    name: 'legacy-css-compat',
    enforce: 'post',
    async transform(code, id) {
      const cleanId = id.split('?')[0];
      if (!cleanId.endsWith('.css') || (!code.includes('oklch(') && !code.includes('in oklab'))) {
        return null;
      }
      try {
        const { transform } = await import('lightningcss');
        const normalized = code.replace(/(--tw-gradient-position:[^;{}]*?)\s+in\s+oklab\b/g, '$1');
        const result = transform({
          filename: cleanId,
          code: Buffer.from(normalized),
          minify: false,
          targets: {
            chrome: 100 << 16,
            edge: 100 << 16,
            firefox: 100 << 16,
            safari: 14 << 16,
          },
        });
        return { code: result.code.toString(), map: null };
      } catch {
        return null;
      }
    },
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'asset' && chunk.fileName.endsWith('.css') && typeof chunk.source === 'string') {
          chunk.source = chunk.source.replace(/(--tw-gradient-position:[^;{}]*?)\s+in\s+oklab\b/g, '$1');
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      publicDir: 'public',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      css: {
        lightningcss: {
          targets: {
            chrome: 100 << 16,
            edge: 100 << 16,
            firefox: 100 << 16,
            safari: 14 << 16,
          },
        },
      },
      build: {
        cssMinify: 'lightningcss',
        cssTarget: ['chrome95', 'edge95', 'firefox95', 'safari14'],
      },
      plugins: [
        react(), 
        tailwindcss(),
        legacyCssCompatPlugin(),
        legacy({
          targets: ['defaults', 'not IE 11'],
        }),
        pwaOfflinePrecachePlugin()
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
