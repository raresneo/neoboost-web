import React, { useEffect, useRef, useState } from 'react';

/**
 * Rareș în costumul EMS, în FUNDALUL paginii de home: stă fix pe ecran, în spatele secțiunilor,
 * și se rotește pe măsură ce vizitatorul dă scroll (două rotiri complete de la capătul hero-ului
 * până la footer). Nu ocupă loc în pagină și nu are fundal propriu.
 *
 * Nu e 3D: sunt 48 de cadre (unul la 7,5 grade) scoase dintr-un clip GENERAT pornind de la patru
 * fotografii reale (față, cele două profiluri, spate). Silueta a fost decupată de pe fundal, deci
 * cadrele sunt transparente în jurul ei.
 *
 * Cum iese fluid:
 * - cadrele se desenează pe un canvas, iar între două cadre vecine se face amestec după fracțiunea
 *   de scroll, deci nu există salt de la un cadru la altul;
 * - poziția de scroll e netezită (se apropie treptat de țintă), deci rotirea nu smucește.
 *
 * Electrozii au o poziție fixă pe corp (stânga/dreapta, față/spate, înălțime) și sunt proiectați
 * pe ecran după unghiul curent; se sting când trec pe partea care nu se vede.
 *
 * Componenta trebuie să fie copil direct al containerului cu secțiunile (cel cu z-index propriu):
 * își măsoară părintele și se așază în spatele fraților ei cu z-index -1.
 *
 * Cadrele stau în /public/turnbg (01.webp ... 48.webp la 600x1200 și 01-360.webp ... la 360x720).
 * Dacă primul cadru nu se încarcă, fundalul nu se afișează deloc.
 */
const FRAMES = 48;
const TURNS = 2;
const DIR = '/turnbg';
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
.nb-turn-bg { position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: 0; overflow: hidden; }
.nb-turn-frame { position: absolute; left: 50%; top: 50%; height: 94vh; height: 94svh; aspect-ratio: 1 / 2; transform: translate(-50%, -50%); }
.nb-turn-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.nb-turn-dot { position: absolute; left: 0; top: 0; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: var(--accent-primary); opacity: 0; will-change: left, opacity; }
.nb-turn-dot::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; border: 1.5px solid var(--accent-primary); animation: nbTurnPulse 1.6s ease-out infinite; animation-delay: inherit; }
@keyframes nbTurnPulse { 0% { transform: scale(1); opacity: 0.9; } 100% { transform: scale(3.4); opacity: 0; } }
@media (max-width: 767px) { .nb-turn-frame { height: 88vh; height: 88svh; } .nb-turn-dot { width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; } }
@media (prefers-reduced-motion: reduce) { .nb-turn-dot::after { animation: none; opacity: 0; } }
`;

export const TurnScene: React.FC = () => {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        const host = root ? root.parentElement : null;
        if (!root || !canvas || !host) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const small = window.innerWidth < 768;
        const suffix = small ? '-360' : '';
        // Cât de tare se vede silueta în spatele conținutului.
        const peak = small ? 0.38 : 0.55;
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
        let shown = 0;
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
            root.style.opacity = shown.toFixed(3);
            if (shown <= 0) return;

            const f = current * TURNS * FRAMES;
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
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.globalAlpha = 1;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    if (mix > 0) {
                        // Amestec corect între două cadre transparente: ponderile se adună la 1.
                        ctx.globalAlpha = 1 - mix / 24;
                        ctx.drawImage(images[ia] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
                        ctx.globalCompositeOperation = 'lighter';
                        ctx.globalAlpha = mix / 24;
                        ctx.drawImage(images[b] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
                        ctx.globalCompositeOperation = 'source-over';
                        ctx.globalAlpha = 1;
                    } else {
                        ctx.drawImage(images[ia] as HTMLImageElement, 0, 0, canvas.width, canvas.height);
                    }
                }
            }

            // Electrozii: proiecție după unghiul curent.
            const theta = current * TURNS * TAU;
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
        };

        const tick = () => {
            raf = 0;
            const diff = target - current;
            if (reduce || Math.abs(diff) < 0.0003) {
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

        const measure = () => {
            const rect = host.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            // Apare pe măsură ce secțiunile urcă peste hero și dispare în ultimul ecran (footer).
            const fadeIn = clamp01((vh - rect.top) / (vh * 0.6));
            const fadeOut = clamp01((rect.bottom - vh) / (vh * 0.8));
            shown = peak * Math.min(fadeIn, fadeOut);
            const span = rect.height - vh;
            target = span > 0 ? clamp01(-rect.top / span) : 0;
            // Cadrele se cer abia când vizitatorul se apropie de capătul hero-ului.
            if (rect.top < vh * 2.5) start();
            kick();
        };

        window.addEventListener('scroll', measure, { passive: true });
        window.addEventListener('resize', measure, { passive: true });
        measure();
        return () => {
            disposed = true;
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener('scroll', measure);
            window.removeEventListener('resize', measure);
        };
    }, []);

    if (failed) return null;

    return (
        <div ref={rootRef} className="nb-turn-bg" aria-hidden="true">
            <style>{CSS_TEXT}</style>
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
        </div>
    );
};
