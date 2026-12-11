import type { ReactNode } from 'react';
import { AdminSubNavbar } from '@/components/admin/AdminSubNavbar';

export default function AdminPortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <AdminSubNavbar />
      {children}
    </div>
  );
}
