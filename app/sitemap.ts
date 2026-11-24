import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/server/content';
import { SITE_URL } from '@/lib/site';
import { PRIMARY_NAV } from '@/lib/navigation';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = PRIMARY_NAV.map((item) => ({
    url: `${SITE_URL}${item.path === '/' ? '' : item.path}`,
    changeFrequency: 'monthly' as const,
    priority: item.path === '/' ? 1 : item.path === '/lab' ? 0.3 : 0.8,
  }));
  const projects = (await getProjects()).map((p) => ({
    url: `${SITE_URL}/work/${p.slug}`,
    lastModified: p.updated && !Number.isNaN(Date.parse(p.updated)) ? new Date(p.updated) : undefined,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [...pages, ...projects];
}
