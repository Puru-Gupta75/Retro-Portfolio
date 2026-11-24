import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lab',
  description: 'AMBER_OS experiments: terminal, games and display settings.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
