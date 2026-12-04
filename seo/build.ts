/**
 * Generarea statică de la build. Rulează în Node, pornită din seo/vite-plugin-seo.ts,
 * după ce Vite a scris dist/.
 *
 * Pentru fiecare rută din seo/routes.ts scrie dist/<ruta>/index.html, cu:
 *   - tagurile corecte în <head> (titlu, descriere, canonical, Open Graph, JSON-LD);
 *   - conținutul paginii ca HTML simplu în #root, pentru roboții care nu rulează
 *     JavaScript (rețele sociale, Bing, asistenți AI). React îl înlocuiește la pornire.
 *
 * Mai scrie sitemap.xml, cardurile sociale 1200x630, iconițele și spa-shell.html
 * (pagina goală pe care vercel.json o servește pentru rutele care nu sunt în tabel).
 *
 * Totul se construiește în memorie și se scrie abia la final: ori iese tot, ori nimic.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { BENEFIT_ARTICLES, BRAND, EMS_STEPS, FAQS, LOCATIONS, PROGRAMS, TEAM, UNIFIED_BENEFITS } from '../constants';
import { EXTENDED_PROGRAMS } from '../extendedPrograms';
import { featuresForMode, plansByMode, pricePerSession, type PlanMode } from '../lib/gymosPlans';
import { OFFERS_3PLUS1 } from '../lib/offer3plus1';
import { SEO_PAGES } from '../lib/seo_pages';
import { headForRoute, type HeadData } from './head';
import { findRoute, INDEXABLE_ROUTES, ROUTES, type SeoRoute } from './routes';
import {
    absoluteUrl,
    DEFAULT_DESCRIPTION,
    DEFAULT_OG_IMAGE,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    OPENING_HOURS,
    serializeJsonLd,
    SITE_NAME,
    SITE_URL,
    stripEmoji,
} from './site';

export interface GenerateOptions {
    /** Folderul de ieșire al lui Vite (dist). */
    outDir: string;
    /** Folderul public/ al proiectului, pentru fotografiile sursă. */
    publicDir: string;
    /** true = orice problemă oprește build-ul (folosit pe Preview). */
    strict: boolean;
}

export interface GenerateReport {
    generatedAt: string;
    routes: number;
    indexable: number;
    images: number;
    warnings: string[];
    pages: { path: string; title: string; description: string; noindex: boolean }[];
}

const HEAD_START = '<!--seo:start-->';
const HEAD_END = '<!--seo:end-->';
const APP_SLOT = '<!--seo:app-->';

/** Domeniul vechi, scris din bucăți ca să nu apară ca text în niciun fișier. */
const LEGACY_HOST = ['neo', 'boost.com'].join('-');

/* ------------------------------------------------------------------ */
/*  Utilitare HTML                                                     */
/* ------------------------------------------------------------------ */

const escapeHtml = (value: unknown) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

/** Text de conținut: fără emoji și escapat. */
const text = (value: unknown) => escapeHtml(stripEmoji(String(value ?? '')));

const link = (to: string, label: string) => `<a href="${escapeHtml(to)}">${text(label)}</a>`;

const list = (items: string[], ordered = false) =>
    items.length === 0 ? '' : `<${ordered ? 'ol' : 'ul'}>${items.map((item) => `<li>${item}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;

const section = (title: string, inner: string) => (inner ? `<section><h2>${text(title)}</h2>${inner}</section>` : '');

const paragraph = (value: unknown) => (value ? `<p>${text(value)}</p>` : '');

const routeLink = (routePath: string, label?: string) => {
    const target = findRoute(routePath);
    return link(routePath, label ?? target?.label ?? routePath);
};

const PHONE = String(BRAND.phone);
const PHONE_HREF = `tel:${PHONE.replace(/\s/g, '')}`;
const WHATSAPP_HREF = `https://wa.me/${PHONE.replace(/[^\d]/g, '')}`;

/* ------------------------------------------------------------------ */
/*  Blocuri de conținut refolosite                                     */
/* ------------------------------------------------------------------ */

const planItems = (mode: PlanMode) =>
    plansByMode(mode).map(
        (plan) =>
            `<strong>${text(plan.label)}</strong>: ${plan.sessions} ședințe pe lună (${text(plan.cadence)}), ${plan.price} ${text(plan.currency)}, aproximativ ${pricePerSession(plan)} ${text(plan.currency)} pe ședință`,
    );

const plansBlock = () =>
    section('Abonamente lunare Standard', list(planItems('standard')) + list(featuresForMode('standard').map(text))) +
    section('Abonamente Exclusive 1 la 1', list(planItems('exclusive')) + list(featuresForMode('exclusive').map(text)));

const offersBlock = () =>
    section(
        'Pachete 3+1: a patra lună cadou',
        list(
            OFFERS_3PLUS1.map(
                (offer) =>
                    `<strong>${text(offer.title)}</strong> (abonamentul ${text(offer.monthlyLabel)}): ${offer.price} ${text(offer.currency)} pentru 4 luni, ${offer.paidSessions + offer.bonusSessions} ședințe în total`,
            ),
        ),
    );

const locationsBlock = () =>
    section(
        'Unde ne găsești în Oradea',
        (LOCATIONS as any[])
            .map((location) => `<h3>${text(location.name)}</h3><p>${text(location.address)}</p>${paragraph(location.description)}`)
            .join('') + `<p>Program: ${text(BRAND.schedule)}. Telefon: <a href="${PHONE_HREF}">${text(PHONE)}</a>.</p>`,
    );

const stepsBlock = () =>
    section(
        'Prima ta ședință, pas cu pas',
        list(
            (EMS_STEPS as any[]).map((step) => `<strong>${text(step.title)}</strong>: ${text(step.description)}`),
            true,
        ),
    );

const faqBlock = (items: { q: string; a: string }[]) =>
    section('Întrebări frecvente', items.map((item) => `<h3>${text(item.q)}</h3><p>${text(item.a)}</p>`).join(''));

const ctaBlock = () =>
    `<p><a class="nb-cta" href="/programare">Programează ședința gratuită</a> <a href="${WHATSAPP_HREF}">Scrie-ne pe WhatsApp</a> sau sună la <a href="${PHONE_HREF}">${text(PHONE)}</a>.</p>`;

/* ------------------------------------------------------------------ */
/*  Conținutul fiecărui tip de pagină                                  */
/* ------------------------------------------------------------------ */

function renderMain(route: SeoRoute): string {
    switch (route.kind) {
        case 'home':
            return (
                section(
                    'De ce NeoBoost',
                    (UNIFIED_BENEFITS as any[]).map((benefit) => `<h3>${text(benefit.title)}</h3>${paragraph(benefit.desc)}`).join(''),
                ) +
                stepsBlock() +
                plansBlock() +
                locationsBlock() +
                faqBlock((FAQS as any[]).map((faq) => ({ q: faq.question, a: faq.answer })))
            );

        case 'pricing':
            return plansBlock() + offersBlock() + faqBlock((FAQS as any[]).slice(0, 2).map((faq) => ({ q: faq.question, a: faq.answer })));

        case 'offer':
            return offersBlock() + section('Abonamentele lunare pe care se bazează oferta', list(planItems('standard')));

        case 'programs':
            return section(
                'Programele NeoBoost',
                (PROGRAMS as any[])
                    .filter((program) => !findRoute(`/program/${program.id}`)?.noindex)
                    .map((program) => `<h3>${link(`/program/${program.id}`, program.title)}</h3>${paragraph(program.description)}`)
                    .join(''),
            );

        case 'blog':
            return section(
                'Articole',
                (BENEFIT_ARTICLES as any[])
                    .map((article) => {
                        const target = findRoute(`/articol/${article.id}`);
                        return `<h3>${link(`/articol/${article.id}`, article.title)}</h3>${paragraph(target?.description)}`;
                    })
                    .join(''),
            );

        case 'team':
            return section(
                'Oamenii din spatele NeoBoost',
                (TEAM as any[]).map((member) => `<h3>${text(member.name)}</h3><p>${text(member.role)}</p>${paragraph(member.quote)}`).join(''),
            );

        case 'contact':
            return locationsBlock();

        case 'services':
            return stepsBlock() + section('Mai departe', list(['/programe', '/preturi', '/ce-este-ems'].map((to) => routeLink(to))));

        case 'results':
            return section('Mai departe', list(['/rezultate-ems', '/programe', '/preturi'].map((to) => routeLink(to))));

        case 'about':
            return locationsBlock() + section('Mai departe', list(['/echipa', '/rezultate', '/contact'].map((to) => routeLink(to))));

        case 'booking':
            return stepsBlock() + locationsBlock();

        case 'landing': {
            const page = SEO_PAGES.find((entry) => entry.slug === route.ref);
            if (!page) return '';
            const block = page.intent === 'commercial' ? plansBlock() : page.intent === 'local' ? locationsBlock() : stepsBlock();
            const related = page.related.map((slug) => routeLink(`/${slug}`));
            return (
                paragraph(page.intro) +
                list(page.points.map(text)) +
                block +
                faqBlock(page.faq) +
                section('Citește și', list([link(page.more.to, page.more.label), ...related]))
            );
        }

        case 'article': {
            const article = (BENEFIT_ARTICLES as any[]).find((entry) => entry.id === route.ref);
            if (!article) return '';
            const mechanisms = Array.isArray(article.mechanisms)
                ? article.mechanisms.map((item: any) => `<h3>${text(item.title)}</h3>${paragraph(item.desc)}`).join('')
                : '';
            return (
                paragraph(article.intro) +
                section('Cum funcționează', mechanisms) +
                section('Ce spune știința', typeof article.science === 'string' ? paragraph(article.science) : '') +
                section('La ce să te aștepți', typeof article.expectations === 'string' ? paragraph(article.expectations) : '') +
                `<p>${routeLink('/science', 'Înapoi la blog')}</p>`
            );
        }

        case 'program': {
            const program = (PROGRAMS as any[]).find((entry) => entry.id === route.ref);
            const extended = (EXTENDED_PROGRAMS as any[]).find((entry) => entry.id === route.ref);
            if (!program) return '';
            const details = extended?.workoutDetails;
            return (
                paragraph(program.description) +
                section('Pentru cine este', list((extended?.forWho?.ideal ?? []).map(text))) +
                section(
                    'Cum se desfășoară',
                    details
                        ? list([details.duration, details.frequency, details.format].filter(Boolean).map(text)) +
                              list((details.structure ?? []).map(text))
                        : '',
                ) +
                section('Ce include', list((extended?.includes ?? []).map(text))) +
                `<p>${routeLink('/programe', 'Toate programele')}</p>`
            );
        }

        default:
            return '';
    }
}

const NAV_PATHS = ['/preturi', '/programe', '/servicii-ems', '/rezultate', '/echipa', '/science', '/contact'];
const LEGAL_PATHS = ['/legal/terms', '/legal/privacy', '/legal/cookies'];

/** HTML-ul static al unei pagini, pus în #root până pornește React. */
export function renderSnapshot(route: SeoRoute): string {
    const crumbs = [...route.parents, { name: route.label, path: route.path }];
    const breadcrumb =
        route.parents.length > 0
            ? `<nav aria-label="Ești aici"><p>${crumbs
                  .map((crumb, index) => (index < crumbs.length - 1 ? link(crumb.path, crumb.name) : text(crumb.name)))
                  .join(' / ')}</p></nav>`
            : '';
    const guide = SEO_PAGES.map((page) => routeLink(`/${page.slug}`));

    return [
        '<div class="nb-static">',
        `<header><p><a href="/"><strong>${text(SITE_NAME)}</strong></a></p><nav aria-label="Navigare">${NAV_PATHS.map((to) => routeLink(to)).join(' ')}</nav></header>`,
        '<main>',
        breadcrumb,
        `<h1>${text(route.h1)}</h1>`,
        `<p class="nb-lead">${text(route.description)}</p>`,
        ctaBlock(),
        renderMain(route),
        '</main>',
        `<footer><p>${text(SITE_NAME)}. ${(LOCATIONS as any[]).map((location) => `${text(location.name)}, ${text(location.address)}`).join('. ')}. Program: ${text(BRAND.schedule)}. Telefon: <a href="${PHONE_HREF}">${text(PHONE)}</a>.</p>`,
        `<nav aria-label="Ghid EMS">${guide.join(' ')}</nav>`,
        `<nav aria-label="Legal">${LEGAL_PATHS.map((to) => routeLink(to)).join(' ')}</nav></footer>`,
        '</div>',
    ].join('');
}

/* ------------------------------------------------------------------ */
/*  <head>                                                             */
/* ------------------------------------------------------------------ */

const metaTag = (attribute: 'name' | 'property', key: string, content: string | number) =>
    `<meta ${attribute}="${key}" content="${escapeHtml(content)}" data-rh="true">`;

/** Tagurile din <head> ale unei rute. data-rh="true" le predă lui react-helmet-async la pornire. */
export function renderHead(head: HeadData): string {
    return [
        `<title>${escapeHtml(head.title)}</title>`,
        metaTag('name', 'description', head.description),
        metaTag('name', 'robots', head.robots),
        head.canonical ? `<link rel="canonical" href="${escapeHtml(head.canonical)}" data-rh="true">` : '',
        metaTag('property', 'og:type', head.ogType),
        head.canonical ? metaTag('property', 'og:url', head.canonical) : '',
        metaTag('property', 'og:title', head.title),
        metaTag('property', 'og:description', head.description),
        metaTag('property', 'og:image', head.ogImage),
        head.ogImageWidth ? metaTag('property', 'og:image:width', head.ogImageWidth) : '',
        head.ogImageHeight ? metaTag('property', 'og:image:height', head.ogImageHeight) : '',
        metaTag('property', 'og:image:alt', head.ogImageAlt),
        metaTag('property', 'og:site_name', head.siteName),
        metaTag('property', 'og:locale', head.locale),
        metaTag('name', 'twitter:card', head.twitterCard),
        metaTag('name', 'twitter:title', head.title),
        metaTag('name', 'twitter:description', head.description),
        metaTag('name', 'twitter:image', head.ogImage),
        head.jsonLd ? `<script type="application/ld+json" data-rh="true">${serializeJsonLd(head.jsonLd)}</script>` : '',
    ]
        .filter(Boolean)
        .join('\n  ');
}

const SHELL_HEAD = [`<title>${escapeHtml(SITE_NAME)}</title>`, metaTag('name', 'description', DEFAULT_DESCRIPTION)].join('\n  ');

/** Pune <head>-ul și conținutul unei pagini în șablonul produs de Vite. */
export function applyTemplate(template: string, headHtml: string, bodyHtml: string): string {
    let html = template;

    const start = html.indexOf(HEAD_START);
    const end = html.indexOf(HEAD_END);
    if (start !== -1 && end > start) {
        html = `${html.slice(0, start + HEAD_START.length)}\n  ${headHtml}\n  ${html.slice(end)}`;
    } else if (/<title>[\s\S]*?<\/title>/.test(html)) {
        html = html.replace(/<title>[\s\S]*?<\/title>/, () => headHtml);
    } else {
        throw new Error('index.html nu are nici marcajele seo:start / seo:end, nici <title>.');
    }

    if (html.includes(APP_SLOT)) {
        html = html.replace(APP_SLOT, () => bodyHtml);
    } else if (/<div id="root">\s*<\/div>/.test(html)) {
        html = html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${bodyHtml}</div>`);
    } else {
        throw new Error('index.html nu are <div id="root"></div> gol.');
    }

    return html;
}

/* ------------------------------------------------------------------ */
/*  Verificări                                                         */
/* ------------------------------------------------------------------ */

export function validateRoutes(): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];
    const seen = { path: new Map<string, string>(), title: new Map<string, string>(), description: new Map<string, string>() };

    for (const route of ROUTES) {
        if (!route.title.trim()) errors.push(`${route.path}: titlu gol`);
        if (!route.description.trim()) errors.push(`${route.path}: descriere goală`);
        if (!route.h1.trim()) errors.push(`${route.path}: H1 gol`);
        if (seen.path.has(route.path)) errors.push(`${route.path}: rută duplicată`);
        seen.path.set(route.path, route.path);
        if (route.noindex) continue;

        for (const field of ['title', 'description'] as const) {
            const previous = seen[field].get(route[field]);
            if (previous) errors.push(`${route.path}: același ${field} ca ${previous}`);
            seen[field].set(route[field], route.path);
        }
        if (route.title.length > 70) warnings.push(`${route.path}: titlu lung (${route.title.length} caractere)`);
        if (route.description.length < 70 || route.description.length > 170) {
            warnings.push(`${route.path}: descriere de ${route.description.length} caractere (ideal 110-160)`);
        }
    }

    const schedule = String(BRAND.schedule);
    for (const slot of OPENING_HOURS) {
        if (!schedule.includes(slot.opens) || !schedule.includes(slot.closes)) {
            warnings.push(`Programul din seo/site.ts (${slot.opens}-${slot.closes}) nu mai apare în BRAND.schedule: "${schedule}"`);
        }
    }

    return { errors, warnings };
}

/** Caută domeniul vechi în JavaScript-ul livrat. Adresele de e-mail nu se numără. */
async function findLegacyHost(outDir: string): Promise<string[]> {
    const assetsDir = path.join(outDir, 'assets');
    const pattern = new RegExp(`(^|[^@\\w.-])${LEGACY_HOST.replace('.', '\\.')}`, 'g');
    const hits: string[] = [];
    let files: string[] = [];
    try {
        files = await fs.readdir(assetsDir);
    } catch {
        return hits;
    }
    for (const file of files) {
        if (!file.endsWith('.js')) continue;
        const source = await fs.readFile(path.join(assetsDir, file), 'utf8');
        const count = (source.match(pattern) || []).length;
        if (count > 0) hits.push(`${file} (${count})`);
    }
    return hits;
}

/* ------------------------------------------------------------------ */
/*  Imagini: carduri sociale și iconițe                                */
/* ------------------------------------------------------------------ */

interface ImagePlan {
    /** Carduri: sursă din public/ și destinație relativă la dist. */
    cards: { source: string; target: string; route: string }[];
}

const ICONS: { file: string; size: number }[] = [
    { file: 'favicon-48.png', size: 48 },
    { file: 'favicon-96.png', size: 96 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
];

async function generateImages(options: GenerateOptions, plan: ImagePlan, warnings: string[]): Promise<number> {
    // Numele pachetului stă într-o variabilă ca bundlerul de config al lui Vite să nu-l rezolve la încărcare.
    const packageName = 'sharp';
    const sharp = ((await import(packageName)) as any).default;
    let written = 0;

    const logoPath = path.join(options.publicDir, 'logo_white.webp');
    let logo: Buffer | null = null;
    let logoIsTransparent = false;
    try {
        logo = await fs.readFile(logoPath);
        const { data, info } = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        // Colțul din stânga sus transparent = logo decupat, bun de pus peste fotografii.
        logoIsTransparent = info.channels === 4 && data[3] < 16;
    } catch {
        warnings.push('public/logo_white.webp lipsește: nu am generat iconițele');
    }

    const shade = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#06070B" stop-opacity="0"/><stop offset="1" stop-color="#06070B" stop-opacity="0.82"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
    );
    const badge = logo && logoIsTransparent ? await sharp(logo).resize({ height: 72 }).png().toBuffer() : null;

    for (const card of plan.cards) {
        const target = path.join(options.outDir, card.target);
        await fs.mkdir(path.dirname(target), { recursive: true });
        const layers: any[] = [{ input: shade, left: 0, top: 0 }];
        if (badge) layers.push({ input: badge, left: 56, top: OG_IMAGE_HEIGHT - 72 - 48 });
        await sharp(path.join(options.publicDir, card.source))
            .rotate()
            .resize(OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, { fit: 'cover', position: 'attention' })
            .composite(layers)
            .jpeg({ quality: 82, progressive: true, mozjpeg: true })
            .toFile(target);
        written += 1;
    }

    if (logo) {
        for (const icon of ICONS) {
            const inner = Math.round(icon.size * 0.72);
            const mark = await sharp(logo)
                .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .png()
                .toBuffer();
            await sharp({ create: { width: icon.size, height: icon.size, channels: 4, background: '#06070B' } })
                .composite([{ input: mark, gravity: 'centre' }])
                .png()
                .toFile(path.join(options.outDir, icon.file));
            written += 1;
        }
    }

    return written;
}

/* ------------------------------------------------------------------ */
/*  Punctul de intrare                                                 */
/* ------------------------------------------------------------------ */

export async function generate(options: GenerateOptions): Promise<GenerateReport> {
    const { outDir, publicDir, strict } = options;
    const template = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');

    const { errors, warnings } = validateRoutes();
    if (errors.length > 0) throw new Error(`Tabelul de rute are erori:\n- ${errors.join('\n- ')}`);

    // 1. Ce fotografii sursă există pentru cardurile sociale
    const cards: ImagePlan['cards'] = [{ source: 'hero-ems.webp', target: DEFAULT_OG_IMAGE.slice(1), route: '*' }];
    const missingCards = new Set<string>();
    for (const route of ROUTES) {
        if (!route.image) continue;
        const source = decodeURI(route.image).replace(/^\//, '');
        try {
            await fs.access(path.join(publicDir, source));
            cards.push({ source, target: route.ogImage.slice(1), route: route.path });
        } catch {
            missingCards.add(route.path);
            warnings.push(`${route.path}: fotografia ${route.image} lipsește din public/, folosesc cardul implicit`);
        }
    }

    // 2. Paginile, în memorie
    const files = new Map<string, string>();
    for (const route of ROUTES) {
        const head = headForRoute(route);
        if (missingCards.has(route.path)) head.ogImage = absoluteUrl(DEFAULT_OG_IMAGE);
        const html = applyTemplate(template, renderHead(head), renderSnapshot(route));
        if (html.includes(LEGACY_HOST)) throw new Error(`${route.path}: HTML-ul generat conține domeniul vechi`);
        files.set(route.path === '/' ? 'index.html' : path.join(route.path.slice(1), 'index.html'), html);
    }
    files.set('spa-shell.html', applyTemplate(template, SHELL_HEAD, ''));
    files.set(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${INDEXABLE_ROUTES.map(
            (route) => `  <url><loc>${escapeHtml(absoluteUrl(route.path))}</loc></url>`,
        ).join('\n')}\n</urlset>\n`,
    );

    // 3. Imaginile. Fără ele site-ul merge, dar cardurile sociale și iconițele lipsesc.
    let images = 0;
    try {
        images = await generateImages(options, { cards }, warnings);
    } catch (error) {
        const message = `Nu am putut genera imaginile (${error instanceof Error ? error.message : String(error)})`;
        if (strict) throw new Error(message);
        warnings.push(message);
    }

    // 4. Scrierea pe disc
    for (const [relative, contents] of files) {
        const target = path.join(outDir, relative);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, contents, 'utf8');
    }

    const legacy = await findLegacyHost(outDir);
    if (legacy.length > 0) {
        warnings.push(`Domeniul vechi mai apare ca URL în JavaScript: ${legacy.join(', ')}. Caută-l în cod și înlocuiește-l cu ${SITE_URL}.`);
    }

    const report: GenerateReport = {
        generatedAt: new Date().toISOString(),
        routes: ROUTES.length,
        indexable: INDEXABLE_ROUTES.length,
        images,
        warnings,
        pages: ROUTES.map((route) => ({
            path: route.path,
            title: route.title,
            description: route.description,
            noindex: Boolean(route.noindex),
        })),
    };
    await fs.writeFile(path.join(outDir, 'seo-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    return report;
}
