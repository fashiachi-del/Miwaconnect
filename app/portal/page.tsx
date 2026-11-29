import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAppData } from '@/lib/actions';
import { getFarmerPhone } from '@/lib/session';
import FarmerPortal from '@/components/FarmerPortal';
import { PortalSkeleton } from '@/components/Skeleton';

export const metadata: Metadata = {
  title: 'Farmer Portal — MiwaConnect Kenya',
  description:
    'Compare cane gate prices, book factory trucks and track weighbridge deductions.',
};

async function Portal() {
  // Only the httpOnly session opens an account; there is no ?phone= bypass now
  // that logging in also requires a password.
  const phone = await getFarmerPhone();
  const data = await getAppData(phone ?? undefined);
  return <FarmerPortal initialData={data} />;
}

export default function PortalPage() {
  return (
    <Suspense fallback={<PortalSkeleton />}>
      <Portal />
    </Suspense>
  );
}
