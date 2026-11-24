import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Experience, skills and education of Puru Gupta.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
