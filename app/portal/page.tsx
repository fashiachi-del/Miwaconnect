import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAppData } from '@/lib/actions';
import { isLocale } from '@/lib/i18n';
import { getFarmerPhone, getLocaleCookie } from '@/lib/session';
import FarmerPortal from '@/components/FarmerPortal';
import { PortalSkeleton } from '@/components/Skeleton';

export const metadata: Metadata = {
  title: 'Farmer portal — live cane gate prices',
  description:
    'Compare cane gate prices, book factory trucks and track weighbridge deductions.',
  alternates: { canonical: '/portal' },
};

async function Portal() {
  // Only the httpOnly session opens an account; there is no ?phone= bypass now
  // that logging in also requires a password.
  const [phone, cookieLocale] = await Promise.all([getFarmerPhone(), getLocaleCookie()]);
  const data = await getAppData(phone ?? undefined);

  // The saved account language wins; the cookie covers guests and accounts that
  // have not answered the language prompt yet.
  const locale =
    data.farmer && isLocale(data.farmer.language) ? data.farmer.language : cookieLocale;

  return <FarmerPortal initialData={data} locale={locale} />;
}

export default function PortalPage() {
  return (
    <Suspense fallback={<PortalSkeleton />}>
      <Portal />
    </Suspense>
  );
}
