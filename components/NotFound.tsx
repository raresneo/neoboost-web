import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SEO } from './SEO';
import { Footer } from './Footer';

const LINKS = [
    { to: '/preturi', label: 'Prețuri și abonamente' },
    { to: '/programe', label: 'Programe' },
    { to: '/rezultate', label: 'Rezultate' },
    { to: '/science', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
];

/**
 * Pagina 404. Înainte, orice adresă greșită afișa prima pagină, iar Google vedea
 * același conținut pe URL-uri infinite. Acum adresa greșită spune că e greșită,
 * cere noindex și oferă drumul înapoi.
 */
export const NotFound: React.FC = () => (
    <main className="min-h-screen bg-[var(--bg-primary)] pt-24">
        <SEO
            title="Pagina nu a fost găsită"
            description="Pagina pe care o cauți nu există sau a fost mutată. Vezi prețurile, programele sau programează prima ședință EMS gratuită la NeoBoost Oradea."
            noindex
        />
        <section className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center md:py-32">
            <p className="mb-4 font-mono text-[12px] font-medium uppercase tracking-[0.35em] text-[var(--accent-primary)]">
                Eroare 404
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--text-primary)] md:text-6xl">
                Pagina asta nu există
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                Linkul e greșit sau pagina a fost mutată. Te ducem înapoi unde contează.
            </p>
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
                <Link
                    to="/programare"
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--accent-secondary)] active:translate-y-0"
                >
                    Rezervă ședința gratuită
                    <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                    to="/"
                    className="inline-flex items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-7 py-4 text-sm font-bold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]"
                >
                    Înapoi acasă
                </Link>
            </div>
            <nav aria-label="Pagini utile" className="mt-14">
                <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-semibold text-[var(--text-secondary)]">
                    {LINKS.map((item) => (
                        <li key={item.to}>
                            <Link to={item.to} className="transition-colors hover:text-[var(--accent-primary)]">
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </section>
        <Footer />
    </main>
);
