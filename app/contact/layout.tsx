import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/site';

const description = 'How to reach Puru Gupta: email, links and a contact form.';

// Each section sets its own canonical URL and link-preview data; otherwise it
// would inherit the home page's.
export const metadata: Metadata = {
  title: 'Contact',
  description,
  alternates: { canonical: '/contact' },
  openGraph: { title: `Contact · ${SITE_NAME}`, description, url: '/contact', siteName: SITE_NAME, type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
