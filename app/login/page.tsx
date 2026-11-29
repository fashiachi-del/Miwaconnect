import type { Metadata } from 'next';
import AuthFrame from '@/components/AuthFrame';
import { LoginForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Log in — MiwaConnect Kenya',
  description:
    'Log in with your M-Pesa number to book factory trucks, track weighbridge tickets and see your payouts.',
};

export default function LoginPage() {
  return (
    <AuthFrame
      eyebrow="Farmer login"
      title="Log in to your farmer account"
      intro="Sign in with your M-Pesa number and the password you chose when registering."
      points={[
        'Compare all ten factories by net price after transport.',
        'Request a factory lorry and follow its queue status.',
        'See every weighbridge deduction down to the shilling.',
        'Keep the bank account your cane payment is sent to up to date.',
      ]}
      footnote="Prices are free to browse on the home page. Logging in is only needed for bookings, weighbridge tickets and payout details."
    >
      <LoginForm />
    </AuthFrame>
  );
}
