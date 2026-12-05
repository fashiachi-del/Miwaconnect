import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthFrame from '@/components/AuthFrame';
import { RegisterForm } from '@/components/AuthForm';
import { AuthSkeleton } from '@/components/Skeleton';
import { createTranslator } from '@/lib/i18n';
import { getLocaleCookie } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Create a farmer account',
  description:
    'Register your cane farm with your M-Pesa number to get a farmer ID, compare factory prices and book lorries.',
  alternates: { canonical: '/register' },
};

// Reading the language cookie is a request-time read, so it sits behind a
// Suspense boundary like the portal page.
async function RegisterContent() {
  const locale = await getLocaleCookie();
  const t = createTranslator(locale);

  return (
    <AuthFrame
      locale={locale}
      eyebrow={t('Farmer registration')}
      title={t('Create your free farmer account')}
      intro={t(
        'Register your cane plot once, then sign in with your M-Pesa number and the password you choose.',
      )}
      points={[
        t('A farmer ID such as F-0001 is issued as soon as you submit.'),
        t('Your login is your M-Pesa number plus a password only you know.'),
        t('Share your farm location so distances to each factory are estimated.'),
        t('Your bookings, tickets and payout statements stay in one place.'),
      ]}
      footnote={t(
        'MiwaConnect is an independent tool for Kenyan cane growers and factory clerks. Always confirm the final rate with your factory before delivery.',
      )}
    >
      <RegisterForm locale={locale} />
    </AuthFrame>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <RegisterContent />
    </Suspense>
  );
}
