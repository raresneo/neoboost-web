/**
 * Pagina „Antrenament funcțional și kinetoterapie”. CIORNĂ: textele așteaptă aprobarea lui Rareș.
 *
 * Sursa textelor: docul „0 · Strategia NeoBoost pe 3 luni” (intrările „Vreau formă” și „Mă doare ceva”,
 * metoda în 4 pași, prețul funcționalului din playbook, ce spunem și ce nu spunem), ce e deja pe site
 * (adresa Ramada, telefonul) și propunerile aprobate de Rareș pe 9 decembrie 2026.
 * Ce a rămas fără răspuns e marcat vizibil cu <Todo>. Marcajele se scot pe măsură ce Rareș completează.
 *
 * Paleta 2 e pusă aici, pe pagină (fundal #0E0C0B, suprafețe #1B1714, text #F4EAD9, accent #FF6A2B),
 * ca pagina să arate la fel și înainte, și după ce intră PR #10 în main.
 * Cât e ciornă, pagina are noindex și nu e legată din meniu.
 */
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '../constants';
import { SEO } from '../components/SEO';
import { waLink } from '../components/home';
import { Footer } from '../components/Footer';

/* Variabilele site-ului, redefinite doar pentru pagina asta. */
const PALETTE = {
    '--bg-primary': '#0E0C0B',
    '--bg-secondary': '#1B1714',
    '--bg-tertiary': '#2A231E',
    '--text-primary': '#F4EAD9',
    '--text-secondary': '#CDBFAA',
    '--text-muted': '#A89A86',
    '--text-disabled': '#968A78',
    '--accent-primary': '#FF6A2B',
    '--accent-secondary': '#FF8A52',
    '--border-subtle': 'rgba(244, 234, 217, 0.1)',
} as React.CSSProperties;

/* Selecția și conturul de focus sunt albastre pe main: aici le aducem la paletă. */
const SCOPED_CSS = `
.nb-fk ::selection { background: #FF6A2B; color: #0E0C0B; }
.nb-fk :focus-visible { outline: 2px solid #FF6A2B; outline-offset: 3px; }
`;

/* Mesajele de WhatsApp de pe butoane. Texte noi, de aprobat. */
const WA_BOTH = 'Salut! Vreau detalii despre antrenamentul funcțional și kinetoterapie.';
const WA_FUNCTIONAL = 'Salut! Vreau detalii despre antrenamentul funcțional.';
const WA_KINETO = 'Salut! Vreau detalii despre kinetoterapie.';

/* Pe telefon butonul plin e lat cât coloana, cu text puțin mai mic, ca eticheta să stea pe un rând. */
const BTN_ACCENT =
    'group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6A2B] px-5 py-4 text-center text-[13px] font-bold uppercase leading-tight text-[#0E0C0B] transition-colors duration-150 hover:bg-[#FF8A52] min-[414px]:px-7 min-[414px]:text-sm min-[414px]:tracking-wide sm:w-auto';
const BTN_OUTLINE =
    'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-4 text-sm font-bold text-[var(--text-primary)] transition-colors duration-150 hover:border-[#FF6A2B] min-[414px]:px-7';
/* Săgeata din buton apare doar de la 414px în sus. */
const BTN_ARROW = 'hidden shrink-0 transition-transform duration-200 group-hover:translate-x-1 min-[414px]:block';

/* Marcaj vizibil pentru ce lipsește sau așteaptă confirmare. */
const Todo: React.FC<{ children: React.ReactNode; label?: string }> = ({ children, label = 'De completat de Rareș' }) => (
    <span className="my-1 inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-md border border-dashed border-[#FFAE52] bg-[#FFAE52]/10 px-2.5 py-1 align-middle text-[13px] leading-snug text-[#FFAE52]">
        <span className="font-mono text-[12px] font-bold uppercase tracking-[0.12em]">{label}</span>
        <span>{children}</span>
    </span>
);

const Block: React.FC<{ id?: string; tint?: boolean; children: React.ReactNode }> = ({ id, tint, children }) => (
    <section
        id={id}
        className={`scroll-mt-24 border-t border-[var(--border-subtle)] py-20 md:py-28 ${tint ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-primary)]'}`}
    >
        <div className="mx-auto max-w-6xl px-6 lg:px-10">{children}</div>
    </section>
);

const Head: React.FC<{ eyebrow: string; title: React.ReactNode; sub?: React.ReactNode }> = ({ eyebrow, title, sub }) => (
    <div className="mb-12 max-w-2xl">
        <p className="mb-3 font-mono text-[12px] font-bold uppercase tracking-[0.3em] text-[var(--accent-primary)]">{eyebrow}</p>
        <h2 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--text-primary)] md:text-5xl">
            {title}
        </h2>
        {sub && <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">{sub}</p>}
    </div>
);

/* Un rând de detalii: etichetă, apoi răspunsul, marcajul sau amândouă. */
type DetailRow = { label: string; value?: React.ReactNode; todo?: string };

const DetailList: React.FC<{ title: string; rows: DetailRow[]; tint?: boolean }> = ({ title, rows, tint }) => (
    <div className={`rounded-[18px] border border-[var(--border-subtle)] p-7 ${tint ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-primary)]'}`}>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">{title}</p>
        <dl className="mt-4">
            {rows.map((row) => (
                <div key={row.label} className="border-t border-[var(--border-subtle)] py-4">
                    <dt className="text-sm font-semibold text-[var(--text-primary)]">{row.label}</dt>
                    <dd className="mt-1">
                        {row.value && <span className="block text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">{row.value}</span>}
                        {row.todo && <Todo>{row.todo}</Todo>}
                    </dd>
                </div>
            ))}
        </dl>
    </div>
);

const FACTS = [
    { value: '60 min', label: 'o ședință de funcțional' },
    { value: '2 camere', label: 'funcțional, aparate și cardio' },
    { value: '30 zile', label: 'până la reevaluare' },
];

const FUNCTIONAL_INCLUDES: { title: string; text: React.ReactNode }[] = [
    {
        title: 'Ședința de 60 de minute',
        text: 'Lucrezi cu antrenorul, pe planul tău: exerciții funcționale și aparate. Se face în sală, fără costum EMS.',
    },
    {
        title: 'Sala de la Ramada',
        text: 'Camera de funcțional are gantere, kettlebell, elastice, spalier și saltele. Mai e o cameră cu aparate și cardio.',
    },
    {
        title: 'Evaluarea de la început',
        text: 'Completezi un formular, îți luăm măsurătorile și vorbim despre obiectivul tău și despre ce te limitează.',
    },
    {
        title: 'Planul tău',
        text: (
            <>
                Plan de antrenament și de nutriție, făcut de kinetoterapeut pe ce a ieșit la evaluare.
                <br />
                <Todo label="De confirmat de Rareș">formularea „făcut de kinetoterapeut” rămâne doar dacă fiecare plan trece prin tine</Todo>
            </>
        ),
    },
    {
        title: 'Urmărirea',
        text: 'După fiecare ședință antrenorul notează ce ați lucrat. Progresul îl vezi la reevaluare.',
    },
    {
        title: 'Reevaluarea la 30 de zile',
        text: 'Primești un raport scurt: ce s-a schimbat și ce urmează.',
    },
];

const KINETO_DETAILS: DetailRow[] = [
    {
        label: 'Cu ce probleme lucrăm',
        value: 'Dureri de spate și de ceafă de la statul la birou. Revenire după operație la genunchi.',
    },
    {
        label: 'Cine ține ședințele',
        value: 'Rareș Pantiș, balneofiziokinetoterapeut, cu master pe aparatul locomotor.',
    },
    {
        label: 'Cum decurge o ședință',
        value: 'Prima ședință e evaluare. De la a doua lucrezi exerciții, pe planul făcut după evaluare.',
        todo: 'durata ședinței',
    },
    {
        label: 'Ce aduci',
        value: 'Actele medicale pe care le ai: scrisoare medicală, RMN, radiografii.',
    },
];

const FOR_FUNCTIONAL = [
    'Vrei să intri în formă cu antrenament clasic: greutăți, exerciții funcționale, aparate.',
    'Ai luat o pauză și vrei să revii la mișcare în ritmul tău.',
    'Ai o oră pentru o ședință.',
    'Ai o problemă medicală și medicul ți-a dat acordul pentru efort.',
];

const FOR_KINETO = [
    'Te doare ceva și vrei să revii la mișcare.',
    'Ai avut o accidentare sau o operație și ai acordul medicului pentru mișcare.',
];

const NOT_PROMISED = [
    'Kilograme sau centimetri garantați.',
    'Că antrenamentul tratează ceva. Dacă ai o problemă medicală, vino cu acordul medicului.',
];

const FIRST_SESSION_DETAILS: DetailRow[] = [
    { label: 'Cât durează', value: '60 de minute.' },
    { label: 'Ce faci', value: 'Evaluarea, apoi un antrenament scurt de probă.' },
    { label: 'Cât costă', value: 'La antrenamentul funcțional, prima ședință e gratuită.' },
    { label: 'Ce aduci', value: 'Echipament de sală, încălțăminte curată, apă și prosop.' },
];

const STEPS: { title: string; text: React.ReactNode }[] = [
    {
        title: 'Ne scrii',
        text: 'Pe WhatsApp, cu ce vrei să obții sau ce te doare și când poți veni. Stabilim împreună ziua și ora.',
    },
    {
        title: 'Vii la prima ședință',
        text: 'La Ramada. Facem evaluarea (formularul, măsurătorile și discuția despre obiectiv), apoi un antrenament scurt de probă.',
    },
    {
        title: 'Primești planul',
        text: 'Antrenament și nutriție, pe ce a ieșit la evaluare.',
    },
    {
        title: 'Te antrenezi',
        text: 'Ședințe de 60 de minute cu antrenorul. Recomandăm două pe săptămână. El notează ce ați lucrat.',
    },
    {
        title: 'Reevaluarea la 30 de zile',
        text: 'Primești raportul și hotărâm ce urmează.',
    },
];

const PRICE_DETAILS: DetailRow[] = [
    { label: 'Antrenament la aparate', value: 'Același preț: 120 de lei ședința, 100 de lei de la a cincea din lună.' },
    { label: 'Prima ședință de antrenament funcțional', value: 'Gratuită.' },
    { label: 'Abonamente sau pachete', value: 'Nu avem. Reducerea vine de la a cincea ședință din lună.' },
    { label: 'Kinetoterapie', todo: 'prețul ședinței' },
    { label: 'Cum plătești', todo: 'numerar, card, transfer' },
];

export const AntrenamentFunctionalKinetoterapiePage: React.FC = () => {
    const waBoth = waLink(WA_BOTH);
    const waFunctional = waLink(WA_FUNCTIONAL);
    const waKineto = waLink(WA_KINETO);
    const phoneHref = `tel:${BRAND.phone.replace(/\s/g, '')}`;

    return (
        <>
            <SEO
                title="Antrenament funcțional și kinetoterapie în Oradea"
                description="Antrenament funcțional de 60 de minute și kinetoterapie la Ramada Oradea. Evaluare la început, plan de antrenament și nutriție, reevaluare la 30 de zile."
                canonical="/antrenament-functional-kinetoterapie"
                keywords={['Antrenament funcțional Oradea', 'Kinetoterapie Oradea', 'Antrenor personal Oradea']}
            />
            {/* Ciornă: nu se indexează până nu aprobă Rareș textele. */}
            <Helmet>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>

            <div className="nb-fk relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]" style={PALETTE}>
                <style>{SCOPED_CSS}</style>

                {/* HERO */}
                <section className="relative overflow-hidden px-6 pb-16 pt-28 md:pb-24 md:pt-40 lg:px-10">
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{ background: 'radial-gradient(60% 50% at 18% 0%, rgba(255, 106, 43, 0.16) 0%, rgba(255, 106, 43, 0) 70%)' }}
                    />
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage: 'linear-gradient(#FF6A2B 1px, transparent 1px), linear-gradient(90deg, #FF6A2B 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                            maskImage: 'radial-gradient(ellipse 80% 60% at 25% 0%, black, transparent)',
                            WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 25% 0%, black, transparent)',
                        }}
                    />

                    <div className="relative z-10 mx-auto max-w-6xl">
                        <div className="mb-10 rounded-[14px] border border-dashed border-[#FFAE52] bg-[#FFAE52]/10 px-4 py-3 text-sm leading-relaxed text-[#FFAE52]">
                            <span className="font-mono text-[12px] font-bold uppercase tracking-[0.12em]">Ciornă</span>
                            <span className="ml-2">
                                Textele de pe pagina asta așteaptă aprobarea lui Rareș. Eticheta „De completat de Rareș” stă peste tot unde
                                informația lipsește din strategie și de pe site.
                            </span>
                        </div>

                        <p className="hero-rise font-mono text-[12px] font-bold uppercase tracking-[0.3em] text-[var(--accent-primary)]">
                            Antrenament funcțional · Kinetoterapie · Ramada Oradea
                        </p>
                        <h1
                            className="hero-rise mt-5 break-words font-display text-[1.7rem] font-bold uppercase leading-[0.95] tracking-tight text-[var(--text-primary)] min-[360px]:text-[2rem] min-[414px]:text-[2.3rem] sm:text-6xl lg:text-7xl"
                            style={{ animationDelay: '60ms' }}
                        >
                            Antrenament funcțional
                            <br />
                            <span className="text-[var(--accent-primary)]">și kinetoterapie.</span>
                        </h1>
                        <p
                            className="hero-rise mt-7 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)] md:text-xl"
                            style={{ animationDelay: '140ms' }}
                        >
                            Antrenament funcțional: 60 de minute în sală, cu antrenor, pe un plan făcut de kinetoterapeut. Kinetoterapie:
                            pentru când te doare ceva și vrei să revii la mișcare. În amândouă începem de unde ești.
                        </p>

                        <div className="hero-rise mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: '220ms' }}>
                            <a href={waBoth} target="_blank" rel="noopener noreferrer" className={BTN_ACCENT}>
                                <MessageCircle size={17} className="shrink-0" />
                                Scrie-ne pe WhatsApp
                                <ArrowRight size={17} className={BTN_ARROW} />
                            </a>
                            <button
                                type="button"
                                onClick={() => document.getElementById('pasi')?.scrollIntoView({ behavior: 'smooth' })}
                                className={BTN_OUTLINE}
                            >
                                Vezi pașii
                            </button>
                        </div>

                        <p
                            className="hero-rise mt-8 font-mono text-[12px] uppercase tracking-[0.18em] text-[var(--text-muted)]"
                            style={{ animationDelay: '300ms' }}
                        >
                            10 ani · peste 3.000 de clienți
                        </p>
                    </div>

                    {/* Pe telefon: un rând pe cifră (cifra în stânga, eticheta în dreapta). De la 640px: trei coloane. */}
                    <div className="relative z-10 mx-auto mt-14 max-w-6xl">
                        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                            {FACTS.map((f) => (
                                <div key={f.label} className="flex items-baseline justify-between gap-4 px-5 py-4 sm:block sm:px-3 sm:py-6 sm:text-center md:px-4">
                                    <div className="shrink-0 whitespace-nowrap font-display text-2xl font-bold text-[var(--text-primary)] md:text-4xl">{f.value}</div>
                                    <div className="text-right text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] sm:mt-1 sm:text-center md:text-sm">
                                        {f.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ANTRENAMENT FUNCȚIONAL */}
                <Block id="antrenament-functional" tint>
                    <Head
                        eyebrow="Vrei formă"
                        title="Antrenament funcțional"
                        sub="Antrenament personal de 60 de minute, în sală, cu antrenor. Ce primești:"
                    />
                    <div className="border-t border-[var(--border-subtle)]">
                        {FUNCTIONAL_INCLUDES.map((row, i) => (
                            <div key={row.title} className="grid gap-2 border-b border-[var(--border-subtle)] py-6 md:grid-cols-12 md:gap-6">
                                <span className="font-mono text-[12px] font-bold tracking-[0.2em] text-[var(--accent-primary)] md:col-span-1 md:pt-1">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] md:col-span-4 md:text-xl">{row.title}</h3>
                                <div className="text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-7 md:text-base">{row.text}</div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-10">
                        <a href={waFunctional} target="_blank" rel="noopener noreferrer" className={BTN_ACCENT}>
                            <MessageCircle size={17} className="shrink-0" />
                            Vreau antrenament funcțional
                            <ArrowRight size={17} className={BTN_ARROW} />
                        </a>
                    </div>
                </Block>

                {/* KINETOTERAPIE */}
                <Block id="kinetoterapie">
                    <div className="grid gap-10 md:grid-cols-2 md:gap-14">
                        <div>
                            <Head
                                eyebrow="Te doare ceva"
                                title="Kinetoterapie"
                                sub="Kinetoterapie și revenire la mișcare, cu kinetoterapeut cu drept de liberă practică."
                            />
                            <div className="-mt-6">
                                <Todo label="De confirmat de Rareș">
                                    forma legală, cu Colegiul din Bihor. Până atunci secțiunea asta nu se publică (decizia 2 din strategie)
                                </Todo>
                            </div>
                            <div className="mt-8">
                                <a href={waKineto} target="_blank" rel="noopener noreferrer" className={BTN_OUTLINE}>
                                    <MessageCircle size={17} className="shrink-0 text-[var(--accent-primary)]" />
                                    Întreabă de kinetoterapie
                                </a>
                            </div>
                        </div>
                        <DetailList title="Detalii" rows={KINETO_DETAILS} tint />
                    </div>
                </Block>

                {/* PENTRU CINE E */}
                <Block id="pentru-cine" tint>
                    <Head eyebrow="Potrivire" title="Pentru cine e" />
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7">
                            <h3 className="font-display text-lg font-bold uppercase text-[var(--text-primary)]">Antrenament funcțional, dacă</h3>
                            <ul className="mt-5 space-y-3">
                                {FOR_FUNCTIONAL.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                                        <span className="mt-[0.6em] h-px w-4 shrink-0 bg-[#FF6A2B]" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-sm font-semibold leading-relaxed text-[var(--text-primary)] md:text-base">
                                Nu trebuie să fii deja în formă. Începem de unde ești.
                            </p>
                        </div>
                        <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7">
                            <h3 className="font-display text-lg font-bold uppercase text-[var(--text-primary)]">Kinetoterapie, dacă</h3>
                            <ul className="mt-5 space-y-3">
                                {FOR_KINETO.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                                        <span className="mt-[0.6em] h-px w-4 shrink-0 bg-[#FF6A2B]" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <div className="mt-5 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7">
                        <h3 className="font-display text-lg font-bold uppercase text-[var(--text-primary)]">Ce nu promitem</h3>
                        <ul className="mt-5 space-y-3">
                            {NOT_PROMISED.map((item) => (
                                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                                    <span className="mt-[0.6em] h-px w-4 shrink-0 bg-[var(--text-muted)]" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </Block>

                {/* PRIMA ȘEDINȚĂ */}
                <Block id="prima-sedinta">
                    <div className="grid gap-10 md:grid-cols-2 md:gap-14">
                        <div>
                            <Head
                                eyebrow="Începutul"
                                title="Prima ședință"
                                sub="Începe cu evaluarea: completezi formularul, îți luăm măsurătorile și vorbim despre obiectivul tău și despre ce te limitează. De aici pleacă planul."
                            />
                        </div>
                        <DetailList title="Detalii" rows={FIRST_SESSION_DETAILS} tint />
                    </div>
                </Block>

                {/* PAS CU PAS */}
                <Block id="pasi" tint>
                    <Head eyebrow="Cum decurge" title="Pas cu pas" />
                    <ol className="max-w-3xl">
                        {STEPS.map((s, i) => (
                            <li key={s.title} className="relative flex gap-5 pb-10 last:pb-0 md:gap-8">
                                {i < STEPS.length - 1 && (
                                    <span className="absolute bottom-0 left-[1.6rem] top-14 w-px bg-[var(--border-subtle)] md:left-[2.1rem]" aria-hidden="true" />
                                )}
                                <span
                                    className="w-[3.2rem] shrink-0 font-display text-4xl font-bold leading-none md:w-[4.2rem] md:text-5xl"
                                    style={{ color: 'transparent', WebkitTextStroke: '1px rgba(255, 106, 43, 0.75)' }}
                                    aria-hidden="true"
                                >
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <div className="pt-1">
                                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)] md:text-xl">{s.title}</h3>
                                    <div className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">{s.text}</div>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-10 max-w-3xl border-t border-[var(--border-subtle)] pt-6 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                        La kinetoterapie pașii sunt aceiași, fără planul de nutriție, iar ședințele le ții cu kinetoterapeutul.
                    </p>
                </Block>

                {/* PREȚ */}
                <Block id="pret">
                    <Head eyebrow="Preț" title="Cât costă" />
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="rounded-[18px] border border-[#FF6A2B]/40 bg-[var(--bg-secondary)] p-7">
                            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Antrenament funcțional</p>
                            <div className="mt-5 flex items-baseline gap-3">
                                <span className="font-display text-5xl font-bold leading-none text-[var(--text-primary)]">120</span>
                                <span className="text-base text-[var(--text-secondary)]">lei, ședința de o oră</span>
                            </div>
                            <div className="mt-5 flex items-baseline gap-3 border-t border-[var(--border-subtle)] pt-5">
                                <span className="font-display text-5xl font-bold leading-none text-[var(--accent-primary)]">100</span>
                                <span className="text-base text-[var(--text-secondary)]">lei ședința, de la a cincea din lună</span>
                            </div>
                        </div>
                        <DetailList title="Restul prețurilor" rows={PRICE_DETAILS} tint />
                    </div>
                </Block>

                {/* UNDE */}
                <Block id="unde" tint>
                    <Head eyebrow="Unde" title="La Ramada, în Oradea" />
                    <div className="grid gap-5 md:grid-cols-2">
                        <a
                            href="https://maps.google.com/?q=Hotel+Ramada+Oradea"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-4 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7 transition-colors hover:border-[#FF6A2B]"
                        >
                            <MapPin size={22} className="mt-0.5 shrink-0 text-[var(--accent-primary)]" />
                            <span>
                                <span className="block font-display text-lg font-bold uppercase text-[var(--text-primary)]">Hotel Ramada</span>
                                <span className="mt-1 block text-sm text-[var(--text-secondary)]">Calea Aradului nr. 9, Oradea</span>
                                <span className="mt-3 block font-mono text-[12px] uppercase tracking-[0.16em] text-[var(--accent-primary)]">Deschide harta</span>
                            </span>
                        </a>
                        <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7">
                            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Program</p>
                            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                                Doar cu programare. Stabilim ora pe WhatsApp.
                            </p>
                            <div className="mt-3">
                                <Todo>zilele și orele, după ce le confirmi</Todo>
                            </div>
                        </div>
                    </div>
                </Block>

                {/* CTA FINAL */}
                <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 md:py-28">
                    <div className="mx-auto max-w-5xl px-6 lg:px-10">
                        <div
                            className="rounded-[28px] border border-[#FF6A2B]/35 px-5 py-12 text-center min-[414px]:px-8 min-[414px]:py-14 md:px-16 md:py-20"
                            style={{ background: 'radial-gradient(120% 90% at 50% 0%, rgba(255, 106, 43, 0.22) 0%, rgba(255, 106, 43, 0) 58%), #1B1714' }}
                        >
                            <h2 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight text-[var(--text-primary)] md:text-5xl">
                                Scrie-ne și stabilim
                                <br />
                                prima ședință
                            </h2>
                            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                                Spune-ne ce vrei să obții sau ce te doare și când poți veni.
                            </p>
                            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                                <a href={waBoth} target="_blank" rel="noopener noreferrer" className={BTN_ACCENT}>
                                    <MessageCircle size={17} className="shrink-0" />
                                    Scrie-ne pe WhatsApp
                                    <ArrowRight size={17} className={BTN_ARROW} />
                                </a>
                                <a
                                    href={phoneHref}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] px-7 py-4 text-sm font-bold text-[var(--text-primary)] transition-colors duration-150 hover:border-[#FF6A2B]"
                                >
                                    <Phone size={16} /> {BRAND.phone}
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <Footer />
        </>
    );
};
