/**
 * Paginile de aterizare SEO (ruta /:slug, randate de pages/SeoLandingPage.tsx).
 *
 * Fiecare pagină are conținut propriu: titlu, H1, introducere, idei principale și
 * întrebări cu răspuns. Înainte, toate împărțeau același text, ceea ce le făcea
 * pagini duplicate. Prețurile vin din lib/gymosPlans.ts, deci nu se scriu de mână.
 *
 * Reguli de text: fără cifre garantate, fără urgență falsă, fără „1 la 1” pentru
 * formatul Standard (acolo e grup mic de maximum 2 persoane).
 */
import {
    plansByMode,
    pricePerSession,
    SESSION_MINUTES,
    STANDARD_FEATURES,
    STANDARD_MAX_PARTICIPANTS,
} from './gymosPlans';

export type SeoIntent = 'local' | 'commercial' | 'informational';

export interface SeoFaq {
    q: string;
    a: string;
}

export interface SeoLink {
    label: string;
    to: string;
}

export interface SeoPageConfig {
    slug: string;
    /** Eticheta scurtă: badge-ul de deasupra titlului și numele din breadcrumb. */
    keyword: string;
    /** Decide blocul de sub introducere: locații, abonamente sau pașii ședinței. */
    intent: SeoIntent;
    cluster: string;
    /** <title>. Conține deja brandul, nu se mai adaugă nimic la el. */
    title: string;
    /** Meta description. */
    description: string;
    /** Titlul vizibil al paginii. Unic pe site. */
    h1: string;
    /** Primul paragraf: răspunde direct la ce a căutat omul. */
    intro: string;
    /** Idei scurte, afișate ca listă. */
    points: string[];
    /** Întrebări cu răspuns: apar pe pagină și în datele structurate (FAQPage). */
    faq: SeoFaq[];
    /** Sluguri ale altor pagini din lista asta, pentru linkuri interne. */
    related: string[];
    /** Pagina principală a subiectului (prețuri, rezultate, articol). */
    more: SeoLink;
}

const STANDARD = plansByMode('standard');
const MIN_PRICE = Math.min(...STANDARD.map((plan) => plan.price));
const FIRST_PLAN = STANDARD.reduce((low, plan) => (plan.price < low.price ? plan : low), STANDARD[0]);
const PLAN_LABELS = STANDARD.map((plan) => plan.label).join(', ');
const PLAN_SUMMARY = STANDARD.map((plan) => `${plan.label} ${plan.price} ${plan.currency}`).join(', ');
const PLAN_LINES = STANDARD.map((plan) => `${plan.label}: ${plan.sessions} ședințe pe lună (${plan.cadence})`);
const PER_SESSION = STANDARD.map(pricePerSession);
const MAX_PER_SESSION = Math.max(...PER_SESSION);
const MIN_PER_SESSION = Math.min(...PER_SESSION);
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const INCLUDED = STANDARD_FEATURES.map(lowerFirst).join('; ');

export const SEO_PAGES: SeoPageConfig[] = [
    {
        slug: 'antrenament-ems-oradea',
        keyword: 'Antrenament EMS Oradea',
        intent: 'local',
        cluster: 'antrenament',
        title: 'Antrenament EMS Oradea: cum decurge o ședință | NeoBoost',
        description: `Cum arată un antrenament EMS la NeoBoost Oradea: ${SESSION_MINUTES} de minute, costum wireless uscat și antrenor care îți reglează intensitatea. Prima ședință e gratuită.`,
        h1: 'Cum decurge un antrenament EMS în Oradea',
        intro: `La NeoBoost te antrenezi ${SESSION_MINUTES} de minute, îmbrăcat într-un costum EMS wireless, cu un antrenor care îți reglează intensitatea pe fiecare grupă de mușchi. Lucrezi tot corpul într-o singură ședință, fără greutăți mari și fără presiune pe articulații.`,
        points: [
            'Discuție scurtă despre obiectiv și starea de sănătate',
            'Echipare cu costumul EMS uscat și reglarea intensității',
            'Exerciții simple, ghidate pas cu pas de antrenor',
            `Grup mic de maximum ${STANDARD_MAX_PARTICIPANTS} persoane sau Exclusive 1 la 1`,
        ],
        faq: [
            {
                q: 'Cât de des trebuie să vin la antrenamentul EMS?',
                a: 'Cei mai mulți clienți vin de 1 sau 2 ori pe săptămână. Antrenorul îți propune frecvența potrivită după prima ședință, în funcție de obiectiv și de cum te recuperezi.',
            },
            {
                q: 'Am nevoie de experiență sportivă?',
                a: 'Nu. Exercițiile sunt simple, iar intensitatea impulsurilor pornește de jos și crește treptat. Spune-i antrenorului dacă ai o problemă de sănătate, ca să adapteze ședința.',
            },
        ],
        related: ['ce-este-ems', 'sesiune-ems', 'pret-ems'],
        more: { label: 'Vezi serviciile EMS', to: '/servicii-ems' },
    },
    {
        slug: 'slabire-ems',
        keyword: 'Slăbire cu EMS',
        intent: 'commercial',
        cluster: 'slăbire',
        title: 'Slăbire cu EMS în Oradea: cum te ajută | NeoBoost',
        description: `EMS pentru slăbire în Oradea: antrenament de ${SESSION_MINUTES} de minute pentru tot corpul, plan alimentar personalizat și măsurători. Prima ședință e gratuită.`,
        h1: 'Slăbire cu antrenament EMS',
        intro: `EMS nu topește grăsimea de unul singur. Te ajută să faci un antrenament intens pentru tot corpul în ${SESSION_MINUTES} de minute, iar când îl pui lângă un plan alimentar realist, cifrele încep să se miște. De aceea fiecare abonament include plan alimentar personalizat și măsurători periodice.`,
        points: [
            'Antrenament pentru tot corpul, de 1 până la 3 ori pe săptămână',
            'Plan alimentar personalizat, inclus în abonament',
            'Evaluare corporală la început și urmărirea progresului',
            'Fără sărituri și fără greutăți mari, blând cu articulațiile',
        ],
        faq: [
            {
                q: 'În cât timp se văd rezultatele?',
                a: 'Depinde de punctul de plecare. Mulți clienți simt mai mult tonus și energie după 4 până la 6 ședințe, iar schimbările pe centimetri și greutate apar de obicei după 8 până la 12 ședințe făcute constant.',
            },
            {
                q: 'Pot slăbi doar cu EMS, fără dietă?',
                a: 'Rezultatul depinde și de alimentație, somn și stil de viață. Ședințele EMS ajută, dar fără un deficit caloric moderat progresul e lent. Te ajutăm cu recomandări simple, ușor de ținut.',
            },
        ],
        related: ['tonifiere-ems', 'rezultate-ems', 'abonamente-ems'],
        more: { label: 'Citește despre recompoziția corporală cu EMS', to: '/articol/slabire-rapida' },
    },
    {
        slug: 'sesiune-ems',
        keyword: 'Prima ședință EMS',
        intent: 'informational',
        cluster: 'sesiune',
        title: 'Prima ședință EMS gratuită: ce se întâmplă | NeoBoost',
        description: `Prima ședință EMS la NeoBoost Oradea este gratuită. Afli pas cu pas ce se întâmplă: discuția inițială, echiparea, antrenamentul de ${SESSION_MINUTES} de minute și ce urmează.`,
        h1: 'Prima ședință EMS gratuită: ce se întâmplă',
        intro: 'Prima ședință este gratuită și nu te obligă la nimic. Începem cu o discuție scurtă despre obiectivul tău și starea de sănătate, te echipăm cu costumul, calibrăm intensitatea și facem împreună un antrenament ghidat. La final îți spunem sincer ce plan ți s-ar potrivi.',
        points: [
            'Discuție despre obiectiv și eventuale probleme medicale',
            'Echipare cu costumul EMS și reglarea intensității',
            'Antrenament ghidat, cu exerciții simple',
            'Recomandări la final, fără presiune să cumperi',
        ],
        faq: [
            {
                q: 'Ce trebuie să aduc la prima ședință?',
                a: 'Vino hidratat și nu imediat după o masă grea. Costumul EMS este inclus, iar despre hainele de bază îți spunem noi când faci programarea.',
            },
            {
                q: 'Doare antrenamentul EMS?',
                a: 'Nu ar trebui să doară. Simți contracții ferme, ca o vibrație intensă, dar controlată. Dacă apare disconfort, antrenorul reduce intensitatea pe loc.',
            },
        ],
        related: ['program-ems', 'ce-este-ems', 'pret-ems'],
        more: { label: 'Programează prima ședință', to: '/programare' },
    },
    {
        slug: 'pret-ems',
        keyword: 'Preț EMS Oradea',
        intent: 'commercial',
        cluster: 'pret',
        title: 'Cât costă o ședință EMS în Oradea? Prețuri | NeoBoost',
        description: `Preț EMS în Oradea: abonamente lunare de la ${MIN_PRICE} RON pentru ${FIRST_PLAN.sessions} ședințe, cu costum și plan alimentar incluse. Prima ședință este gratuită.`,
        h1: 'Cât costă antrenamentul EMS în Oradea',
        intro: `Abonamentele lunare pornesc de la ${MIN_PRICE} RON pentru ${FIRST_PLAN.sessions} ședințe. Prețul pe ședință scade pe măsură ce vii mai des, iar costumul EMS, planul alimentar și evaluarea corporală sunt incluse în orice pachet. Înainte să plătești ceva, prima ședință este gratuită.`,
        points: [
            `De la ${MIN_PRICE} RON pe lună pentru ${FIRST_PLAN.sessions} ședințe`,
            `Prețul pe ședință scade de la aproximativ ${MAX_PER_SESSION} la ${MIN_PER_SESSION} RON când vii mai des`,
            'Costumul EMS, planul alimentar și evaluarea corporală sunt incluse',
            'Exclusive 1 la 1: aceleași pachete, cu toată sala rezervată pentru tine',
        ],
        faq: [
            {
                q: 'Există un abonament mai avantajos pe termen lung?',
                a: 'Da. La pachetele 3+1 plătești trei luni la tariful lunar standard, iar a patra lună o primești cadou, dacă respecți condițiile de prezență.',
            },
            {
                q: 'Ce diferență este între Standard și Exclusive?',
                a: `La Standard te antrenezi în grup mic, de maximum ${STANDARD_MAX_PARTICIPANTS} persoane, cu antrenor dedicat. La Exclusive toată sala este rezervată pentru tine și antrenorul tău.`,
            },
        ],
        related: ['abonamente-ems', 'sesiune-ems', 'ems-vs-sala'],
        more: { label: 'Vezi toate prețurile și pachetele', to: '/preturi' },
    },
    {
        slug: 'studio-ems-oradea',
        keyword: 'Studio EMS Oradea',
        intent: 'local',
        cluster: 'studio',
        title: 'Studio EMS Oradea: Hotel Ramada și GetFit Lotus | NeoBoost',
        description: 'Două locații NeoBoost în Oradea: Hotel Ramada, pe Calea Aradului nr. 9, și sala GetFit din Lotus Center. Program luni-vineri 07:00-21:00, sâmbătă 10:00-14:00.',
        h1: 'Studio EMS în Oradea: două locații',
        intro: 'Ne găsești în două locuri din Oradea: la Hotel Ramada, pe Calea Aradului nr. 9, și în sala GetFit din Lotus Center. Alegi locația care îți vine mai la îndemână atunci când faci programarea.',
        points: [
            'Hotel Ramada, Calea Aradului nr. 9, cu parcare',
            'Sala GetFit, Lotus Center, strada Nufărului',
            'Program: luni-vineri 07:00-21:00, sâmbătă 10:00-14:00',
            'Programare pe WhatsApp sau online',
        ],
        faq: [
            {
                q: 'Cum fac o programare?',
                a: 'Alegi ziua și ora pe pagina de programare sau ne scrii pe WhatsApp la numărul afișat pe site. Îți confirmăm locația și intervalul.',
            },
            {
                q: 'La ce oră pot veni?',
                a: 'Ținem ședințe de luni până vineri între 07:00 și 21:00 și sâmbăta între 10:00 și 14:00, în funcție de locurile libere.',
            },
        ],
        related: ['program-ems', 'ems-oradea', 'sesiune-ems'],
        more: { label: 'Contact și locații', to: '/contact' },
    },
    {
        slug: 'ems-oradea',
        keyword: 'EMS Oradea',
        intent: 'local',
        cluster: 'general',
        title: 'EMS Oradea: electrostimulare cu costum wireless uscat | NeoBoost',
        description: `EMS în Oradea la NeoBoost: electrostimulare musculară cu costum wireless uscat și antrenor dedicat. ${SESSION_MINUTES} de minute pe ședință, două locații, prima ședință gratuită.`,
        h1: 'EMS în Oradea, cu costum wireless',
        intro: 'EMS înseamnă electrostimulare musculară: un costum trimite impulsuri ușoare către mușchi în timp ce faci exerciții simple, ghidat de antrenor. La NeoBoost costumul este uscat și fără cabluri, așa că te miști liber și nu te ia frigul.',
        points: [
            'Costum uscat: nu trebuie udat, nu ți-e frig',
            'Fără cabluri: te miști liber',
            'Antrenorul reglează intensitatea separat pe fiecare zonă',
            `${SESSION_MINUTES} de minute, de 1 sau 2 ori pe săptămână`,
        ],
        faq: [
            {
                q: 'Este sigur antrenamentul EMS?',
                a: 'Electrostimularea este folosită de mulți ani în sport și în recuperare. Impulsurile sunt de joasă frecvență și lucrează doar musculatura. Nu este recomandată persoanelor cu stimulator cardiac, femeilor însărcinate, persoanelor cu epilepsie, tromboză sau afecțiuni cardiace grave. Dacă ai un diagnostic, discută întâi cu medicul tău.',
            },
            {
                q: 'Cu ce e diferit de o sală obișnuită?',
                a: `Antrenamentul durează ${SESSION_MINUTES} de minute, ești tot timpul cu un antrenor și lucrezi tot corpul într-o singură ședință, fără greutăți mari.`,
            },
        ],
        related: ['antrenament-ems-oradea', 'studio-ems-oradea', 'ce-este-ems'],
        more: { label: 'Povestea NeoBoost', to: '/despre-noi' },
    },
    {
        slug: 'abonamente-ems',
        keyword: 'Abonamente EMS',
        intent: 'commercial',
        cluster: 'abonamente',
        title: `Abonamente EMS Oradea: ${PLAN_LABELS} | NeoBoost`,
        description: `Abonamente EMS lunare în Oradea: ${PLAN_SUMMARY}. Grup mic sau Exclusive 1 la 1. La pachetele 3+1, a patra lună este cadou.`,
        h1: 'Abonamente EMS lunare',
        intro: 'Alegi abonamentul după câte ședințe vrei pe săptămână: una, două sau trei. Toate includ antrenor dedicat, costumul EMS, plan alimentar personalizat și evaluare corporală. Dacă vrei sala doar pentru tine, fiecare pachet are și varianta Exclusive 1 la 1.',
        points: [...PLAN_LINES, 'Pachete 3+1: plătești 3 luni, a patra e cadou'],
        faq: [
            {
                q: 'Ce abonament aleg dacă sunt la început?',
                a: 'Majoritatea încep cu o ședință sau două pe săptămână. După prima ședință gratuită, antrenorul îți recomandă ritmul potrivit obiectivului tău.',
            },
            {
                q: 'Ce include un abonament?',
                a: `Fiecare abonament include: ${INCLUDED}.`,
            },
        ],
        related: ['pret-ems', 'sesiune-ems', 'rezultate-ems'],
        more: { label: 'Oferta 3+1: a patra lună cadou', to: '/oferta-3-plus-1' },
    },
    {
        slug: 'ce-este-ems',
        keyword: 'Ce este EMS',
        intent: 'informational',
        cluster: 'general',
        title: 'Ce este EMS? Electrostimularea musculară explicată | NeoBoost',
        description: 'Ce este antrenamentul EMS, cum funcționează costumul, ce simți în timpul ședinței și pentru cine nu este recomandat. Explicat simplu de echipa NeoBoost Oradea.',
        h1: 'Ce este antrenamentul EMS',
        intro: 'EMS vine de la Electrical Muscle Stimulation, adică stimulare electrică a mușchilor. Porți un costum cu electrozi care trimit impulsuri de joasă frecvență către grupele mari de mușchi, în timp ce faci exerciții simple. Impulsul nu înlocuiește mișcarea: îți face contracția mai intensă.',
        points: [
            'Impulsurile lucrează musculatura, nu articulațiile',
            'Antrenorul reglează intensitatea separat pe fiecare zonă',
            `O ședință durează ${SESSION_MINUTES} de minute`,
            'Nu este recomandat cu pacemaker, în sarcină, la epilepsie sau tromboză',
        ],
        faq: [
            {
                q: 'Ce simt în timpul ședinței?',
                a: 'Contracții ferme ale mușchilor, ca o vibrație intensă, dar controlată. Intensitatea se reglează după cum te simți.',
            },
            {
                q: 'EMS înlocuiește sportul?',
                a: 'Nu. Este o unealtă care face antrenamentul mai eficient ca timp. Mulți clienți îl combină cu alergare, sală sau sporturi de echipă.',
            },
        ],
        related: ['ems-vs-sala', 'antrenament-ems-oradea', 'sesiune-ems'],
        more: { label: 'Cum funcționează costumul EMS', to: '/articol/costum-ems-cum-functioneaza' },
    },
    {
        slug: 'program-ems',
        keyword: 'Program și orar',
        intent: 'local',
        cluster: 'program',
        title: 'Program EMS Oradea: orar și programare online | NeoBoost',
        description: 'Programul NeoBoost Oradea: luni-vineri 07:00-21:00, sâmbătă 10:00-14:00. Rezervi online sau pe WhatsApp. Prima ședință EMS este gratuită.',
        h1: 'Program și programări EMS în Oradea',
        intro: `Ținem ședințe de luni până vineri între 07:00 și 21:00 și sâmbăta între 10:00 și 14:00. Îți alegi ziua și ora online, iar noi îți confirmăm locul. O ședință durează ${SESSION_MINUTES} de minute, deci încape și într-o pauză de masă.`,
        points: [
            'Alegi ziua și ora, apoi trimiți cererea pe WhatsApp',
            'Două locații: Hotel Ramada și GetFit, Lotus Center',
            'Prima ședință este gratuită',
        ],
        faq: [
            {
                q: 'Cât durează cu totul o vizită?',
                a: `Ședința durează ${SESSION_MINUTES} de minute. Cu tot cu echipare și schimbat, socotește în jur de 45 de minute.`,
            },
            {
                q: 'În ce locație mă programez?',
                a: 'Alegi la rezervare: Hotel Ramada, pe Calea Aradului nr. 9, sau sala GetFit din Lotus Center.',
            },
        ],
        related: ['studio-ems-oradea', 'sesiune-ems', 'abonamente-ems'],
        more: { label: 'Alege ziua și ora', to: '/programare' },
    },
    {
        slug: 'tonifiere-ems',
        keyword: 'Tonifiere cu EMS',
        intent: 'commercial',
        cluster: 'tonifiere',
        title: 'Tonifiere musculară cu EMS în Oradea | NeoBoost',
        description: `Tonifiere musculară cu EMS la NeoBoost Oradea: ${SESSION_MINUTES} de minute pe ședință, lucru pe abdomen, fese, brațe și spate, cu antrenor dedicat. Prima ședință gratuită.`,
        h1: 'Tonifiere musculară cu EMS',
        intro: `Tonifierea vine din mușchi puși la lucru constant, nu din ore pierdute la aparate. Într-o ședință EMS de ${SESSION_MINUTES} de minute lucrezi simultan abdomenul, fesierii, coapsele, brațele și spatele, iar antrenorul pune accent pe zonele care te interesează.`,
        points: [
            'Tot corpul lucrează în aceeași ședință',
            'Accent pe zonele alese de tine',
            'Fără greutăți mari, potrivit și pentru începători',
            'Evaluare corporală și urmărirea progresului',
        ],
        faq: [
            {
                q: 'O să fac mușchi prea mari?',
                a: 'Nu. Antrenamentul de tonifiere urmărește fermitate și contur, nu volum. Intensitatea și exercițiile se aleg în funcție de obiectivul tău.',
            },
            {
                q: 'După câte ședințe se vede diferența?',
                a: 'Primele schimbări de tonus apar de obicei după 4 până la 6 ședințe, dacă vii constant.',
            },
        ],
        related: ['slabire-ems', 'rezultate-ems', 'ems-vs-sala'],
        more: { label: 'Citește despre tonifiere și celulită', to: '/articol/tonifiere-sculptare' },
    },
    {
        slug: 'rezultate-ems',
        keyword: 'Rezultate EMS',
        intent: 'informational',
        cluster: 'rezultate',
        title: 'Rezultate EMS: în cât timp se văd | NeoBoost Oradea',
        description: 'În cât timp se văd rezultatele după antrenamentul EMS, de ce depind și cum le măsurăm la NeoBoost Oradea. Fără cifre garantate, cu măsurători reale.',
        h1: 'Rezultate EMS: la ce să te aștepți',
        intro: 'Rezultatele depind de cât de constant vii, de alimentație și de punctul din care pleci. De aceea măsurăm la început și pe parcurs, ca progresul să se vadă în cifre, nu doar în oglindă. Pe pagina de rezultate găsești transformări ale clienților noștri, cu măsurătorile lor.',
        points: [
            'Tonus și energie: primele schimbări după 4 până la 6 ședințe',
            'Centimetri și greutate: de obicei după 8 până la 12 ședințe făcute constant',
            'Măsurători la început și pe parcurs',
            'Rezultatul depinde și de alimentație, somn și stil de viață',
        ],
        faq: [
            {
                q: 'Unde pot vedea transformările clienților?',
                a: 'Pe pagina Rezultate ai fotografii înainte și după, cu măsurătorile fiecărui client.',
            },
            {
                q: 'Sunt rezultatele garantate?',
                a: 'Nu promitem cifre fixe. Promitem un plan realist, antrenor dedicat și măsurători cinstite. Progresul vine dacă respecți planul.',
            },
        ],
        related: ['slabire-ems', 'tonifiere-ems', 'abonamente-ems'],
        more: { label: 'Vezi transformările clienților', to: '/rezultate' },
    },
    {
        slug: 'ems-vs-sala',
        keyword: 'EMS vs sală',
        intent: 'informational',
        cluster: 'comparatie',
        title: 'EMS vs sală clasică: care ți se potrivește | NeoBoost',
        description: 'EMS sau sală? Comparăm timpul, tipul de efort, impactul pe articulații și costul, ca să alegi ce ți se potrivește. Cu exemple de la NeoBoost Oradea.',
        h1: 'EMS sau sală clasică',
        intro: `Nu e o competiție: multe persoane le combină. Diferența mare este timpul. O ședință EMS durează ${SESSION_MINUTES} de minute, se face mereu cu antrenor și lucrează tot corpul odată. La sală ai mai multă libertate și varietate, dar ai nevoie de mai mult timp și de disciplină pe cont propriu.`,
        points: [
            `EMS: ${SESSION_MINUTES} de minute, mereu cu antrenor`,
            'Sală: program liber, dar depinde de tine',
            'EMS: fără greutăți mari, blând cu articulațiile',
            'Se pot combina: EMS ca supliment la alte sporturi',
        ],
        faq: [
            {
                q: 'Pot face și EMS, și sală?',
                a: 'Da. Antrenorul îți spune cum să le împarți pe săptămână ca să nu te suprasoliciți.',
            },
            {
                q: 'Pentru cine e mai potrivit EMS?',
                a: 'Pentru cei cu puțin timp, pentru cei care vor ghidaj constant și pentru cei care evită greutățile mari din cauza spatelui sau a articulațiilor.',
            },
        ],
        related: ['ce-este-ems', 'pret-ems', 'antrenament-ems-oradea'],
        more: { label: 'EMS și HIIT: cum se combină', to: '/articol/ems-vs-hiit-science' },
    },
];

export const findSeoPage = (slug: string | undefined) => SEO_PAGES.find((page) => page.slug === slug);
