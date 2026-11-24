import React from 'react';
import type { SiteContent } from '@/lib/content/model';
import { SITE_URL } from '@/lib/site';

/**
 * schema.org Person markup (helps search engines connect the profiles). Only
 * facts already on the page are included: name, site URL and profile links.
 * No job title or employer until the owner confirms them.
 */
export function PersonJsonLd({ site }: { site: SiteContent }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
    url: SITE_URL,
    sameAs: [site.links.github, site.links.linkedin].filter(Boolean),
  };
  // JSON-LD must be inline; `<` is escaped so content can't break out of the script.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
