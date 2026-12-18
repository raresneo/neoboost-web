/**
 * Scenă foto cinematică, legată de scroll: poza se mărește din adâncime, are zoom lent și
 * paralaxă, cadrul se înclină în 3D pe măsură ce trece prin ecran, iar cuvintele ies din
 * marginea de sus și de jos a pozei.
 *
 * Fără librării: un IntersectionObserver pornește măsurarea doar cât scena e pe ecran, iar
 * progresul ajunge în CSS ca variabile (--nb-in, --nb-word, --nb-p). Toate transformările sunt
 * în styles/cinematic.css, doar transform și opacity, deci rămân pe GPU.
 *
 * Cuvintele sunt decorative (aria-hidden): repetă texte deja scrise în hero, nu adaugă copy nou.
 */
import React, { useEffect, useRef } from 'react';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

type PhotoSceneProps = {
    /** poză reală din /public */
    src: string;
    /** variante mai înguste ale aceleiași poze (făcute la build), ca telefonul să nu descarce originalul */
    srcSet?: string;
    /** cât ocupă poza pe ecran, pentru alegerea variantei din srcSet */
    sizes?: string;
    /** cuvântul care iese din marginea de sus (contur) */
    top?: string;
    /** cuvântul care iese din marginea de jos (plin, albastru) */
    bottom?: string;
    /** object-position, ca subiectul să rămână în cadru la orice proporție */
    focus?: string;
};

export const PhotoScene: React.FC<PhotoSceneProps> = ({ src, srcSet, sizes, top, bottom, focus = '50% 35%' }) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        const track = trackRef.current;
        if (!root || !track) return;

        const apply = (enter: number, word: number, pass: number) => {
            root.style.setProperty('--nb-in', enter.toFixed(4));
            root.style.setProperty('--nb-word', word.toFixed(4));
            root.style.setProperty('--nb-p', pass.toFixed(4));
        };

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || typeof IntersectionObserver === 'undefined') {
            // fără mișcare: scena stă direct în starea finală
            apply(1, 1, 0.5);
            return;
        }

        let visible = false;
        let raf = 0;
        const update = () => {
            raf = 0;
            const rect = track.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            // 0 când marginea de sus a pozei atinge baza ecranului, 1 când a urcat la un sfert de ecran
            const enter = clamp01((vh - rect.top) / (vh * 0.75));
            // 0 când scena intră pe jos, 1 când a ieșit pe sus
            const pass = clamp01((vh - rect.top) / (vh + rect.height));
            apply(easeOut(enter), easeOut(clamp01((enter - 0.3) / 0.7)), pass);
        };
        const request = () => {
            if (visible && !raf) raf = requestAnimationFrame(update);
        };
        const io = new IntersectionObserver(
            (entries) => {
                visible = entries[0].isIntersecting;
                if (visible) update();
            },
            { rootMargin: '20% 0px' }
        );
        io.observe(root);
        window.addEventListener('scroll', request, { passive: true });
        window.addEventListener('resize', request, { passive: true });
        update();

        return () => {
            io.disconnect();
            window.removeEventListener('scroll', request);
            window.removeEventListener('resize', request);
            if (raf) cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div ref={rootRef} className="nb-scene" aria-hidden="true">
            <div ref={trackRef} className="nb-scene-track">
                <div className="nb-scene-stage">
                    {top ? (
                        <div className="nb-scene-mask nb-scene-mask--top">
                            <span className="nb-scene-word nb-display">{top}</span>
                        </div>
                    ) : null}
                    <div className="nb-scene-frame">
                        <img
                            className="nb-scene-img"
                            src={src}
                            srcSet={srcSet}
                            sizes={srcSet ? sizes : undefined}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            style={{ objectPosition: focus }}
                        />
                        <div className="nb-scene-shade" />
                    </div>
                    {bottom ? (
                        <div className="nb-scene-mask nb-scene-mask--bottom">
                            <span className="nb-scene-word nb-display">{bottom}</span>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};
