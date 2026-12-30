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

      const uploadedAssetsDir = path.join(assetsDir, 'aistudio');
      if (fs.existsSync(uploadedAssetsDir)) {
        fs.rmSync(uploadedAssetsDir, { recursive: true, force: true });
      }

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

function oklabComponentsToSrgb(L: number, a: number, b: number, aRaw?: string): string {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const toSrgb = (v: number): number => {
    const clamped = Math.max(0, Math.min(1, v));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };

  const r = Math.round(toSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) * 255);
  const g = Math.round(toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) * 255);
  const bl = Math.round(toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) * 255);

  if (aRaw !== undefined) {
    const alpha = aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw);
    if (alpha < 1) {
      return `rgba(${r}, ${g}, ${bl}, ${Number(alpha.toFixed(4))})`;
    }
  }

  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(bl)}`;
}

function oklchToSrgb(lRaw: string, cRaw: string, hRaw: string, aRaw?: string): string {
  const L = lRaw.endsWith('%') ? parseFloat(lRaw) / 100 : parseFloat(lRaw);
  const C = cRaw.endsWith('%') ? (parseFloat(cRaw) / 100) * 0.4 : parseFloat(cRaw);
  let H = parseFloat(hRaw);
  if (hRaw.endsWith('rad')) H = (H * 180) / Math.PI;
  else if (hRaw.endsWith('turn')) H = H * 360;
  else if (hRaw.endsWith('grad')) H = H * 0.9;

  const hRad = (H * Math.PI) / 180;
  return oklabComponentsToSrgb(L, C * Math.cos(hRad), C * Math.sin(hRad), aRaw);
}

function oklabToSrgb(lRaw: string, aRawLab: string, bRawLab: string, aRaw?: string): string {
  const L = lRaw.endsWith('%') ? parseFloat(lRaw) / 100 : parseFloat(lRaw);
  const a = aRawLab.endsWith('%') ? (parseFloat(aRawLab) / 100) * 0.4 : parseFloat(aRawLab);
  const b = bRawLab.endsWith('%') ? (parseFloat(bRawLab) / 100) * 0.4 : parseFloat(bRawLab);
  return oklabComponentsToSrgb(L, a, b, aRaw);
}

function makeCssChrome109Compatible(css: string): string {
  // 1) Converte todas as cores oklch(...) e oklab(...) (inclusive em variáveis CSS --color-*) para #hex ou rgba()
  let out = css.replace(
    /oklch\(\s*([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:deg|rad|grad|turn)?)(?:\s*\/\s*([+-]?(?:\d+\.?\d*|\.\d+)%?))?\s*\)/gi,
    (_m, l, c, h, a) => oklchToSrgb(l, c, h, a)
  );
  out = out.replace(
    /oklab\(\s*([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)%?)(?:\s*\/\s*([+-]?(?:\d+\.?\d*|\.\d+)%?))?\s*\)/gi,
    (_m, l, aLab, bLab, a) => oklabToSrgb(l, aLab, bLab, a)
  );

  // 2) Remove interpolação "in oklab" / "in oklch" dos gradientes para funcionar no Chrome < 111
  out = out.replace(/(--tw-gradient-position:[^;{}]*?)\s+in\s+(?:oklab|oklch|lab|lch)\b/gi, '$1');

  // 3) Simplifica filter / backdrop-filter nos utilitários blur-* para compatibilidade com Chrome 109
  out = out.replace(
    /filter:\s*var\(--tw-blur,\s*\)\s*var\(--tw-brightness,\s*\)\s*var\(--tw-contrast,\s*\)\s*var\(--tw-grayscale,\s*\)\s*var\(--tw-hue-rotate,\s*\)\s*var\(--tw-invert,\s*\)\s*var\(--tw-saturate,\s*\)\s*var\(--tw-sepia,\s*\)\s*var\(--tw-drop-shadow,\s*\)/g,
    'filter:var(--tw-blur)'
  );
  out = out.replace(
    /(-webkit-backdrop-filter|backdrop-filter):\s*var\(--tw-backdrop-blur,\s*\)\s*var\(--tw-backdrop-brightness,\s*\)\s*var\(--tw-backdrop-contrast,\s*\)\s*var\(--tw-backdrop-grayscale,\s*\)\s*var\(--tw-backdrop-hue-rotate,\s*\)\s*var\(--tw-backdrop-invert,\s*\)\s*var\(--tw-backdrop-opacity,\s*\)\s*var\(--tw-backdrop-saturate,\s*\)\s*var\(--tw-backdrop-sepia,\s*\)/g,
    '$1:var(--tw-backdrop-blur)'
  );

  return out;
}

function chrome109CssCompatPlugin(): Plugin {
  return {
    name: 'chrome-109-css-compat',
    enforce: 'post',
    transform(code, id) {
      const cleanId = id.split('?')[0];
      if (!cleanId.endsWith('.css')) return null;
      const converted = makeCssChrome109Compatible(code);
      if (converted === code) return null;
      return { code: converted, map: null };
    },
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'asset' && chunk.fileName.endsWith('.css') && typeof chunk.source === 'string') {
          chunk.source = makeCssChrome109Compatible(chunk.source);
        }
      }
    }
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
      plugins: [
        react(), 
        tailwindcss(),
        chrome109CssCompatPlugin(),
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
