/**
 * Identitatea site-ului pentru SEO.
 *
 * Domeniul apare DOAR aici. Canonical, Open Graph, sitemap și JSON-LD se construiesc
 * din valorile de mai jos, ca o schimbare de domeniu să însemne o singură linie.
 * Fișierul e folosit și în browser, și la build (seo/build.ts), deci rămâne fără
 * dependențe și fără acces la window.
 */

export const SITE_URL = 'https://neoboost.ro';
export const SITE_NAME = 'NeoBoost EMS Oradea';
export const SITE_SHORT_NAME = 'NeoBoost';
export const SITE_LOCALE = 'ro_RO';
export const SITE_LANGUAGE = 'ro-RO';

export const DEFAULT_TITLE = 'Antrenament EMS Oradea în 30 de minute | NeoBoost';
export const DEFAULT_DESCRIPTION =
    'Studio EMS în Oradea, la Hotel Ramada și GetFit Lotus Center. Ședințe de 30 de minute cu costum wireless și antrenor dedicat. Prima ședință este gratuită.';

/** Cardul social implicit, generat la build din public/hero-ems.webp. */
export const DEFAULT_OG_IMAGE = '/og-default.jpg';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

/** Datele firmei, aceleași ca în Footer. */
export const LEGAL_NAME = 'NRGFITNESS S.R.L.';
export const TAX_ID = '37715691';

/**
 * Profilurile oficiale. Footer-ul și datele structurate (sameAs) citesc de aici.
 * Contul de Instagram este cel cu același nume pe Threads (@neoboost.ems).
 * BRAND.socials din constants.tsx indică alt cont (neoboost.oradea): de verificat și aliniat.
 */
export const SOCIAL_PROFILES = {
    instagram: 'https://www.instagram.com/neoboost.ems',
    facebook: 'https://www.facebook.com/neoboost.ems',
    linkedin: 'https://www.linkedin.com/company/neodynamix-center',
};

/** Program structurat pentru JSON-LD. Oglindește BRAND.schedule din constants.tsx. */
export const OPENING_HOURS: { days: string[]; opens: string; closes: string }[] = [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '21:00' },
    { days: ['Saturday'], opens: '10:00', closes: '14:00' },
];

/**
 * Detalii de adresă pe care constants.tsx nu le are. Cheia este LOCATIONS[].id.
 * Coordonatele și codul poștal de la Ramada sunt cele din profilul Google al studioului.
 */
export const LOCATION_DETAILS: Record<string, { postalCode?: string; latitude?: number; longitude?: number }> = {
    ramada: { postalCode: '410223', latitude: 47.055535, longitude: 21.914943 },
};

/** Calea fără query, fără hash și fără slash la final (în afară de rădăcină). */
export function normalizePath(input: string): string {
    let path = (input || '/').split('#')[0].split('?')[0];
    if (!path.startsWith('/')) path = `/${path}`;
    path = path.replace(/\/{2,}/g, '/');
    if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
    return path || '/';
}

/** URL absolut pe domeniul site-ului. Un URL deja absolut trece neschimbat. */
export function absoluteUrl(pathOrUrl: string): string {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    let path = normalizePath(pathOrUrl);
    try {
        path = decodeURI(path);
    } catch {
        /* calea avea deja caractere invalide: o lăsăm cum e */
    }
    return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${encodeURI(path)}`;
}

/** Adaugă brandul la titlu doar dacă lipsește. */
export function withBrand(title: string): string {
    return /neoboost/i.test(title) ? title : `${title} | ${SITE_SHORT_NAME}`;
}

/** JSON-LD sigur de pus într-un <script>: un „<” din date nu poate închide tagul. */
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;

/** Scoate emoji-urile din textele de conținut (pentru JSON-LD și HTML-ul static). */
export function stripEmoji(text: string): string {
    return text
        .replace(EMOJI, '')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\s+([.,;:!?)])/g, '$1')
        .trim();
}
