import React, { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';

import { CinematicHero } from '../components/cinematic/CinematicHero';
import { PhotoScene } from '../components/cinematic/PhotoScene';
import { TurnScene } from '../components/cinematic/TurnScene';
import { Benefits, Comparison, Locations, Faq, FinalCta, StatsMarquee } from '../components/home';
import { SessionJourney, Results, FunctionalKineto } from '../components/home/Journey';
import { EmsHistory } from '../components/home/EmsHistory';
import { PricingSection } from '../components/home/PricingSection';
import { Footer } from '../components/Footer';

/**
 * Pozele de pe home în variante mai înguste, făcute la build din fișierele din /public
 * (vite.config.ts, RESPONSIVE_IMAGES: lățimile de acolo și de aici trebuie să rămână aceleași).
 *
 * Cadrul scenei are 86vw pe telefon și cel mult 1040 px pe desktop, iar poza e mărită în el de 1,14 până la 1,32 ori.
 * Pe telefon cerem cam 70vw: un iPhone (3x) primește varianta de 960 px, adică cel puțin 2 pixeli de poză
 * pe fiecare punct de ecran și la zoomul maxim. Desktopul primește originalul.
 */
const SCENE_SIZES = '(max-width: 767px) 70vw, (max-width: 1210px) 114vw, 1373px';
const SCENE_ONE_SET = '/opt/DSC00870-720.webp 720w, /opt/DSC00870-960.webp 960w, /opt/DSC00870-1280.webp 1280w, /DSC00870.webp 1920w';
const SCENE_TWO_SET = '/opt/DSC08856-720.webp 720w, /opt/DSC08856-960.webp 960w, /DSC08856.webp 1400w';
/** Poza din scena 4 a hero-ului stă într-un cadru de cel mult 380 px lățime: 760 px ajung (originalul are 1100). */
const HERO_PHOTO = '/opt/hero-ems-760.webp';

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
 * Home: hero, apoi secțiunile, cu Rareș în costum rotindu-se în fundal la scroll (TurnScene).
 * Între secțiuni, două scene foto cu poze reale (PhotoScene).
 * Traseul ședinței, rezultatele și istoria EMS sunt readuse din varianta din mai 2026 a paginii
 * (components/home/Journey.tsx și EmsHistory.tsx).
 * Blocul FunctionalKineto arată antrenamentul funcțional; kinetoterapia apare doar cu SHOW_KINETO pe true (lib/flags.ts).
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
            <CinematicHero onOpenBooking={onOpenBooking} photo={HERO_PHOTO} />
            <div className="relative z-10">
                <StatsMarquee />
                {/* Rareș în costum, rotit 360 la scroll, în spatele secțiunilor. Cadrele: /public/turnbg.
                    Fără ele fundalul nu se afișează (vezi TurnScene). */}
                <TurnScene />
                <Benefits />
                {/* Cuvintele sunt cele din scena 4 a hero-ului, decorative. Pozele: reale, din /public.
                    Scena 1: clientă în costum EMS și antrenor, 1 la 1 (1920x2880). Poza e din sala
                    luminoasă cu geamuri, nu de la Ramada: acolo nu există una luminoasă la rezoluție bună. */}
                <PhotoScene
                    src="/DSC00870.webp"
                    srcSet={SCENE_ONE_SET}
                    sizes={SCENE_SIZES}
                    top="Wireless."
                    bottom="1 la 1."
                    focus="50% 60%"
                />
                <Comparison />
                {/* Înlocuiește cele 4 carduri „Prima ta ședință, pas cu pas” cu traseul complet, în 5 pași. */}
                <SessionJourney onOpenBooking={onOpenBooking} />
                <Results />
                <EmsHistory />
                <FunctionalKineto />
                <PricingSection onOpenBooking={onOpenBooking} />
                {/* Scena 2: antrenament EMS în sala Ramada (1400x1750). */}
                <PhotoScene src="/DSC08856.webp" srcSet={SCENE_TWO_SET} sizes={SCENE_SIZES} top="În Oradea." focus="50% 46%" />
                <Locations onOpenLocation={onOpenLocation} />
                <Faq />
                <FinalCta onOpenBooking={onOpenBooking} />
                <Footer />
            </div>
        </main>
    );
};
