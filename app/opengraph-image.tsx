import { renderOgImage, OG_SIZE } from '@/components/site/ogImage';
import { getSiteContent } from '@/lib/server/content';

export const alt = 'Puru Gupta: portfolio';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Image() {
  const site = await getSiteContent();
  return renderOgImage({ label: 'PORTFOLIO', title: site.name, subtitle: site.role });
}
