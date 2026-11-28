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
  searchParams: Promise<{ phone?: string; mode?: string }>;
}) {
  const { phone, mode } = await searchParams;
  const data = await getAppData(phone);
  // "Register" from the landing page lands on the same form, so the mode only
  // decides which part of it is introduced and focused.
  return <FarmerPortal initialData={data} initialMode={mode === 'register' ? 'register' : null} />;
}

export default function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string; mode?: string }>;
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
