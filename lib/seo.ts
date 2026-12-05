// One place for the facts search engines and link previews need: the canonical
// host, the copy that describes the product, and the structured data. Pages
// import these instead of retyping a title or a URL, so the site never ends up
// with two spellings of its own address.
//
// The production host is the cPanel deployment (docs/CPANEL_DEPLOYMENT.md). A
// preview or a new domain can override it with NEXT_PUBLIC_SITE_URL without a
// code change; a value that is not a real URL is ignored rather than breaking
// the build inside `metadataBase`.
const DEFAULT_SITE_URL = 'https://miwaconnect.atihhub.com';

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      console.warn('NEXT_PUBLIC_SITE_URL is not a valid URL, falling back to the default host.');
    }
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = 'MiwaConnect Kenya';

export const SITE_TITLE = 'MiwaConnect Kenya — Know what your cane is worth';

export const SITE_DESCRIPTION =
  'Compare cane gate prices from Kenyan sugar factories, estimate transport, book a factory lorry and see every weighbridge deduction before you are paid.';

// The mills the portal covers, used for keywords and structured data. Ordered
// the way the landing page lists them.
export const FACTORY_NAMES = [
  'Mumias',
  'Nzoia',
  'Chemelil',
  'Muhoroni',
  'Sony',
  'Kibos',
  'Butali',
  'Sukari',
  'West Kenya',
  'Transmara',
] as const;

export const COUNTIES = ['Bungoma', 'Kakamega', 'Busia', 'Kisumu'] as const;

export const SITE_KEYWORDS = [
  'sugarcane prices Kenya',
  'cane gate price',
  'cane price per tonne',
  'sugar factories Kenya',
  'weighbridge deductions',
  'cane payout calculator',
  'Mumias Sugar price',
  'Nzoia Sugar price',
  'cane transport cost',
  'sugarcane farmers Bungoma',
  'sugarcane farmers Kakamega',
  'MiwaConnect',
];

/** Absolute URL for a route path, so canonical tags never depend on the request. */
export function absoluteUrl(path = '/'): string {
  return new URL(path, SITE_URL).toString();
}

/**
 * Organization + WebSite graph for the root layout. Two entities in one
 * `@graph` is how Google expects a site-wide identity: the publisher is
 * declared once and the site points at it.
 */
export const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': absoluteUrl('/#organization'),
      name: SITE_NAME,
      url: absoluteUrl('/'),
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/logo.webp'),
        width: 1024,
        height: 1024,
      },
      description: SITE_DESCRIPTION,
      areaServed: [
        ...COUNTIES.map((county) => ({ '@type': 'AdministrativeArea', name: `${county} County` })),
        { '@type': 'Country', name: 'Kenya' },
      ],
      knowsAbout: [
        'Sugarcane gate prices',
        'Weighbridge deductions',
        'Cane transport and haulage',
        'Cane payments and payouts',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': absoluteUrl('/#website'),
      url: absoluteUrl('/'),
      name: SITE_NAME,
      alternateName: 'MiwaConnect',
      description: SITE_DESCRIPTION,
      publisher: { '@id': absoluteUrl('/#organization') },
      inLanguage: ['en-KE', 'sw-KE'],
    },
  ],
};
