import { renderOgImage, OG_SIZE } from '@/components/site/ogImage';
import { notFound } from 'next/navigation';
import { getProjectBySlug } from '@/lib/server/content';

export const alt = 'Project case study';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  return renderOgImage({
    label: project.category ? `WORK // ${project.category}` : 'WORK',
    title: project.name,
    subtitle: project.stack.slice(0, 4).join(' · '),
  });
}
