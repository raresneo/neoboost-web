import path from 'path';
import fs from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Pozele mari de pe home, în variante mai înguste pentru telefon. Sunt făcute la build din fișierele
 * existente în /public (cu sharp, care e deja în devDependencies) și ajung în /public/opt.
 * Lățimile de aici trebuie să rămână aceleași cu cele din pages/HomePage.tsx (srcSet și poza din hero).
 * Dacă sharp sau o poză lipsește, build-ul pică: mai bine fără deploy decât cu poze lipsă pe site.
 */
const RESPONSIVE_IMAGES = [
  { file: 'hero-ems.webp', widths: [760] },
  { file: 'DSC00870.webp', widths: [720, 960, 1280] },
  { file: 'DSC08856.webp', widths: [720, 960] },
];
const imageReport: string[] = [];

function responsiveImages(): Plugin {
  let done = false;
  return {
    name: 'nb-responsive-images',
    async buildStart() {
      if (done) return;
      done = true;
      const { default: sharp } = await import('sharp');
      const publicDir = path.resolve(__dirname, 'public');
      const outDir = path.join(publicDir, 'opt');
      await fs.mkdir(outDir, { recursive: true });
      for (const { file, widths } of RESPONSIVE_IMAGES) {
        const input = path.join(publicDir, file);
        const original = await fs.stat(input);
        const meta = await sharp(input).metadata();
        imageReport.push(`IMG | /${file} | original | ${meta.width}x${meta.height} | ${original.size} bytes`);
        for (const width of widths) {
          if (!meta.width || width >= meta.width) {
            throw new Error(`[nb-responsive-images] ${file} are ${meta.width}px, nu pot face o variantă de ${width}px`);
          }
          const name = `${file.replace(/\.webp$/, '')}-${width}.webp`;
          const info = await sharp(input).resize({ width }).webp({ quality: 74, effort: 5 }).toFile(path.join(outDir, name));
          imageReport.push(`IMG | /opt/${name} | varianta | ${info.width}x${info.height} | ${info.size} bytes`);
        }
      }
    },
  };
}

const reportPage = (title: string, lines: string[]) =>
  '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="robots" content="noindex">' +
  `<title>${title}</title></head><body><h1>${title}</h1>` +
  lines.map((l) => `<p>${l}</p>`).join('') +
  '</body></html>';

/**
 * Raport de build, doar pe preview (nu și în producție): /nb-build-report.html
 * Spune cât JS și CSS se încarcă la start (chunk-ul de intrare + tot ce importă el static)
 * și cât cântărește fiecare fișier, brut și gzip. Fără el, greutatea nu se poate măsura fără browser.
 */
function buildReport(): Plugin {
  return {
    name: 'nb-build-report',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      if (process.env.VERCEL_ENV === 'production') return;
      const files = Object.values(bundle).map((item) => {
        const source = item.type === 'chunk' ? item.code : item.source;
        const buf = typeof source === 'string' ? Buffer.from(source) : Buffer.from(source);
        return { name: item.fileName, raw: buf.length, gzip: gzipSync(buf).length };
      });
      const byName = new Map(files.map((f) => [f.name, f]));

      // La start: chunk-ul de intrare + importurile lui statice, recursiv, și CSS-ul cerut de ele.
      const startJs = new Set<string>();
      const startCss = new Set<string>();
      const walk = (name: string) => {
        if (startJs.has(name)) return;
        const item = bundle[name];
        if (!item || item.type !== 'chunk') return;
        startJs.add(name);
        const css = (item as any).viteMetadata?.importedCss as Set<string> | undefined;
        css?.forEach((c) => startCss.add(c));
        item.imports.forEach(walk);
      };
      Object.values(bundle).forEach((item) => {
        if (item.type === 'chunk' && item.isEntry) walk(item.fileName);
      });

      const sum = (names: Iterable<string>) => {
        let raw = 0;
        let gzip = 0;
        let count = 0;
        for (const name of names) {
          const f = byName.get(name);
          if (!f) continue;
          raw += f.raw;
          gzip += f.gzip;
          count += 1;
        }
        return `${count} fisiere, ${raw} bytes brut, ${gzip} bytes gzip`;
      };
      const code = files.filter((f) => /\.(js|css)$/.test(f.name)).sort((a, b) => b.raw - a.raw);
      const lines = [
        `JS la start: ${sum(startJs)}`,
        `CSS la start: ${sum(startCss)}`,
        `JS total: ${sum(code.filter((f) => f.name.endsWith('.js')).map((f) => f.name))}`,
        `CSS total: ${sum(code.filter((f) => f.name.endsWith('.css')).map((f) => f.name))}`,
        ...code.map((f) => `${startJs.has(f.name) || startCss.has(f.name) ? 'START' : 'lazy'} | ${f.name} | ${f.raw} brut | ${f.gzip} gzip`),
        ...imageReport,
      ];
      this.emitFile({ type: 'asset', fileName: 'nb-build-report.html', source: reportPage('NeoBoost build report', lines) });
    },
  };
}

/**
 * Inventar de culori, doar pe preview: /nb-color-report.html
 * Numără, pe fișier, culorile în nuanțe de albastru rămase în cod: hexuri (#3A86FF, 0x3a86ff), rgb()/rgba()
 * și clase Tailwind (blue, indigo, sky, cyan, slate). Doar citește fișierele, nu schimbă nimic.
 * "Albastru" = nuanță între 170 și 285 de grade, cu saturație de cel puțin 12% (prinde și navy-ul aproape negru).
 */
const SCAN_EXT = /\.(tsx?|jsx?|css|html|svg|json)$/;
const SCAN_SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.vercel', '.vscode', 'opt']);
const SCAN_SKIP_FILES = new Set(['package-lock.json', 'package.json', 'tsconfig.json', 'lighthouse-desktop.json']);

function isBlue(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 3) return false;
  const l = (max + min) / 510;
  const s = d / (l > 0.5 ? 510 - max - min : max + min);
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return s >= 0.12 && h >= 170 && h <= 285;
}

async function listSourceFiles(dir: string, out: string[]): Promise<void> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SCAN_SKIP_DIRS.has(entry.name)) await listSourceFiles(full, out);
    } else if (SCAN_EXT.test(entry.name) && !SCAN_SKIP_FILES.has(entry.name)) {
      out.push(full);
    }
  }
}

function colorReport(): Plugin {
  return {
    name: 'nb-color-report',
    apply: 'build',
    enforce: 'post',
    async generateBundle() {
      if (process.env.VERCEL_ENV === 'production') return;
      const files: string[] = [];
      await listSourceFiles(__dirname, files);
      const rows: { file: string; total: number; line: string }[] = [];
      let grand = 0;
      for (const file of files) {
        const stat = await fs.stat(file);
        if (stat.size > 400_000) continue;
        const text = await fs.readFile(file, 'utf8');
        const values = new Map<string, number>();
        const classes = new Map<string, number>();
        const bump = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) || 0) + 1);
        for (const m of text.matchAll(/(?<!&)#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g)) {
          let hex = m[1];
          if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
          const n = parseInt(hex.slice(0, 6), 16);
          if (isBlue((n >> 16) & 255, (n >> 8) & 255, n & 255)) bump(values, '#' + m[1].toUpperCase());
        }
        for (const m of text.matchAll(/0x([0-9a-fA-F]{6})(?![0-9a-fA-F])/g)) {
          const n = parseInt(m[1], 16);
          if (isBlue((n >> 16) & 255, (n >> 8) & 255, n & 255)) bump(values, '0x' + m[1].toUpperCase());
        }
        for (const m of text.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/g)) {
          if (isBlue(+m[1], +m[2], +m[3])) bump(values, `rgb(${m[1]},${m[2]},${m[3]})`);
        }
        for (const m of text.matchAll(/\b(?:bg|text|border|from|via|to|ring|shadow|fill|stroke|decoration|outline|divide|accent|caret)-(blue|indigo|sky|cyan|slate)-\d{2,3}\b/g)) {
          bump(classes, m[1]);
        }
        const total = [...values.values(), ...classes.values()].reduce((a, b) => a + b, 0);
        if (!total) continue;
        grand += total;
        const fmt = (map: Map<string, number>) =>
          [...map.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} x${v}`).join(', ');
        rows.push({
          file,
          total,
          line: `${path.relative(__dirname, file)} | ${total} | valori: ${fmt(values) || 'niciuna'} | clase: ${fmt(classes) || 'niciuna'}`,
        });
      }
      rows.sort((a, b) => b.total - a.total);
      const lines = [`Total: ${grand} aparitii in ${rows.length} fisiere (din ${files.length} citite)`, ...rows.map((r) => r.line)];
      this.emitFile({ type: 'asset', fileName: 'nb-color-report.html', source: reportPage('NeoBoost color report', lines) });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    plugins: [react(), responsiveImages(), buildReport(), colorReport()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      target: 'esnext',
      minify: 'esbuild',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // three.js stă în chunk-ul lui: îl cere doar lumea 3D, prin import dinamic, după primul paint.
              // Înainte cădea în 'vendor', lângă gsap și lenis, deci se descărca și se executa la fiecare vizită.
              if (id.includes('/three/')) return 'vendor-three';
              // confetti apare doar la level up: chunk separat, cerut atunci (vezi context/GamificationContext.tsx)
              if (id.includes('canvas-confetti')) return 'vendor-confetti';
              if (id.includes('react')) return 'vendor-react';
              if (id.includes('framer-motion')) return 'vendor-framer';
              if (id.includes('lucide-react')) return 'vendor-lucide';
              if (id.includes('@supabase')) return 'vendor-supabase';
              return 'vendor'; // all other deps
            }
          }
        }
      }
    }
  };
});
