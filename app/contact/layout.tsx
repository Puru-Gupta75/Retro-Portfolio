import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'How to reach Puru Gupta: email, links and a contact form.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
