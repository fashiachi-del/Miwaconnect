import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAppData } from '@/lib/actions';
import FarmerPortal from '@/components/FarmerPortal';

export const metadata: Metadata = {
  title: 'Farmer Portal — MiwaConnect Kenya',
  description:
    'Compare cane gate prices, book factory trucks and track weighbridge deductions.',
};

async function Portal({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string }>;
}) {
  const { phone } = await searchParams;
  const data = await getAppData(phone);
  return <FarmerPortal initialData={data} />;
}

export default function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-ink-muted">Loading MiwaConnect…</p>
        </div>
      }
    >
      <Portal searchParams={searchParams} />
    </Suspense>
  );
}
