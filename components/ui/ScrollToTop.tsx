import React, { useState, useEffect } from 'react';
import { ArrowDown } from 'lucide-react';

// --- Scroll to Top Button Component ---
export const ScrollToTop = () => {
    const [isVisible, setIsVisible] = useState(false);
    useEffect(() => {
        const toggle = () => setIsVisible(window.scrollY > 500);
        window.addEventListener('scroll', toggle);
        return () => window.removeEventListener('scroll', toggle);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <button
            onClick={scrollToTop}
            className={`fixed bottom-32 right-6 z-[90] p-4 bg-[#C6FF3D] text-black rounded-full transition-all duration-500 hover:brightness-110 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}
        >
            <ArrowDown size={20} className="rotate-180" />
        </button>
    );
};
