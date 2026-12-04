import React, { useEffect } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { MoveUpRight } from 'lucide-react';
import { BenefitArticlesSection } from '../components/sections/BenefitArticlesSection';
import { MuscleActivation } from "../components/visuals/MuscleActivation";

// --- Science Page Component ---
export const SciencePage: React.FC = () => {
    const location = useLocation();
    // Tema aleasă în Layout: logo-ul e alb, deci se inversează doar pe tema deschisă
    const ctx = useOutletContext<{ isLight?: boolean } | undefined>();
    useEffect(() => {
        window.scrollTo(0, 0);
        if (location.hash) {
            const id = location.hash.replace('#', '');
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }, 500);
        }
    }, [location]);

    return (
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-50">
            {/* Fixed Navigation Header */}
            <div className="fixed top-0 left-0 w-full z-50 bg-[var(--bg-primary)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] px-6 py-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <Link
                        to="/"
                        className="relative overflow-hidden flex items-center gap-3 text-blue-600 hover:text-black bg-blue-50 hover:bg-blue-100 transition-all px-6 py-3 rounded-lg border border-blue-100 font-bold text-xs uppercase tracking-[0.2em] group"
                    >
                        <span className="relative z-10 flex items-center gap-3">
                            <MoveUpRight size={16} className="rotate-[225deg] group-hover:-translate-x-1 group-hover:translate-y-1 transition-transform duration-300" />
                            ÎNAPOI LA SITE
                        </span>
                    </Link>
                </div>
                <div className="font-mono text-gray-400 text-[10px] md:text-xs font-bold tracking-[0.4em] uppercase hidden sm:block">
                    NEOBOOST / BLOG
                </div>
                <img src="/logo_white.webp" alt="NeoBoost" className={`w-8 h-8 object-contain ${ctx?.isLight ? 'invert' : ''}`} />
            </div>

            <main className="pt-20">
                {/* Titlul vizibil al paginii este H1-ul (același text ca în seo/routes.ts) */}
                <BenefitArticlesSection
                    className="!bg-transparent"
                    headingAs="h1"
                    eyebrow="Blog NeoBoost"
                    heading={<>Blog EMS: <span className="text-[var(--accent-primary)]">știință, mituri și rezultate</span></>}
                />
                <div className="mx-auto max-w-lg py-12 px-4">
                    <MuscleActivation />
                </div>
            </main>

            {/* Footer minimal for this page */}
            <div className="py-10 border-t border-[var(--border-subtle)] text-center">
                <p className="text-[var(--text-muted)] text-xs">© {new Date().getFullYear()} NeoBoost Oradea. Știință și cercetare.</p>
            </div>
        </div>
    );
};
