import { renderOgImage, OG_SIZE } from '@/components/site/ogImage';
import { getSiteContent } from '@/lib/server/content';

// Section pages set their own openGraph metadata, which replaces the root's, so
// each section needs its own image file (otherwise shared links show none).
export const alt = 'Email, links and contact form';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Image() {
  const site = await getSiteContent();
  return renderOgImage({ label: 'CONTACT', title: site.name, subtitle: 'Email, links and contact form' });
}
