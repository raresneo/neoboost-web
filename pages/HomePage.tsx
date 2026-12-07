import React, { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';

import { CinematicHero } from '../components/cinematic/CinematicHero';
import { PhotoScene } from '../components/cinematic/PhotoScene';
import { Benefits, Comparison, HowItWorks, Locations, Faq, FinalCta, StatsMarquee } from '../components/home';
import { PricingSection } from '../components/home/PricingSection';
import { Footer } from '../components/Footer';

/**
 * Intrarea secțiunilor (înclinare spre vizitator) e făcută în CSS cu animation-timeline: view(),
 * pe care Safari și Firefox nu îl au. Acolo o pornim cu IntersectionObserver: secțiunea primește
 * data-nb-in când intră pe ecran (vezi styles/cinematic.css). Atribut, nu clasă, ca React să nu îl
 * șteargă la re-randare.
 */
function useSectionReveal() {
    useEffect(() => {
        const root = document.getElementById('home');
        if (!root || typeof IntersectionObserver === 'undefined') return;
        if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'view()')) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const html = document.documentElement;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.setAttribute('data-nb-in', '');
                        io.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -6% 0px', threshold: 0.01 }
        );
        root.querySelectorAll('section:not(.nb-hero) > div').forEach((el) => io.observe(el));
        html.classList.add('nb-io');
        return () => {
            io.disconnect();
            html.classList.remove('nb-io');
        };
    }, []);
}

/**
 * Home cinematic: hero de 15 secunde peste o lume 3D care rămâne în spatele
 * întregii pagini. La scroll camera zboară înainte prin porți, iar secțiunile
 * (transparente pe home, vezi styles/cinematic.css) se înclină spre vizitator.
 * Între secțiuni, două scene foto cu poze reale (PhotoScene).
 */
export const HomePage = () => {
    const { onOpenBooking, onOpenLocation } = useOutletContext<{
        session: Session | null;
        onOpenBooking: () => void;
        onOpenLocation: (loc: any) => void;
    }>();
    useSectionReveal();

    return (
        <main id="home" className="nb-cinematic-home relative min-h-screen">
            <CinematicHero onOpenBooking={onOpenBooking} />
            <div className="relative z-10">
                <StatsMarquee />
                <Benefits />
                {/* Cuvintele sunt cele din scena 4 a hero-ului, decorative. Pozele: reale, din /public.
                    Scena 1: clientă în costum EMS și antrenor, 1 la 1 (1920x2880). Poza e din sala
                    luminoasă cu geamuri, nu de la Ramada: acolo nu există una luminoasă la rezoluție bună. */}
                <PhotoScene src="/DSC00870.webp" top="Wireless." bottom="1 la 1." focus="50% 60%" />
                <Comparison />
                <HowItWorks />
                <PricingSection onOpenBooking={onOpenBooking} />
                {/* Scena 2: antrenament EMS în sala Ramada (1400x1750). */}
                <PhotoScene src="/DSC08856.webp" top="În Oradea." focus="50% 46%" />
                <Locations onOpenLocation={onOpenLocation} />
                <Faq />
                <FinalCta onOpenBooking={onOpenBooking} />
                <Footer />
            </div>
        </main>
    );
};
