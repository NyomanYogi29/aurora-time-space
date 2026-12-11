import type { ReactNode } from 'react';
import { VendorSubNavbar } from '@/components/vendor/VendorSubNavbar';

export default function VendorPortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <VendorSubNavbar />
      {children}
    </div>
  );
}
