import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

const description = 'Projects and case studies by Puru Gupta.';

// Each section sets its own canonical URL and link-preview data; otherwise it
// would inherit the home page's.
export const metadata: Metadata = {
  title: 'Work',
  description,
  alternates: { canonical: '/work' },
  openGraph: { title: `Work · ${SITE_NAME}`, description, url: '/work', siteName: SITE_NAME, type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
