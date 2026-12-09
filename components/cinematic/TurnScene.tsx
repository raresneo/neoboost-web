import React, { useEffect, useRef, useState } from 'react';

/**
 * Rareș în costumul EMS, rotit 360 de grade pe măsură ce vizitatorul dă scroll.
 *
 * Nu e 3D și nu e video: sunt 16 cadre la 22,5 grade unul de altul, puse unul peste altul.
 * Scrollul alege cadrul. Peste cadrul activ pulsează, în culoarea de accent, punctele de pe
 * electrozii care se văd din unghiul acela.
 *
 * Cadrele impare (01, 03, ... 15) sunt fotografiile primite de la Rareș, la 45 de grade una de alta.
 * Cadrele pare (02, 04, ... 16) sunt GENERATE din cele două fotografii vecine, ca rotirea să aibă
 * pași mai mici. Sigla de pe piept nu e redată corect în ele.
 *
 * Cadrele stau în /public/turn (01.webp ... 16.webp la 900x1200 și 01-540.webp ... la 540x720).
 * Dacă primul cadru nu se încarcă, scena nu se afișează deloc.
 *
 * Pozițiile electrozilor sunt procente din cadru (x, y), citite de mână de pe fiecare cadru.
 */
const FRAMES = 16;

const ELECTRODES: Array<Array<[number, number]>> = [
    [[43.5, 28.6], [57.7, 28.6], [35.8, 33.4], [65.4, 33.4], [45.3, 38.1], [55.3, 38.1]],
    [[41.5, 28.3], [51.0, 27.9], [61.0, 33.3], [41.5, 42.9], [48.2, 42.9]],
    [[42.9, 28.6], [53.6, 29.2], [61.3, 33.4], [44.1, 38.7], [52.4, 38.7]],
    [[45.0, 27.9], [53.9, 33.3], [38.9, 42.5], [42.8, 42.9]],
    [[42.3, 29.2], [57.5, 32.8], [42.3, 39.3]],
    [[51.2, 27.9], [59.5, 28.3], [41.7, 32.9], [51.2, 35.4], [58.4, 35.4], [50.6, 43.3]],
    [[45.8, 28.0], [56.5, 28.0], [37.0, 32.8], [65.5, 33.4], [45.8, 34.0], [55.9, 34.0], [47.0, 41.1], [54.7, 41.1]],
    [[48.4, 27.9], [59.6, 27.9], [38.4, 33.3], [65.1, 33.3], [49.5, 35.4], [58.5, 35.4], [49.0, 43.3], [57.3, 43.3]],
    [[43.5, 28.0], [55.9, 28.0], [34.6, 33.4], [66.0, 33.4], [44.1, 34.0], [55.3, 34.0], [45.3, 41.1], [54.7, 41.1]],
    [[39.6, 27.9], [51.4, 27.9], [33.5, 33.8], [62.0, 33.3], [40.8, 34.2], [50.8, 34.2], [41.9, 43.3], [50.2, 43.3]],
    [[41.7, 28.0], [53.0, 28.0], [35.2, 33.4], [63.7, 33.4], [42.9, 34.0], [53.0, 34.0], [44.1, 41.1], [52.4, 41.1]],
    [[36.8, 28.3], [42.9, 27.9], [51.3, 32.1], [36.8, 35.0], [42.9, 35.0], [39.6, 43.3], [44.6, 43.3]],
    [[39.3, 32.8], [53.6, 29.2], [53.6, 38.7]],
    [[50.6, 27.9], [41.1, 33.3], [52.8, 42.5], [56.7, 41.7]],
    [[45.3, 29.2], [57.7, 28.6], [35.8, 33.4], [64.0, 32.8], [47.6, 38.7], [56.5, 38.7]],
    [[46.1, 27.9], [56.2, 27.9], [36.1, 32.1], [60.1, 34.2], [48.9, 42.5], [55.1, 42.1]],
];

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const frameSrc = (i: number) => `/turn/${pad(i + 1)}.webp`;
const frameSet = (i: number) => `/turn/${pad(i + 1)}-540.webp 540w, /turn/${pad(i + 1)}.webp 900w`;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const CSS_TEXT = `
.nb-turn-track { position: relative; height: 300vh; }
.nb-turn-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.nb-turn-frame { position: relative; height: 88%; aspect-ratio: 3 / 4; max-width: 100%;
  -webkit-mask-image: radial-gradient(ellipse 62% 60% at 50% 50%, #000 62%, transparent 100%);
  mask-image: radial-gradient(ellipse 62% 60% at 50% 50%, #000 62%, transparent 100%); }
.nb-turn-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 140ms linear; }
.nb-turn-img[data-on='1'] { opacity: 1; }
.nb-turn-dots { position: absolute; inset: 0; opacity: 0; transition: opacity 140ms linear; pointer-events: none; }
.nb-turn-dots[data-on='1'] { opacity: 1; }
.nb-turn-dot { position: absolute; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: var(--accent-primary); }
.nb-turn-dot::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; border: 1.5px solid var(--accent-primary); animation: nbTurnPulse 1.6s ease-out infinite; animation-delay: inherit; }
.nb-turn-bar { position: absolute; left: 50%; bottom: 28px; width: 160px; height: 2px; margin-left: -80px; background: rgba(250, 250, 250, 0.16); }
.nb-turn-bar > i { display: block; height: 100%; width: 100%; background: var(--accent-primary); transform-origin: 0 50%; }
@keyframes nbTurnPulse { 0% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(3.4); opacity: 0; } }
@media (max-width: 767px) { .nb-turn-track { height: 240vh; } .nb-turn-frame { height: 78%; } }
@media (prefers-reduced-motion: reduce) { .nb-turn-dot::after { animation: none; opacity: 0; } .nb-turn-img, .nb-turn-dots { transition: none; } }
`;

export const TurnScene: React.FC = () => {
    const trackRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLElement>(null);
    const [frame, setFrame] = useState(0);
    const [armed, setArmed] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        let raf = 0;
        let visible = typeof IntersectionObserver === 'undefined';

        const update = () => {
            raf = 0;
            const rect = track.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const span = rect.height - vh;
            const p = span > 0 ? clamp01(-rect.top / span) : 0;
            // 0 și 1 dau amândouă cadrul din față: o rotire completă.
            setFrame(Math.round(p * FRAMES) % FRAMES);
            if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        };
        const request = () => {
            if (visible && !raf) raf = requestAnimationFrame(update);
        };

        let io: IntersectionObserver | null = null;
        if (typeof IntersectionObserver !== 'undefined') {
            io = new IntersectionObserver(
                (entries) => {
                    visible = entries[0].isIntersecting;
                    if (visible) {
                        setArmed(true);
                        update();
                    }
                },
                { rootMargin: '100% 0px' }
            );
            io.observe(track);
        } else {
            setArmed(true);
        }

        window.addEventListener('scroll', request, { passive: true });
        window.addEventListener('resize', request, { passive: true });
        update();
        return () => {
            if (io) io.disconnect();
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener('scroll', request);
            window.removeEventListener('resize', request);
        };
    }, []);

    if (failed) return null;

    return (
        <div ref={trackRef} className="nb-turn-track" aria-hidden="true">
            <style>{CSS_TEXT}</style>
            <div className="nb-turn-stage">
                <div className="nb-turn-frame">
                    {Array.from({ length: FRAMES }, (_, i) =>
                        i === 0 || armed ? (
                            <img
                                key={i}
                                className="nb-turn-img"
                                data-on={frame === i ? '1' : '0'}
                                src={frameSrc(i)}
                                srcSet={frameSet(i)}
                                sizes="(max-width: 767px) 90vw, 66vh"
                                alt=""
                                loading={i === 0 ? 'lazy' : 'eager'}
                                decoding="async"
                                onError={i === 0 ? () => setFailed(true) : undefined}
                            />
                        ) : null
                    )}
                    {ELECTRODES.map((dots, i) => (
                        <div key={i} className="nb-turn-dots" data-on={frame === i ? '1' : '0'}>
                            {dots.map(([x, y], k) => (
                                <span
                                    key={k}
                                    className="nb-turn-dot"
                                    style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(k % 4) * 0.22}s` }}
                                />
                            ))}
                        </div>
                    ))}
                </div>
                <div className="nb-turn-bar">
                    <i ref={barRef} style={{ transform: 'scaleX(0)' }} />
                </div>
            </div>
        </div>
    );
};
