import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Projects and case studies by Puru Gupta.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
