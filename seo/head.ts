/**
 * Tagurile din <head> pentru o rută, ca date simple.
 * Aceeași funcție alimentează componenta SEO (în browser) și HTML-ul static (la build),
 * deci cele două nu pot ajunge să spună lucruri diferite.
 */
import { findRoute, ROUTES, type SeoRoute } from './routes';
import { routeJsonLd } from './schema';
import {
    absoluteUrl,
    OG_IMAGE_HEIGHT,
    OG_IMAGE_WIDTH,
    ROBOTS_INDEX,
    ROBOTS_NOINDEX,
    SITE_LOCALE,
    SITE_NAME,
} from './site';

export interface HeadData {
    title: string;
    description: string;
    robots: string;
    /** Lipsește pe paginile noindex. */
    canonical?: string;
    ogType: string;
    ogImage: string;
    ogImageAlt: string;
    ogImageWidth?: number;
    ogImageHeight?: number;
    siteName: string;
    locale: string;
    twitterCard: 'summary' | 'summary_large_image';
    jsonLd?: unknown;
}

export function headForRoute(route: SeoRoute): HeadData {
    return {
        title: route.title,
        description: route.description,
        robots: route.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX,
        canonical: route.noindex ? undefined : absoluteUrl(route.path),
        ogType: route.ogType,
        ogImage: absoluteUrl(route.ogImage),
        ogImageAlt: route.h1,
        ogImageWidth: OG_IMAGE_WIDTH,
        ogImageHeight: OG_IMAGE_HEIGHT,
        siteName: SITE_NAME,
        locale: SITE_LOCALE,
        twitterCard: 'summary_large_image',
        jsonLd: route.noindex ? undefined : routeJsonLd(route),
    };
}

export { findRoute, ROUTES };
export type { SeoRoute };
