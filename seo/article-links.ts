/**
 * Linkuri interne din articole.
 *
 * Fiecare articol trimite spre trei articole (următoarele din listă, în cerc) și spre
 * ghidurile pe același subiect. Le folosesc pages/ArticlePage.tsx (pagina din browser)
 * și seo/build.ts (HTML-ul static), ca amândouă să arate aceleași linkuri.
 * La build, seo/build.ts verifică dacă fiecare adresă de aici există în seo/routes.ts.
 *
 * Fișierul nu importă nimic, ca să nu tragă tabelul de rute în pagina de articol.
 */

export interface GuideLink {
    to: string;
    label: string;
}

const GUIDE: Record<string, GuideLink> = {
    ceEste: { to: '/ce-este-ems', label: 'Ce este EMS' },
    primaSedinta: { to: '/sesiune-ems', label: 'Prima ședință EMS' },
    antrenament: { to: '/antrenament-ems-oradea', label: 'Cum decurge un antrenament EMS' },
    rezultate: { to: '/rezultate-ems', label: 'Rezultate EMS: la ce să te aștepți' },
    slabire: { to: '/slabire-ems', label: 'Slăbire cu EMS' },
    tonifiere: { to: '/tonifiere-ems', label: 'Tonifiere cu EMS' },
    pret: { to: '/pret-ems', label: 'Cât costă EMS în Oradea' },
    abonamente: { to: '/abonamente-ems', label: 'Abonamente EMS' },
    program: { to: '/program-ems', label: 'Program și programări' },
    studio: { to: '/studio-ems-oradea', label: 'Studio EMS Oradea: locații' },
    emsOradea: { to: '/ems-oradea', label: 'EMS în Oradea' },
    emsVsSala: { to: '/ems-vs-sala', label: 'EMS sau sală clasică' },
    fitMamma: { to: '/program/fit-mamma', label: 'Programul Fit Mamma' },
};

/** Cheia este id-ul articolului din BENEFIT_ARTICLES (constants.tsx). */
export const ARTICLE_GUIDES: Record<string, GuideLink[]> = {
    'ems-benefice-sau-periculoase': [GUIDE.ceEste, GUIDE.primaSedinta],
    'pubmed-science-analysis': [GUIDE.ceEste, GUIDE.rezultate],
    'slabire-rapida': [GUIDE.slabire, GUIDE.pret],
    'tonifiere-sculptare': [GUIDE.tonifiere, GUIDE.rezultate],
    'terapie-spate': [GUIDE.antrenament, GUIDE.primaSedinta],
    'recuperare-post-natal': [GUIDE.fitMamma, GUIDE.tonifiere],
    'costum-ems-cum-functioneaza': [GUIDE.ceEste, GUIDE.antrenament],
    'tehnologie-specificatii-complete': [GUIDE.studio, GUIDE.emsOradea],
    'ems-dureri-cronice-spate-stiinta': [GUIDE.antrenament, GUIDE.ceEste],
    'ems-masaj-recuperare': [GUIDE.primaSedinta, GUIDE.abonamente],
    'motivatie-neurostiinta-obiective': [GUIDE.abonamente, GUIDE.program],
    'ems-vs-hiit-science': [GUIDE.emsVsSala, GUIDE.antrenament],
};

/** Pentru un articol nou, care încă nu are ghiduri alese mai sus. */
export const DEFAULT_GUIDES: GuideLink[] = [GUIDE.ceEste, GUIDE.primaSedinta];

export const guidesForArticle = (articleId: string | undefined): GuideLink[] =>
    (articleId ? ARTICLE_GUIDES[articleId] : undefined) ?? DEFAULT_GUIDES;

/**
 * Următoarele `count` elemente de după `index`, luate în cerc și fără elementul curent.
 * Cu 12 articole și count = 3, fiecare articol primește linkuri de la alte trei.
 */
export function nextInCycle<T>(items: readonly T[], index: number, count: number): T[] {
    if (items.length === 0) return [];
    if (index < 0) return items.slice(0, count);
    const picked: T[] = [];
    for (let step = 1; step < items.length && picked.length < count; step += 1) {
        picked.push(items[(index + step) % items.length]);
    }
    return picked;
}
