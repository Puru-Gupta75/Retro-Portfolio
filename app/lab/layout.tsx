import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

const description = 'AMBER_OS experiments: terminal, games and display settings.';

// Each section sets its own canonical URL and link-preview data; otherwise it
// would inherit the home page's.
export const metadata: Metadata = {
  title: 'Lab',
  description,
  alternates: { canonical: '/lab' },
  openGraph: { title: `Lab · ${SITE_NAME}`, description, url: '/lab', siteName: SITE_NAME, type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
