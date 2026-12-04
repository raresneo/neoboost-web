/**
 * Plugin Vite: după `vite build`, generează paginile statice, sitemap-ul și imaginile
 * sociale (vezi seo/build.ts). Nu rulează în `vite dev`.
 *
 * Cât de strict este:
 *   - pe Preview (VERCEL_ENV=preview) sau cu SEO_STRICT=1, orice eroare oprește build-ul,
 *     ca problema să se vadă în PR, nu în producție;
 *   - în producție, o eroare se scrie în log și site-ul rămâne SPA simplu, funcțional.
 *     SEO_STRICT=0 forțează modul ăsta peste tot.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

export function neoboostSeo(): Plugin {
    let config: ResolvedConfig | undefined;
    let bundleWritten = false;

    return {
        name: 'neoboost-seo',
        apply: 'build',

        configResolved(resolved) {
            config = resolved;
        },

        writeBundle() {
            bundleWritten = true;
        },

        async closeBundle() {
            if (!config || !bundleWritten || config.build.ssr) return;

            const flag = process.env.SEO_STRICT;
            const strict = flag === '1' || (flag !== '0' && process.env.VERCEL_ENV === 'preview');
            const outDir = path.resolve(config.root, config.build.outDir);
            const publicDir = config.publicDir || path.resolve(config.root, 'public');

            try {
                // Import dinamic: datele site-ului se încarcă doar la build, nu și la `vite dev`.
                const { generate } = await import('./build');
                const report = await generate({ outDir, publicDir, strict });
                config.logger.info(
                    `\n[seo] ${report.routes} pagini statice (${report.indexable} în sitemap), ${report.images} imagini generate.`,
                );
                for (const warning of report.warnings) config.logger.warn(`[seo] ${warning}`);
            } catch (error) {
                const message = error instanceof Error ? error.stack || error.message : String(error);
                config.logger.error(`\n[seo] Generarea statică a eșuat:\n${message}`);
                if (strict) throw error;

                // vercel.json trimite rutele necunoscute la spa-shell.html, deci fișierul trebuie să existe.
                try {
                    await fs.copyFile(path.join(outDir, 'index.html'), path.join(outDir, 'spa-shell.html'));
                } catch {
                    /* fără index.html nu avem ce copia */
                }
            }
        },
    };
}
