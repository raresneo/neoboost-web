/**
 * Secțiuni readuse pe home din varianta din mai 2026, refăcute ușor (fără framer-motion, fără video încorporat):
 *  - SessionJourney: cum decurge o ședință, în 5 pași. Textele sunt cele din components/sections/TrialRoadmap.tsx.
 *  - Results: rezultatele clienților, din RICH_TRANSFORMATIONS (constants.tsx).
 *  - FunctionalKineto: antrenament funcțional (și kinetoterapie, doar cu SHOW_KINETO pe true), cu trimitere la pagina lor.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { RICH_TRANSFORMATIONS } from '../../constants';
import { SHOW_KINETO } from '../../lib/flags';
import { Section, Heading, PrimaryCta, WhatsappCta } from './index';

/* ------------------------------------------------------------------ */
/*  Cum decurge o ședință                                              */
/* ------------------------------------------------------------------ */

type SessionStep = {
    title: string;
    text: string;
    points: string[];
    note?: string;
    link?: { label: string; to: string };
    quote?: { text: string; name: string };
};

const SESSION_STEPS: SessionStep[] = [
    {
        title: 'Discuție & Obiective',
        text: 'Totul începe cu o strângere de mână și o cafea (sau apă). Vrem să te cunoaștem și să îți înțelegem nevoile.',
        points: ['Discutăm istoricul sportiv', 'Stabilim obiective clare (slăbire, tonifiere)', 'Explicăm tehnologia pe înțelesul tău'],
        link: { label: 'Citește: Motivație vs. Disciplină', to: '/articol/motivatie-neurostiinta-obiective' },
    },
    {
        title: 'Echipare & Pregătire',
        text: 'Primești echipamentul nostru special pe sub costum. Totul este steril, privat și pregătit doar pentru tine.',
        points: ['Vestiar privat & igienă maximă', 'Costum DrySuit Wireless (Fără Apă)', 'Calibrare personalizată a impulsurilor'],
        note: 'Echiparea durează sub 2 minute',
    },
    {
        title: 'Antrenament Activ',
        text: 'Partea distractivă! Trecem prin exerciții simple, ghidate, adaptate nivelului tău. Simți cum lucrează tot corpul.',
        points: ['Exerciții simple, impact zero pe articulații', 'Corectare posturală în timp real', 'Activare musculară 90% din prima secundă'],
        link: { label: 'Citește: EMS + HIIT: Combinația Perfectă', to: '/articol/ems-vs-hiit-science' },
        quote: {
            text: 'Sincer, nici nu-ți dai seama cât e de intens decât la final. Începe relaxat, pare simplu, dar crește progresiv... și te duce exact acolo unde ai nevoie.',
            name: 'Bortiș Mădălina',
        },
    },
    {
        title: 'Relaxare & Masaj',
        text: 'După efort, urmează răsplata. 5-10 minute de masaj prin impulsuri sau drenaj limfatic direct din costum.',
        points: ['Eliminarea acidului lactic', 'Relaxare musculară profundă', 'Senzație de bine imediată'],
        quote: {
            text: 'Masajul de după antrenament este exact recompensa pe care simt că o merit după un antrenament intens și eficient.',
            name: 'Anca M.',
        },
    },
    {
        title: 'Plan & Concluzii',
        text: 'Discutăm cum te-ai simțit, analizăm energia post-antrenament și stabilim planul pentru următoarea etapă.',
        points: ['Feedback imediat', 'Recomandare pachet personalizat', 'Stabilirea orarului săptămânal'],
        note: 'Antrenorii colaborează pentru a crea planuri personalizate adaptate obiectivelor tale specifice.',
    },
];

export const SessionJourney: React.FC<{ onOpenBooking: () => void }> = ({ onOpenBooking }) => (
    <Section id="metoda">
        <Heading
            eyebrow="Pas cu pas"
            title={<>Cum decurge o ședință<br />de 30 de minute</>}
            sub="De la prima intrare în studio până la senzația de după antrenament. Totul este gândit pentru a fi simplu, eficient și adaptat ritmului tău."
        />
        <ol className="mx-auto max-w-4xl border-t border-[var(--border-subtle)]">
            {SESSION_STEPS.map((step, i) => (
                <li key={step.title} className="grid gap-3 border-b border-[var(--border-subtle)] py-8 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-4">
                        <span className="text-sm font-bold tabular-nums text-[var(--accent-primary)]">
                            {String(i + 1).padStart(2, '0')}
                        </span>
                        <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] md:text-2xl">{step.title}</h3>
                    </div>
                    <div className="md:col-span-8">
                        <p className="text-base leading-relaxed text-[var(--text-secondary)]">{step.text}</p>
                        <ul className="mt-4 space-y-2">
                            {step.points.map((point) => (
                                <li key={point} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                                    <Check size={16} className="mt-0.5 shrink-0 text-[var(--accent-primary)]" />
                                    {point}
                                </li>
                            ))}
                        </ul>
                        {step.note && <p className="mt-4 text-sm text-[var(--text-muted)]">{step.note}</p>}
                        {step.quote && (
                            <blockquote className="mt-5 border-l-2 border-[var(--accent-primary)] pl-4">
                                <p className="text-sm italic leading-relaxed text-[var(--text-secondary)]">„{step.quote.text}”</p>
                                <footer className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{step.quote.name}</footer>
                            </blockquote>
                        )}
                        {step.link && (
                            <Link
                                to={step.link.to}
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                            >
                                {step.link.label} <ArrowRight size={14} />
                            </Link>
                        )}
                    </div>
                </li>
            ))}
        </ol>
        <div className="mt-10 flex justify-center">
            <PrimaryCta onClick={onOpenBooking}>Programare Gratuită</PrimaryCta>
        </div>
    </Section>
);

/* ------------------------------------------------------------------ */
/*  Rezultate                                                          */
/* ------------------------------------------------------------------ */

/* Etichetele din date sunt în engleză; pe site le arătăm în română. */
const STAT_LABELS: Record<string, string> = {
    WEIGHT: 'Greutate',
    ABDOMEN: 'Abdomen',
    WAIST: 'Talie',
    METABOLISM: 'Metabolism',
    BACK: 'Spate',
    HIPS: 'Șolduri',
    ARMS: 'Brațe',
    'BODY FAT': 'Grăsime corporală',
    MUSCLE: 'Masă musculară',
};

/* Arătăm doar poveștile care au poza lor: două intrări din date refolosesc poza altui client. */
const RESULTS = RICH_TRANSFORMATIONS.filter(
    (item, index, all) => all.findIndex((other) => other.images.combined === item.images.combined) === index
);

const withUnit = (value: number, unit: string) => (unit.startsWith('/') ? `${value}${unit}` : `${value} ${unit}`);

export const Results: React.FC = () => (
    <Section id="rezultate" tint>
        <Heading
            eyebrow="Eficiență validată"
            title={<>Rezultate reale ale<br />clienților NeoBoost</>}
            sub="Clienții NeoBoost vin cu obiective diferite – de la slăbire și tonifiere, până la revenirea în formă după perioade mai sedentare. Mai jos sunt câteva exemple de transformări obținute cu ajutorul antrenamentelor EMS."
        />
        <div className="grid gap-5 md:grid-cols-2">
            {RESULTS.map((item) => (
                <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                >
                    <div className="aspect-[4/3] w-full bg-[var(--bg-tertiary)]">
                        <img
                            src={item.images.combined}
                            alt={`${item.name}: înainte și după`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="flex flex-1 flex-col p-6 md:p-7">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{item.name}</h3>
                            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                                {item.program} · {item.duration}
                            </span>
                        </div>
                        <p className="mt-3 text-sm italic leading-relaxed text-[var(--text-secondary)]">„{item.quote}”</p>
                        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border-subtle)] pt-5">
                            {item.stats.map((stat) => (
                                <div key={stat.label}>
                                    <dt className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                                        {STAT_LABELS[stat.label] || stat.label}
                                    </dt>
                                    <dd className="mt-0.5 text-sm text-[var(--text-secondary)]">
                                        {stat.start} → <span className="font-bold text-[var(--text-primary)]">{withUnit(stat.end, stat.unit)}</span>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </article>
            ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
            <Link
                to="/rezultate"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
            >
                Vezi toate rezultatele <ArrowRight size={14} />
            </Link>
            <a
                href="https://www.google.com/search?q=neoboost+oradea+recenzii"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
                Vezi toate recenziile Google <ArrowRight size={14} />
            </a>
        </div>
    </Section>
);

/* ------------------------------------------------------------------ */
/*  Antrenament funcțional și kinetoterapie                            */
/* ------------------------------------------------------------------ */

const FK_CARDS = [
    {
        title: 'Antrenament funcțional',
        text: 'Antrenament personal de 60 de minute, în sală, cu antrenor.',
        points: ['Evaluarea de la început', 'Planul tău', 'Reevaluarea la 30 de zile'],
        foot: '120 de lei ședința, 100 de lei de la a cincea din lună. Prima ședință e gratuită.',
    },
    {
        title: 'Kinetoterapie',
        text: 'Pentru când te doare ceva și vrei să revii la mișcare.',
        points: ['Dureri de spate și de ceafă de la statul la birou.', 'Revenire după operație la genunchi.', 'Prima ședință e evaluare.'],
        foot: '',
    },
];

/* Cardul de kinetoterapie apare doar cu SHOW_KINETO pe true (lib/flags.ts). */
const FK_VISIBLE = SHOW_KINETO ? FK_CARDS : FK_CARDS.slice(0, 1);

export const FunctionalKineto: React.FC = () => (
    <Section id="functional-kinetoterapie">
        <Heading
            eyebrow="În sală, la Ramada"
            title={SHOW_KINETO ? <>Antrenament funcțional<br />și kinetoterapie</> : <>Antrenament funcțional</>}
            sub={SHOW_KINETO ? 'În amândouă începem de unde ești.' : 'Începem de unde ești.'}
        />
        <div className={SHOW_KINETO ? 'grid gap-5 md:grid-cols-2' : 'mx-auto grid max-w-2xl gap-5'}>
            {FK_VISIBLE.map((card) => (
                <div
                    key={card.title}
                    className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-7"
                >
                    <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{card.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">{card.text}</p>
                    <ul className="mt-5 flex-1 space-y-2">
                        {card.points.map((point) => (
                            <li key={point} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                                <Check size={16} className="mt-0.5 shrink-0 text-[var(--accent-primary)]" />
                                {point}
                            </li>
                        ))}
                    </ul>
                    {card.foot && (
                        <p className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                            {card.foot}
                        </p>
                    )}
                </div>
            ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
                to="/antrenament-functional"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-7 py-4 text-sm font-bold uppercase tracking-wide text-[var(--on-accent)] transition-colors duration-150 hover:bg-[var(--accent-secondary)]"
            >
                Vezi pașii
                <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <WhatsappCta
                text={
                    SHOW_KINETO
                        ? 'Salut! Vreau detalii despre antrenamentul funcțional și kinetoterapie.'
                        : 'Salut! Vreau detalii despre antrenamentul funcțional.'
                }
            >
                Scrie-ne pe WhatsApp
            </WhatsappCta>
        </div>
    </Section>
);
