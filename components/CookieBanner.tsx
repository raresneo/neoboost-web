import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

/**
 * Bannerul de cookie-uri.
 *
 * Stă ca un card deasupra barei de navigare de jos (pe telefon și tabletă), nu peste ea.
 * Înainte era o bandă pe toată lățimea, lipită de marginea de jos: acoperea butonul „Rezervă”
 * pentru orice vizitator nou, până apăsa pe Acceptă. Textul și cheia din localStorage sunt aceleași.
 */
export const CookieBanner: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('neoboost_cookie_consent');
        if (consent) return;
        const timer = setTimeout(() => setIsVisible(true), 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleAccept = () => {
        localStorage.setItem('neoboost_cookie_consent', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div
            role="region"
            aria-label="Cookie-uri"
            className="animate-fade-in-up fixed inset-x-3 bottom-[calc(6rem_+_env(safe-area-inset-bottom))] z-[200] mx-auto flex max-w-xl items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 shadow-[var(--shadow-lg)] xl:bottom-6"
        >
            <p className="flex-1 text-[13px] leading-snug text-[var(--text-secondary)]">
                Folosim cookie-uri pentru a îmbunătăți experiența ta pe site-ul NeoBoost. Continuarea navigării implică acceptarea{' '}
                <Link to="/legal/cookies" className="font-semibold text-[var(--text-primary)] underline underline-offset-2">
                    politicii noastre
                </Link>
                .
            </p>
            <button
                type="button"
                onClick={handleAccept}
                className="shrink-0 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white transition-transform duration-150 active:scale-95"
            >
                Acceptă
            </button>
        </div>
    );
};
