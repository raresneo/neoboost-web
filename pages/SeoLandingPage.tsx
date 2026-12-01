import React, { useEffect } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { ArrowRight, Check, ChevronDown, ChevronRight } from 'lucide-react';
import { findSeoPage } from '../lib/seo_pages';
import { FinalCta, Heading, HowItWorks, Locations, PrimaryCta, Section, WhatsappCta } from '../components/home';
import { PricingPlans } from '../components/home/PricingPlans';
import { Footer } from '../components/Footer';
import { NotFound } from '../components/NotFound';

type LayoutContext = {
    session: Session | null;
    onOpenBooking: () => void;
    onOpenLocation: (loc: any) => void;
};

/**
 * Pagină de aterizare pentru o căutare anume (ruta /:slug).
 *
 * Tot textul vine din lib/seo_pages.ts, câte o intrare cu conținut propriu pentru
 * fiecare pagină. Structura e aceeași peste tot, în sistemul vizual de pe prima pagină:
 * răspunsul direct sus, ideile principale, blocul potrivit intenției (abonamente,
 * locații sau pașii ședinței), întrebările frecvente și linkuri spre paginile înrudite.
 * Titlul, descrierea și datele structurate vin din seo/routes.ts.
 */
export const SeoLandingPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const ctx = useOutletContext<LayoutContext>();
    const page = findSeoPage(slug);

    useEffect(() => {
        if (page) window.scrollTo(0, 0);
    }, [page]);

    // Slug necunoscut: pagină 404 reală, nu redirect tăcut spre prima pagină.
    if (!page) return <NotFound />;

    const related = page.related
        .map((relatedSlug) => findSeoPage(relatedSlug))
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    const nextLinks = [page.more, ...related.map((entry) => ({ to: `/${entry.slug}`, label: entry.h1 }))];

    return (
        <main className="min-h-screen bg-[var(--bg-primary)] pt-24">
            {/* Răspunsul direct */}
            <Section>
                <nav
                    aria-label="Ești aici"
                    className="mb-8 flex flex-wrap items-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]"
                >
                    <Link to="/" className="transition-colors hover:text-[var(--text-primary)]">
                        Acasă
                    </Link>
                    <ChevronRight size={13} aria-hidden="true" />
                    <span aria-current="page" className="text-[var(--accent-primary)]">
                        {page.keyword}
                    </span>
                </nav>

                <div className="max-w-3xl">
                    <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--text-primary)] md:text-6xl">
                        {page.h1}
                    </h1>
                    <p className="mt-6 text-lg leading-relaxed text-[var(--text-secondary)] md:text-xl">{page.intro}</p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                        <PrimaryCta onClick={ctx?.onOpenBooking}>Rezervă ședința gratuită</PrimaryCta>
                        <WhatsappCta text={`Salut! Am citit pagina „${page.h1}” și vreau să programez prima ședință EMS gratuită.`}>
                            Scrie-ne pe WhatsApp
                        </WhatsappCta>
                    </div>
                </div>

                <ul className="mt-14 grid gap-4 sm:grid-cols-2">
                    {page.points.map((point) => (
                        <li
                            key={point}
                            className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 text-base leading-relaxed text-[var(--text-primary)]"
                        >
                            <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-[var(--success)]" />
                            <span>{point}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            {/* Blocul potrivit intenției căutării */}
            {page.intent === 'commercial' && (
                <Section tint>
                    <Heading
                        eyebrow="Abonamente"
                        title="Alege ritmul tău"
                        sub="Toate pachetele includ costumul EMS, plan alimentar personalizat și evaluare corporală. Prima ședință este gratuită."
                    />
                    <PricingPlans />
                    <p className="mt-10 text-center text-sm text-[var(--text-secondary)]">
                        Vrei toate detaliile?{' '}
                        <Link to="/preturi" className="font-semibold text-[var(--accent-primary)] underline-offset-4 hover:underline">
                            Vezi pagina de prețuri
                        </Link>
                    </p>
                </Section>
            )}
            {page.intent === 'local' && <Locations onOpenLocation={ctx?.onOpenLocation} />}
            {page.intent === 'informational' && <HowItWorks />}

            {/* Întrebări frecvente: <details> nativ, deci răspunsurile sunt în pagină și fără JavaScript */}
            <Section tint={page.intent !== 'commercial'}>
                <Heading eyebrow="Întrebări frecvente" title="Pe scurt, ce vrei să știi" />
                <div className="mx-auto max-w-3xl border-t border-[var(--border-subtle)]">
                    {page.faq.map((item, index) => (
                        <details key={item.q} open={index === 0} className="group border-b border-[var(--border-subtle)]">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                                <h3 className="font-display text-base font-bold text-[var(--text-primary)] md:text-lg">{item.q}</h3>
                                <ChevronDown
                                    size={20}
                                    aria-hidden="true"
                                    className="shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-open:rotate-180 group-open:text-[var(--accent-primary)]"
                                />
                            </summary>
                            <p className="pb-6 pr-8 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">{item.a}</p>
                        </details>
                    ))}
                </div>
            </Section>

            {/* Linkuri interne spre paginile înrudite */}
            <Section tint={page.intent === 'commercial'}>
                <Heading eyebrow="Mai departe" title="Citește și" />
                <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
                    {nextLinks.map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className="group flex items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 text-base font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]"
                        >
                            <span>{item.label}</span>
                            <ArrowRight
                                size={18}
                                aria-hidden="true"
                                className="shrink-0 text-[var(--accent-primary)] transition-transform duration-200 group-hover:translate-x-1"
                            />
                        </Link>
                    ))}
                </div>
            </Section>

            <FinalCta onOpenBooking={ctx?.onOpenBooking} />
            <Footer />
        </main>
    );
};
