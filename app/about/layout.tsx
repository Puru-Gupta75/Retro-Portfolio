import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

const description = 'Experience, skills and education of Puru Gupta.';

// Each section sets its own canonical URL and link-preview data; otherwise it
// would inherit the home page's.
export const metadata: Metadata = {
  title: 'About',
  description,
  alternates: { canonical: '/about' },
  openGraph: { title: `About · ${SITE_NAME}`, description, url: '/about', siteName: SITE_NAME, type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
