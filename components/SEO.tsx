import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import type { HeadData } from '../seo/head';
import {
    absoluteUrl,
    DEFAULT_DESCRIPTION,
    DEFAULT_OG_IMAGE,
    ROBOTS_INDEX,
    ROBOTS_NOINDEX,
    serializeJsonLd,
    SITE_LOCALE,
    SITE_NAME,
    withBrand,
} from '../seo/site';

/**
 * Tagurile SEO din <head>.
 *
 * Cum funcționează:
 *   - <SEO fallback /> stă o singură dată în App.tsx și emite tagurile pentru ruta curentă
 *     din tabelul seo/routes.ts (titlu, descriere, canonical, Open Graph, JSON-LD).
 *   - Pentru o rută din tabel, tabelul este singura sursă: un <SEO ...> pus într-o pagină
 *     nu mai emite nimic, deci nu pot exista două titluri sau două canonical-uri diferite.
 *   - Pentru o cale care nu e în tabel, instanța globală pune noindex. O pagină care își
 *     dă singură title/description prin <SEO ...> rămâne indexabilă; <SEO noindex /> nu.
 *
 * Pagină nouă: adaug-o în seo/routes.ts. Nu scrie <Helmet> de mână în pagini.
 */
interface SEOProps {
    title?: string;
    description?: string;
    /** Calea canonică, dacă diferă de URL-ul curent. */
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'profile';
    twitterCard?: 'summary' | 'summary_large_image';
    jsonLd?: Record<string, any> | Record<string, any>[];
    /** Păstrat pentru compatibilitate. Google ignoră meta keywords, deci nu se mai emite. */
    keywords?: string[];
    noindex?: boolean;
    /** Doar pentru instanța globală din App.tsx. */
    fallback?: boolean;
}

type HeadModule = typeof import('../seo/head');

let headModule: HeadModule | null = null;
let headModulePromise: Promise<HeadModule> | null = null;

/**
 * Tabelul de rute se încarcă separat de bundle-ul principal. Până sosește, în <head>
 * rămân tagurile scrise la build în HTML-ul paginii, care sunt deja cele corecte.
 */
function useHeadModule(): HeadModule | null {
    const [loaded, setLoaded] = useState<HeadModule | null>(headModule);

    useEffect(() => {
        if (headModule) {
            setLoaded(headModule);
            return;
        }
        let active = true;
        headModulePromise = headModulePromise ?? import('../seo/head');
        headModulePromise
            .then((module) => {
                headModule = module;
                if (active) setLoaded(module);
            })
            .catch(() => {
                // Fără rețea rămân tagurile statice. Reîncercăm la următoarea montare.
                headModulePromise = null;
            });
        return () => {
            active = false;
        };
    }, []);

    return loaded;
}

export const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonical,
    ogImage,
    ogType = 'website',
    twitterCard = 'summary_large_image',
    jsonLd,
    noindex = false,
    fallback = false,
}) => {
    const { pathname } = useLocation();
    const head = useHeadModule();
    if (!head) return null;

    const route = head.findRoute(pathname);
    let data: HeadData;

    if (route) {
        if (!fallback) return null;
        data = head.headForRoute(route);
    } else {
        const hidden = fallback || noindex;
        const pageTitle = !fallback && title ? withBrand(title) : SITE_NAME;
        data = {
            title: pageTitle,
            description: (!fallback && description) || DEFAULT_DESCRIPTION,
            robots: hidden ? ROBOTS_NOINDEX : ROBOTS_INDEX,
            canonical: hidden ? undefined : absoluteUrl(canonical || pathname),
            ogType,
            ogImage: absoluteUrl((!fallback && ogImage) || DEFAULT_OG_IMAGE),
            ogImageAlt: pageTitle,
            siteName: SITE_NAME,
            locale: SITE_LOCALE,
            twitterCard,
            jsonLd: hidden ? undefined : jsonLd,
        };
    }

    return (
        <Helmet>
            <title>{data.title}</title>
            <meta name="description" content={data.description} />
            <meta name="robots" content={data.robots} />
            {data.canonical && <link rel="canonical" href={data.canonical} />}

            <meta property="og:type" content={data.ogType} />
            {data.canonical && <meta property="og:url" content={data.canonical} />}
            <meta property="og:title" content={data.title} />
            <meta property="og:description" content={data.description} />
            <meta property="og:image" content={data.ogImage} />
            {data.ogImageWidth && <meta property="og:image:width" content={String(data.ogImageWidth)} />}
            {data.ogImageHeight && <meta property="og:image:height" content={String(data.ogImageHeight)} />}
            <meta property="og:image:alt" content={data.ogImageAlt} />
            <meta property="og:site_name" content={data.siteName} />
            <meta property="og:locale" content={data.locale} />

            <meta name="twitter:card" content={data.twitterCard} />
            <meta name="twitter:title" content={data.title} />
            <meta name="twitter:description" content={data.description} />
            <meta name="twitter:image" content={data.ogImage} />

            {data.jsonLd && <script type="application/ld+json">{serializeJsonLd(data.jsonLd)}</script>}
        </Helmet>
    );
};
