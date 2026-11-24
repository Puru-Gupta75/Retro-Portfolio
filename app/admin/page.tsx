import type { Metadata } from 'next';
import { verifySessionFromCookies } from '@/lib/admin/auth';
import { AdminLogin } from '@/components/admin/AdminLogin';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

/**
 * Admin entry. The session is verified on the server for every request, with
 * no client-side gate and no terminal command needed. The dashboard's API calls
 * are each verified again by their route handlers.
 */
export default async function AdminPage() {
  const session = await verifySessionFromCookies();
  return session ? <AdminDashboard mfa={session.mfa} /> : <AdminLogin />;
}
