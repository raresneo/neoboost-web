import path from 'path';
import { gzipSync } from 'node:zlib';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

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
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'nb-build-report.html',
        source:
          '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="robots" content="noindex">' +
          '<title>NeoBoost build report</title></head><body><h1>NeoBoost build report</h1>' +
          lines.map((l) => `<p>${l}</p>`).join('') +
          '</body></html>',
      });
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
    plugins: [react(), buildReport()],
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
