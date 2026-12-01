/**
 * Tabelul de rute SEO: sursa unică pentru titlu, descriere, canonical, imagine socială
 * și indexare, pentru fiecare URL public al site-ului.
 *
 * Îl folosesc trei lucruri:
 *   1. components/SEO.tsx      (tagurile din <head> în browser)
 *   2. seo/build.ts            (HTML static per rută + sitemap.xml, la build)
 *   3. seo/schema.ts           (datele structurate JSON-LD)
 *
 * Pagină nouă = o intrare aici. O rută care lipsește din tabel primește noindex
 * din componenta SEO globală, ca să nu ajungă în Google pagini fără metadate.
 */
import { BENEFIT_ARTICLES, PROGRAMS } from '../constants';
import { plansByMode, SESSION_MINUTES, STANDARD_MAX_PARTICIPANTS } from '../lib/gymosPlans';
import { OFFER_MIN_PRICE } from '../lib/offer3plus1';
import { SEO_PAGES } from '../lib/seo_pages';
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, DEFAULT_TITLE, normalizePath, stripEmoji, withBrand } from './site';

export type RouteKind =
    | 'home'
    | 'pricing'
    | 'offer'
    | 'programs'
    | 'services'
    | 'results'
    | 'team'
    | 'about'
    | 'contact'
    | 'blog'
    | 'booking'
    | 'legal'
    | 'landing'
    | 'article'
    | 'program';

export interface Crumb {
    name: string;
    path: string;
}

export interface SeoRoute {
    path: string;
    kind: RouteKind;
    /** <title> complet, cu tot cu brand. */
    title: string;
    description: string;
    /** H1 pentru HTML-ul static. */
    h1: string;
    /** Numele scurt al paginii, folosit în breadcrumb și în linkurile interne. */
    label: string;
    /** Părinții din breadcrumb, fără pagina curentă. */
    parents: Crumb[];
    ogType: 'website' | 'article';
    /** Fotografie din /public din care se generează cardul social 1200x630. */
    image?: string;
    /** Calea cardului social. */
    ogImage: string;
    noindex?: boolean;
    /** Id-ul din sursa de date: articol, program sau slug de landing. */
    ref?: string;
}

const HOME: Crumb = { name: 'Acasă', path: '/' };
const BLOG: Crumb = { name: 'Blog', path: '/science' };
const PROGRAMS_HUB: Crumb = { name: 'Programe', path: '/programe' };

const MIN_PRICE = Math.min(...plansByMode('standard').map((plan) => plan.price));

/** Numele fișierului de card social pentru o rută: /articol/x devine /og/articol-x.jpg */
const ogPathFor = (path: string) => `/og/${path.replace(/^\//, '').replace(/\//g, '-')}.jpg`;

type RouteInput = Pick<SeoRoute, 'path' | 'kind' | 'title' | 'description' | 'h1' | 'label'> & Partial<SeoRoute>;

const route = (input: RouteInput): SeoRoute => ({
    parents: input.path === '/' ? [] : [HOME],
    ogType: 'website',
    ...input,
    ogImage: input.image ? ogPathFor(input.path) : DEFAULT_OG_IMAGE,
});

/* ------------------------------------------------------------------ */
/*  Paginile principale                                                */
/* ------------------------------------------------------------------ */

const MAIN_ROUTES: SeoRoute[] = [
    route({
        path: '/',
        kind: 'home',
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        // Același text ca H1-ul din components/cinematic/CinematicHero.tsx
        h1: `NeoBoost: antrenament EMS de ${SESSION_MINUTES} de minute în Oradea. Prima ședință e gratuită.`,
        label: 'Acasă',
    }),
    route({
        path: '/preturi',
        kind: 'pricing',
        title: 'Prețuri și abonamente EMS Oradea | NeoBoost',
        description: `Prețuri EMS în Oradea: abonamente lunare de la ${MIN_PRICE} RON, în grup mic de maximum ${STANDARD_MAX_PARTICIPANTS} persoane sau Exclusive 1 la 1. Ședințe de ${SESSION_MINUTES} de minute. Prima ședință este gratuită.`,
        h1: 'Prețuri și abonamente EMS în Oradea',
        label: 'Prețuri',
    }),
    route({
        path: '/oferta-3-plus-1',
        kind: 'offer',
        title: 'Ofertă 3+1: a patra lună cadou la abonamentul EMS | NeoBoost',
        description: `Plătești 3 luni de antrenament EMS la tariful lunar standard, iar a patra lună este cadou. Pachete de la ${OFFER_MIN_PRICE} RON, la NeoBoost Oradea.`,
        h1: 'Ofertă 3+1: trei luni plătite, a patra cadou',
        label: 'Ofertă 3+1',
    }),
    route({
        path: '/programe',
        kind: 'programs',
        title: 'Programe EMS Oradea: slăbire, post-natal, transformare | NeoBoost',
        description:
            'Programe EMS structurate la NeoBoost Oradea: 6 Week Kickstart, Fit Mamma post-natal, transformare în 8 săptămâni și reset de 30 de zile.',
        h1: 'Programe EMS în Oradea',
        label: 'Programe',
    }),
    route({
        path: '/servicii-ems',
        kind: 'services',
        title: 'Servicii EMS Oradea: cum funcționează antrenamentul | NeoBoost',
        description: `Servicii EMS la NeoBoost Oradea: antrenament funcțional, kineto și performance. Ședințe de ${SESSION_MINUTES} de minute, ghidate de un antrenor. Prima ședință este gratuită.`,
        h1: 'Servicii EMS în Oradea',
        label: 'Servicii EMS',
    }),
    route({
        path: '/rezultate',
        kind: 'results',
        title: 'Rezultate și transformări reale ale clienților | NeoBoost Oradea',
        description:
            'Transformări reale ale clienților NeoBoost Oradea: slăbire, tonifiere și postură mai bună prin EMS wireless, urmărite prin măsurători.',
        h1: 'Rezultate și transformări ale clienților NeoBoost',
        label: 'Rezultate',
    }),
    route({
        path: '/echipa',
        kind: 'team',
        title: 'Echipa NeoBoost: antrenori EMS în Oradea',
        description:
            'Cunoaște echipa NeoBoost Oradea: antrenori de EMS și fitness care te ghidează la fiecare ședință. Oameni care au fost în locul tău.',
        h1: 'Echipa NeoBoost Oradea',
        label: 'Echipa',
    }),
    route({
        path: '/despre-noi',
        kind: 'about',
        title: 'Despre NeoBoost: povestea studioului EMS din Oradea',
        description:
            'Povestea NeoBoost Oradea: studio EMS wireless cu antrenori dedicați și două locații, la Hotel Ramada și GetFit. Prima ședință este gratuită.',
        h1: 'Despre NeoBoost Oradea',
        label: 'Despre noi',
    }),
    route({
        path: '/contact',
        kind: 'contact',
        title: 'Contact NeoBoost Oradea: telefon, program și locații',
        description:
            'Contactează NeoBoost Oradea: Hotel Ramada, Calea Aradului nr. 9, și GetFit Lotus Center. Program luni-vineri 07:00-21:00, sâmbătă 10:00-14:00. Tel. +40 769 124 019.',
        h1: 'Contact NeoBoost Oradea',
        label: 'Contact',
    }),
    route({
        path: '/science',
        kind: 'blog',
        title: 'Blog EMS: știință, mituri și rezultate | NeoBoost Oradea',
        description:
            'Articole despre antrenamentul EMS: ce spun studiile, mituri, slăbire, dureri de spate, tonifiere și recuperare. Explicate de echipa NeoBoost Oradea.',
        h1: 'Blog EMS: știință, mituri și rezultate',
        label: 'Blog',
    }),
    route({
        path: '/programare',
        kind: 'booking',
        title: 'Programează prima ședință EMS gratuită | NeoBoost Oradea',
        description: `Alege ziua și ora pentru prima ta ședință EMS gratuită la NeoBoost Oradea. Durează ${SESSION_MINUTES} de minute, la Hotel Ramada sau GetFit Lotus Center.`,
        h1: 'Programează-ți ședința',
        label: 'Programare',
    }),
];

/* ------------------------------------------------------------------ */
/*  Pagini legale (pages/LegalPage.tsx, ruta /legal/:type)             */
/* ------------------------------------------------------------------ */

const LEGAL_ROUTES: SeoRoute[] = [
    route({
        path: '/legal/terms',
        kind: 'legal',
        title: 'Termeni și condiții | NeoBoost Oradea',
        description: 'Termenii și condițiile de utilizare a site-ului și a serviciilor NeoBoost Oradea, operate de NRGFITNESS S.R.L.',
        h1: 'Termeni și condiții',
        label: 'Termeni și condiții',
    }),
    route({
        path: '/legal/privacy',
        kind: 'legal',
        title: 'Politica de confidențialitate | NeoBoost Oradea',
        description: 'Cum colectează, folosește și protejează NeoBoost Oradea datele tale personale, conform GDPR.',
        h1: 'Politica de confidențialitate',
        label: 'Politica de confidențialitate',
    }),
    route({
        path: '/legal/cookies',
        kind: 'legal',
        title: 'Politica de cookie-uri | NeoBoost Oradea',
        description: 'Ce cookie-uri folosește site-ul NeoBoost Oradea, în ce scop și cum le poți controla.',
        h1: 'Politica de cookie-uri',
        label: 'Politica de cookie-uri',
    }),
    route({
        path: '/legal/rules',
        kind: 'legal',
        title: 'Regulament | NeoBoost Oradea',
        description: 'Regulamentul de desfășurare a ședințelor și de folosire a serviciilor NeoBoost Oradea.',
        h1: 'Regulament',
        label: 'Regulament',
    }),
];

/* ------------------------------------------------------------------ */
/*  Pagini de aterizare (lib/seo_pages.ts)                             */
/* ------------------------------------------------------------------ */

const LANDING_ROUTES: SeoRoute[] = SEO_PAGES.map((page) =>
    route({
        path: `/${page.slug}`,
        kind: 'landing',
        title: page.title,
        description: page.description,
        h1: page.h1,
        label: page.keyword,
        ref: page.slug,
    }),
);

/* ------------------------------------------------------------------ */
/*  Articole (BENEFIT_ARTICLES din constants.tsx)                      */
/* ------------------------------------------------------------------ */

/**
 * Titluri și descrieri scrise de mână pentru articole: sub 65 de caractere, fără
 * promisiuni medicale („tratament”, „elimină”) și fără să se calce pe picioare cu
 * paginile de aterizare care țintesc aceleași căutări.
 * Un articol nou, care nu apare aici, folosește seo.title / seo.description din constants.
 */
const ARTICLE_META: Record<string, { title: string; description: string }> = {
    'ems-benefice-sau-periculoase': {
        title: 'Este EMS periculos? Mituri și ce spun studiile | NeoBoost',
        description:
            'Sunt antrenamentele EMS periculoase? Trecem prin miturile despre riscuri, puls și eficiență și prin ce arată studiile, explicat de echipa NeoBoost Oradea.',
    },
    'pubmed-science-analysis': {
        title: 'EMS și știința: ce spun studiile PubMed | NeoBoost',
        description:
            'Ce arată studiile recente despre EMS pentru slăbire, dureri de spate și siguranță. O analiză pe înțelesul tuturor, de la echipa NeoBoost Oradea.',
    },
    'slabire-rapida': {
        title: 'Recompoziție corporală cu EMS: mai mult decât slăbire | NeoBoost',
        description:
            'Nu doar kilograme în minus: cum te ajută antrenamentul EMS să păstrezi masa musculară în timp ce slăbești și de ce contează metabolismul. NeoBoost Oradea.',
    },
    'tonifiere-sculptare': {
        title: 'Tonifiere și celulită: ce poate face EMS, realist | NeoBoost',
        description:
            'Cum ajută EMS la tonifiere și la aspectul pielii, ce e realist să aștepți și în cât timp. Fără promisiuni magice, cu explicații de la NeoBoost Oradea.',
    },
    'terapie-spate': {
        title: 'Dureri de spate și postură: cum ajută EMS | NeoBoost Oradea',
        description:
            'Cum întărește EMS musculatura profundă a spatelui și de ce contează pentru postură și durerile lombare. Antrenament ghidat, la NeoBoost Oradea.',
    },
    'recuperare-post-natal': {
        title: 'Recuperare după naștere cu EMS: abdomen și postură | NeoBoost',
        description:
            'Antrenament EMS blând pentru mămici: întărirea abdomenului profund și a planșeului pelvin după naștere, cu acordul medicului. NeoBoost Oradea.',
    },
    'costum-ems-cum-functioneaza': {
        title: 'Costumul EMS: cum funcționează și ce rezultate dă | NeoBoost',
        description:
            'Află cum funcționează costumul EMS, ce rezultate poți obține și pentru cine este potrivit antrenamentul EMS. Ghid complet de la NeoBoost Oradea.',
    },
    'tehnologie-specificatii-complete': {
        title: 'Tehnologie EMS: wireless și costum uscat | NeoBoost Oradea',
        description:
            'Tehnologia NeoBoost pe scurt: EMS wireless, costum uscat și curent bipolar. Fără cabluri și fără apă. Vezi ce înseamnă diferențele tehnice pentru tine.',
    },
    'ems-dureri-cronice-spate-stiinta': {
        title: 'EMS la dureri cronice de spate: ce spun studiile | NeoBoost',
        description:
            'Ce spun studiile clinice despre EMS la durerile cronice de spate: meta-analize, parametri folosiți și limite. Rezumat de echipa NeoBoost Oradea.',
    },
    'ems-masaj-recuperare': {
        title: 'Masaj și recuperare cu EMS: drenaj și relaxare | NeoBoost',
        description:
            'Programele de recuperare EMS de la NeoBoost Oradea: drenaj limfatic, relaxare musculară și capilarizare. Ce fac, când ajută și cum se simt.',
    },
    'motivatie-neurostiinta-obiective': {
        title: 'Motivație vs disciplină: neuroștiința obiceiurilor | NeoBoost',
        description:
            'Cum îți păstrezi motivația pentru sport folosind neuroștiința obiceiurilor: bucla obiceiului, fricțiune redusă și ședințe scurte de EMS.',
    },
    'ems-vs-hiit-science': {
        title: 'EMS și HIIT: cum se combină pentru rezultate | NeoBoost Oradea',
        description:
            'Cum potențează EMS antrenamentele HIIT și cum le împarți pe săptămână pentru slăbire, performanță și recuperare. Explicat de NeoBoost Oradea.',
    },
};

const ARTICLE_ROUTES: SeoRoute[] = (BENEFIT_ARTICLES as any[]).map((article) => {
    const meta = ARTICLE_META[article.id];
    return route({
        path: `/articol/${article.id}`,
        kind: 'article',
        title: meta?.title ?? withBrand(article.seo?.title ?? article.title),
        description: meta?.description ?? article.seo?.description ?? DEFAULT_DESCRIPTION,
        h1: stripEmoji(article.title),
        label: stripEmoji(article.title),
        parents: [HOME, BLOG],
        ogType: 'article',
        image: article.image,
        ref: article.id,
    });
});

/* ------------------------------------------------------------------ */
/*  Programe (PROGRAMS din constants.tsx)                              */
/* ------------------------------------------------------------------ */

/** Oglindește HIDDEN_PROGRAM_IDS din pages/ProgramsPage.tsx: există, dar nu se promovează. */
const HIDDEN_PROGRAM_IDS = new Set(['semi-private']);

const PROGRAM_META: Record<string, { title: string; description: string }> = {
    kickstart: {
        title: '6 Week Kickstart: program EMS de 6 săptămâni | NeoBoost',
        description:
            'Program EMS de 6 săptămâni pentru slăbire controlată: ședințe de 30 de minute, jurnal alimentar și urmărire săptămânală. NeoBoost Oradea.',
    },
    'fit-mamma': {
        title: 'Fit Mamma: program EMS post-natal în Oradea | NeoBoost',
        description:
            'Program EMS de 8 săptămâni pentru mămici: recuperare după naștere, întărirea abdomenului profund și mai multă energie. NeoBoost Oradea.',
    },
    'semi-private': {
        title: 'Semi-Private Training | NeoBoost Oradea',
        description: 'Antrenament EMS sau funcțional în grup mic, la NeoBoost Oradea.',
    },
    '8-week-transform': {
        title: '8-Week Transformation: EMS și antrenament funcțional | NeoBoost',
        description:
            'Program de 8 săptămâni cu 2 ședințe EMS și una de antrenament funcțional pe săptămână, pentru recompoziție corporală. NeoBoost Oradea.',
    },
    '30-day-lifestyle': {
        title: '30-Day Lifestyle: reset de obiceiuri în 30 de zile | NeoBoost',
        description:
            'Program scurt de 30 de zile: 8 ședințe EMS și un protocol zilnic simplu pentru energie și disciplină. NeoBoost Oradea.',
    },
    'on-boarding': {
        title: 'Start Smart: program de început în 14 zile | NeoBoost Oradea',
        description:
            'Programul de introducere NeoBoost: înveți tehnica, îți setezi obiectivele și primești un plan personalizat în 14 zile, în Oradea.',
    },
    vip: {
        title: 'VIP pe invitație: antrenament EMS privat | NeoBoost Oradea',
        description:
            'Experiență de antrenament privată pentru antreprenori și manageri: discreție, program flexibil și atenție dedicată. Doar pe invitație, în Oradea.',
    },
};

const PROGRAM_ROUTES: SeoRoute[] = (PROGRAMS as any[]).map((program) => {
    const meta = PROGRAM_META[program.id];
    return route({
        path: `/program/${program.id}`,
        kind: 'program',
        title: meta?.title ?? withBrand(`${stripEmoji(program.title)}: program EMS în Oradea`),
        description: meta?.description ?? stripEmoji(program.description ?? DEFAULT_DESCRIPTION),
        h1: stripEmoji(program.title),
        label: stripEmoji(program.title),
        parents: [HOME, PROGRAMS_HUB],
        image: program.image,
        noindex: HIDDEN_PROGRAM_IDS.has(program.id),
        ref: program.id,
    });
});

/* ------------------------------------------------------------------ */

export const ROUTES: SeoRoute[] = [
    ...MAIN_ROUTES,
    ...LANDING_ROUTES,
    ...ARTICLE_ROUTES,
    ...PROGRAM_ROUTES,
    ...LEGAL_ROUTES,
];

const ROUTE_INDEX = new Map<string, SeoRoute>(ROUTES.map((entry) => [entry.path, entry]));

/** Ruta din tabel pentru o cale din browser, sau undefined dacă nu există. */
export function findRoute(pathname: string): SeoRoute | undefined {
    return ROUTE_INDEX.get(normalizePath(pathname));
}

/** Rutele care intră în sitemap. */
export const INDEXABLE_ROUTES: SeoRoute[] = ROUTES.filter((entry) => !entry.noindex);
