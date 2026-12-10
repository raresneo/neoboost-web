import React, { useEffect, useRef, useState } from 'react';

/**
 * Rareș în costumul EMS, rotit 360 de grade pe măsură ce vizitatorul dă scroll.
 *
 * Nu e 3D: sunt 48 de cadre (unul la 7,5 grade) scoase dintr-un clip GENERAT pornind de la patru
 * fotografii reale (față, cele două profiluri, spate). Clipul e deci o reconstituire, nu o filmare.
 *
 * Cum iese fluid:
 * - cadrele se desenează pe un canvas, iar între două cadre vecine se face amestec după fracțiunea
 *   de scroll, deci nu există salt de la un cadru la altul;
 * - poziția de scroll e netezită (se apropie treptat de țintă), deci rotirea nu smucește.
 *
 * Electrozii nu sunt așezați pe fiecare cadru. Fiecare are o poziție fixă pe corp (stânga/dreapta,
 * față/spate, înălțime) și e proiectat pe ecran după unghiul curent; se stinge când trece pe partea
 * care nu se vede.
 *
 * Cadrele stau în /public/turn48 (01.webp ... 48.webp la 600x1200 și 01-360.webp ... la 360x720).
 * Dacă primul cadru nu se încarcă, scena nu se afișează deloc.
 */
const FRAMES = 48;
const DIR = '/turn48';
const TAU = Math.PI * 2;

/** Centrul corpului pe orizontală, în procente din lățimea cadrului, pentru fiecare cadru. */
const CX = [
    49.3, 49.6, 49.9, 50.2, 50.4, 50.6, 50.9, 51.2, 51.7, 52.2, 52.5, 52.7,
    53.0, 52.9, 52.6, 52.2, 51.6, 50.9, 50.3, 50.2, 50.3, 50.4, 50.3, 50.0,
    49.7, 49.7, 49.7, 49.6, 49.4, 49.1, 48.8, 48.2, 47.6, 47.1, 46.8, 46.7,
    46.8, 46.9, 46.8, 46.4, 46.0, 45.8, 45.9, 46.4, 47.1, 47.7, 48.3, 48.9,
];

/**
 * Electrozi pe corp: [lateral, adâncime, înălțime, normalăLateral, normalăAdâncime].
 * lateral și adâncime sunt în procente din lățimea cadrului (lateral + = stânga lui, adâncime + = față),
 * înălțimea în procente din înălțimea cadrului.
 */
const ELECTRODES: Array<[number, number, number, number, number]> = [
    [11, 9, 24, 0.3, 1],
    [-11, 9, 24, -0.3, 1],
    [6, 8, 38, 0.2, 1],
    [-6, 8, 38, -0.2, 1],
    [22, 0, 29, 1, 0.15],
    [-22, 0, 29, -1, 0.15],
    [8, -9, 24, 0.3, -1],
    [-8, -9, 24, -0.3, -1],
    [7, -8, 34, 0.2, -1],
    [-7, -8, 34, -0.2, -1],
    [6, -10, 52, 0.2, -1],
    [-6, -10, 52, -0.2, -1],
];

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const CSS_TEXT = `
.nb-turn-track { position: relative; height: 320vh; }
.nb-turn-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.nb-turn-frame { position: relative; height: 92%; aspect-ratio: 1 / 2; max-width: 100%;
  -webkit-mask-image: radial-gradient(ellipse 70% 56% at 50% 48%, #000 58%, transparent 100%);
  mask-image: radial-gradient(ellipse 70% 56% at 50% 48%, #000 58%, transparent 100%); }
.nb-turn-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.nb-turn-dot { position: absolute; left: 0; top: 0; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: var(--accent-primary); opacity: 0; pointer-events: none; will-change: left, opacity; }
.nb-turn-dot::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; border: 1.5px solid var(--accent-primary); animation: nbTurnPulse 1.6s ease-out infinite; animation-delay: inherit; }
.nb-turn-bar { position: absolute; left: 50%; bottom: 28px; width: 160px; height: 2px; margin-left: -80px; background: rgba(250, 250, 250, 0.16); }
.nb-turn-bar > i { display: block; height: 100%; width: 100%; background: var(--accent-primary); transform-origin: 0 50%; }
@keyframes nbTurnPulse { 0% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(3.4); opacity: 0; } }
@media (max-width: 767px) { .nb-turn-track { height: 260vh; } .nb-turn-frame { height: 86%; } .nb-turn-dot { width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; } }
@media (prefers-reduced-motion: reduce) { .nb-turn-dot::after { animation: none; opacity: 0; } }
`;

export const TurnScene: React.FC = () => {
    const trackRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const barRef = useRef<HTMLElement>(null);
    const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const track = trackRef.current;
        const canvas = canvasRef.current;
        if (!track || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const small = window.innerWidth < 768;
        const suffix = small ? '-360' : '';
        canvas.width = small ? 360 : 600;
        canvas.height = small ? 720 : 1200;

        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const images: Array<HTMLImageElement | null> = new Array(FRAMES).fill(null);
        const ready: boolean[] = new Array(FRAMES).fill(false);
        let disposed = false;
        let started = false;
        let raf = 0;
        let target = 0;
        let current = 0;
        let lastKey = '';

        const nearestReady = (i: number): number => {
            for (let d = 0; d < FRAMES; d++) {
                const a = (i - d + FRAMES) % FRAMES;
                if (ready[a]) return a;
                const b = (i + d) % FRAMES;
                if (ready[b]) return b;
            }
            return -1;
        };

        const draw = () => {
            const f = current * FRAMES;
            const base = Math.floor(f);
            const frac = f - base;
            const a = base % FRAMES;
            const b = (base + 1) % FRAMES;

            const ia = ready[a] ? a : nearestReady(a);
            if (ia >= 0) {
                const mix = ready[a] && ready[b] ? Math.round(frac * 24) : 0;
                const key = `${ia}:${b}:${mix}`;
                if (key !== lastKey) {
                    lastKey = key;
                    ctx.globalAlpha = 1;
                    ctx.drawImage(images[ia] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
                    if (mix > 0) {
                        ctx.globalAlpha = mix / 24;
                        ctx.drawImage(images[b] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
                        ctx.globalAlpha = 1;
                    }
                }
            }

            // Electrozii: proiecție după unghiul curent.
            const theta = current * TAU;
            const cos = Math.cos(theta);
            const sin = Math.sin(theta);
            const cx = CX[a] + (CX[b] - CX[a]) * frac;
            for (let k = 0; k < ELECTRODES.length; k++) {
                const el = dotRefs.current[k];
                if (!el) continue;
                const [px, pz, y, nx, nz] = ELECTRODES[k];
                const len = Math.sqrt(nx * nx + nz * nz);
                const facing = (nz * cos + nx * sin) / len;
                const alpha = clamp01((facing - 0.25) / 0.35);
                el.style.opacity = alpha.toFixed(2);
                if (alpha > 0) {
                    el.style.left = `${(cx + px * cos - pz * sin).toFixed(2)}%`;
                    el.style.top = `${y}%`;
                }
            }

            if (barRef.current) barRef.current.style.transform = `scaleX(${current.toFixed(4)})`;
        };

        const tick = () => {
            raf = 0;
            const diff = target - current;
            if (reduce || Math.abs(diff) < 0.0004) {
                current = target;
            } else {
                current += diff * 0.16;
            }
            draw();
            if (current !== target) raf = requestAnimationFrame(tick);
        };
        const kick = () => {
            if (!raf) raf = requestAnimationFrame(tick);
        };

        const measure = () => {
            const rect = track.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const span = rect.height - vh;
            target = span > 0 ? clamp01(-rect.top / span) : 0;
            kick();
        };

        const load = (i: number) => {
            if (images[i]) return;
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
                if (disposed) return;
                ready[i] = true;
                lastKey = '';
                kick();
            };
            if (i === 0) img.onerror = () => { if (!disposed) setFailed(true); };
            img.src = `${DIR}/${pad(i + 1)}${suffix}.webp`;
            images[i] = img;
        };

        const start = () => {
            if (started) return;
            started = true;
            // Întâi un cadru din patru, ca rotirea să fie completă repede, apoi restul.
            for (let i = 0; i < FRAMES; i += 4) load(i);
            for (let i = 0; i < FRAMES; i++) load(i);
        };

        let io: IntersectionObserver | null = null;
        if (typeof IntersectionObserver !== 'undefined') {
            io = new IntersectionObserver(
                (entries) => {
                    if (entries[0].isIntersecting) {
                        start();
                        measure();
                    }
                },
                { rootMargin: '150% 0px' }
            );
            io.observe(track);
        } else {
            start();
        }

        window.addEventListener('scroll', measure, { passive: true });
        window.addEventListener('resize', measure, { passive: true });
        measure();
        return () => {
            disposed = true;
            if (io) io.disconnect();
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener('scroll', measure);
            window.removeEventListener('resize', measure);
        };
    }, []);

    if (failed) return null;

    return (
        <div ref={trackRef} className="nb-turn-track" aria-hidden="true">
            <style>{CSS_TEXT}</style>
            <div className="nb-turn-stage">
                <div className="nb-turn-frame">
                    <canvas ref={canvasRef} className="nb-turn-canvas" />
                    {ELECTRODES.map((_, k) => (
                        <span
                            key={k}
                            ref={(el) => { dotRefs.current[k] = el; }}
                            className="nb-turn-dot"
                            style={{ animationDelay: `${(k % 4) * 0.22}s` }}
                        />
                    ))}
                </div>
                <div className="nb-turn-bar">
                    <i ref={barRef} style={{ transform: 'scaleX(0)' }} />
                </div>
            </div>
        </div>
    );
};
