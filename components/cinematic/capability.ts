/**
 * Două întrebări puse înainte să pornim lumea 3D:
 * 1. Merită pe dispozitivul ăsta? (canRun3D)
 * 2. Când e liber firul principal, ca 3D-ul să nu concureze cu primul paint? (whenIdle)
 */

type NavigatorHints = Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
};

/**
 * Fals pe dispozitive slabe sau când vizitatorul a cerut mai puțină mișcare.
 * În cazurile astea three.js nici nu se descarcă: rămâne fundalul static din CSS (.nb-world-fallback).
 * Pentru test: adaugă ?no3d la adresă.
 */
export function canRun3D(): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    try {
        if (new URLSearchParams(window.location.search).has('no3d')) return false;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        const nav = navigator as NavigatorHints;
        if (nav.connection && nav.connection.saveData) return false;
        if (nav.connection && typeof nav.connection.effectiveType === 'string' && /2g$/.test(nav.connection.effectiveType)) return false;
        if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
        if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency < 4) return false;
        const probe = document.createElement('canvas');
        const gl = (probe.getContext('webgl2') || probe.getContext('webgl')) as WebGLRenderingContext | null;
        if (!gl) return false;
        // eliberăm imediat contextul de probă, ca să nu ținem două contexte WebGL deschise
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return true;
    } catch {
        return false;
    }
}

type IdleWindow = Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
};

/**
 * Rulează fn după evenimentul load, când browserul e liber (sau cel târziu după `timeout` ms).
 * Întoarce o funcție de anulare.
 */
export function whenIdle(fn: () => void, timeout = 2000): () => void {
    if (typeof window === 'undefined') return () => {};
    const w = window as IdleWindow;
    let cancelled = false;
    let idleId = 0;
    let timer = 0;
    const run = () => {
        if (!cancelled) fn();
    };
    const schedule = () => {
        if (cancelled) return;
        if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout });
        else timer = window.setTimeout(run, 300);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
        cancelled = true;
        window.removeEventListener('load', schedule);
        if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
        if (timer) window.clearTimeout(timer);
    };
}
