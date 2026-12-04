/**
 * Date structurate (JSON-LD, schema.org), construite din aceleași date ca paginile.
 *
 * Ce NU punem aici, intenționat:
 *   - aggregateRating / review: Google nu acceptă recenzii puse de firmă despre ea însăși
 *     pe un LocalBusiness, iar numărul trebuie oricum să fie cel real din profilul Google;
 *   - SearchAction: site-ul nu are căutare;
 *   - Product cu preț 0: prima ședință gratuită nu e un produs.
 */
import { BENEFIT_ARTICLES, BRAND, FAQS, LOCATIONS, PROGRAMS } from '../constants';
import { plansByMode } from '../lib/gymosPlans';
import { SEO_PAGES } from '../lib/seo_pages';
import type { SeoRoute } from './routes';
import {
    absoluteUrl,
    DEFAULT_OG_IMAGE,
    LEGAL_NAME,
    LOCATION_DETAILS,
    OPENING_HOURS,
    SITE_LANGUAGE,
    SITE_NAME,
    SITE_SHORT_NAME,
    SITE_URL,
    SOCIAL_PROFILES,
    stripEmoji,
    TAX_ID,
} from './site';

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const ORADEA = { '@type': 'City', name: 'Oradea' };

const phone = () => String(BRAND.phone).replace(/\s/g, '');

const allPlans = () => [...plansByMode('standard'), ...plansByMode('exclusive')];

const priceRange = () => {
    const prices = allPlans().map((plan) => plan.price);
    return `${Math.min(...prices)} RON - ${Math.max(...prices)} RON`;
};

/** „Calea Aradului nr. 9, Oradea” devine strada, fără oraș. */
const streetOf = (address: string) => address.replace(/,?\s*Oradea\s*$/i, '').trim();

/** Nodurile comune tuturor paginilor: firma, site-ul și cele două locații. */
export function siteGraph(): Node[] {
    const organization: Node = {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_SHORT_NAME,
        alternateName: [SITE_NAME, BRAND.oldName].filter(Boolean),
        legalName: LEGAL_NAME,
        taxID: TAX_ID,
        url: `${SITE_URL}/`,
        logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
        image: absoluteUrl(DEFAULT_OG_IMAGE),
        telephone: phone(),
        sameAs: Object.values(SOCIAL_PROFILES),
    };

    const website: Node = {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_SHORT_NAME,
        inLanguage: SITE_LANGUAGE,
        publisher: { '@id': ORG_ID },
    };

    const locations: Node[] = (LOCATIONS as any[]).map((location) => {
        const details = LOCATION_DETAILS[location.id] || {};
        const node: Node = {
            '@type': 'HealthClub',
            '@id': `${SITE_URL}/#${location.id}`,
            name: `${SITE_NAME} (${stripEmoji(location.name)})`,
            description: stripEmoji(location.description || ''),
            url: absoluteUrl('/contact'),
            image: absoluteUrl(DEFAULT_OG_IMAGE),
            telephone: phone(),
            priceRange: priceRange(),
            currenciesAccepted: 'RON',
            parentOrganization: { '@id': ORG_ID },
            areaServed: ORADEA,
            address: {
                '@type': 'PostalAddress',
                streetAddress: streetOf(location.address),
                addressLocality: 'Oradea',
                addressRegion: 'Bihor',
                ...(details.postalCode ? { postalCode: details.postalCode } : {}),
                addressCountry: 'RO',
            },
            openingHoursSpecification: OPENING_HOURS.map((slot) => ({
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: slot.days,
                opens: slot.opens,
                closes: slot.closes,
            })),
        };
        if (details.latitude && details.longitude) {
            node.geo = { '@type': 'GeoCoordinates', latitude: details.latitude, longitude: details.longitude };
        }
        return node;
    });

    return [organization, website, ...locations];
}

const WEBPAGE_TYPE: Partial<Record<SeoRoute['kind'], string>> = {
    contact: 'ContactPage',
    about: 'AboutPage',
    team: 'AboutPage',
    blog: 'CollectionPage',
    programs: 'CollectionPage',
};

const faqNode = (url: string, items: { q: string; a: string }[]): Node => ({
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: stripEmoji(item.q),
        acceptedAnswer: { '@type': 'Answer', text: stripEmoji(item.a) },
    })),
});

/** Nodurile specifice unei pagini. */
export function pageGraph(route: SeoRoute): Node[] {
    const url = absoluteUrl(route.path);
    const image = absoluteUrl(route.ogImage);
    const nodes: Node[] = [];

    const webPage: Node = {
        '@type': WEBPAGE_TYPE[route.kind] || 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: route.title,
        description: route.description,
        inLanguage: SITE_LANGUAGE,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: image },
    };
    nodes.push(webPage);

    if (route.parents.length > 0) {
        webPage.breadcrumb = { '@id': `${url}#breadcrumb` };
        nodes.push({
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [...route.parents, { name: route.label, path: route.path }].map((crumb, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: crumb.name,
                item: absoluteUrl(crumb.path),
            })),
        });
    }

    if (route.kind === 'home') {
        // Aceleași întrebări care se văd în secțiunea FAQ de pe prima pagină.
        nodes.push(faqNode(url, (FAQS as any[]).map((faq) => ({ q: faq.question, a: faq.answer }))));
    }

    if (route.kind === 'landing') {
        const page = SEO_PAGES.find((entry) => entry.slug === route.ref);
        if (page && page.faq.length > 0) nodes.push(faqNode(url, page.faq));
    }

    if (route.kind === 'pricing') {
        const plans = allPlans();
        const prices = plans.map((plan) => plan.price);
        nodes.push({
            '@type': 'Service',
            '@id': `${url}#service`,
            name: 'Antrenament EMS',
            serviceType: 'Antrenament EMS (electrostimulare musculară)',
            provider: { '@id': ORG_ID },
            areaServed: ORADEA,
            url,
            offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'RON',
                lowPrice: Math.min(...prices),
                highPrice: Math.max(...prices),
                offerCount: plans.length,
                offers: plans.map((plan) => ({
                    '@type': 'Offer',
                    name: `${plan.label} (${plan.sessions} ședințe pe lună)`,
                    price: plan.price,
                    priceCurrency: plan.currency,
                    availability: 'https://schema.org/InStock',
                    url,
                })),
            },
        });
    }

    if (route.kind === 'article') {
        const article = (BENEFIT_ARTICLES as any[]).find((entry) => entry.id === route.ref);
        if (article) {
            nodes.push({
                '@type': 'Article',
                '@id': `${url}#article`,
                headline: stripEmoji(article.title).slice(0, 110),
                description: route.description,
                image: [image],
                inLanguage: SITE_LANGUAGE,
                isAccessibleForFree: true,
                author: { '@id': ORG_ID },
                publisher: { '@id': ORG_ID },
                mainEntityOfPage: { '@id': `${url}#webpage` },
            });
        }
    }

    if (route.kind === 'program') {
        const program = (PROGRAMS as any[]).find((entry) => entry.id === route.ref);
        if (program) {
            nodes.push({
                '@type': 'Service',
                '@id': `${url}#service`,
                name: stripEmoji(program.title),
                serviceType: 'Program de antrenament EMS',
                description: route.description,
                provider: { '@id': ORG_ID },
                areaServed: ORADEA,
                url,
            });
        }
    }

    return nodes;
}

/** Graful complet al unei pagini, gata de serializat într-un <script type="application/ld+json">. */
export function routeJsonLd(route: SeoRoute): Node {
    return { '@context': 'https://schema.org', '@graph': [...siteGraph(), ...pageGraph(route)] };
}
