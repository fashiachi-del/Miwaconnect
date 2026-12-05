import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Only pages a guest can read are listed. /admin is a clerk tool behind a PIN and
// is deliberately absent; /api is not a page.
//
// No `lastModified`: the routes have no per-page content timestamp, and inventing
// one from the clock would both mislead crawlers and turn this into a dynamic
// request instead of a static file.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      // Live gate prices and the login prompt, readable without an account.
      url: `${SITE_URL}/portal`,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/register`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/login`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
