import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthFrame from '@/components/AuthFrame';
import { LoginForm } from '@/components/AuthForm';
import { AuthSkeleton } from '@/components/Skeleton';
import { createTranslator } from '@/lib/i18n';
import { getLocaleCookie } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Log in',
  description:
    'Log in with your M-Pesa number to book factory trucks, track weighbridge tickets and see your payouts.',
  alternates: { canonical: '/login' },
};

// Reading the language cookie is a request-time read, so it sits behind a
// Suspense boundary like the portal page.
async function LoginContent() {
  const locale = await getLocaleCookie();
  const t = createTranslator(locale);

  return (
    <AuthFrame
      locale={locale}
      eyebrow={t('Farmer login')}
      title={t('Log in to your farmer account')}
      intro={t('Sign in with your M-Pesa number and the password you chose when registering.')}
      points={[
        t('Compare all ten factories by net price after transport.'),
        t('Request a factory lorry and follow its queue status.'),
        t('See every weighbridge deduction down to the shilling.'),
        t('Keep the bank account your cane payment is sent to up to date.'),
      ]}
      footnote={t(
        'Prices are free to browse on the home page. Logging in is only needed for bookings, weighbridge tickets and payout details.',
      )}
    >
      <LoginForm locale={locale} />
    </AuthFrame>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginContent />
    </Suspense>
  );
}
