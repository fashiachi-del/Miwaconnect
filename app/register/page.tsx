import type { Metadata } from 'next';
import AuthFrame from '@/components/AuthFrame';
import { RegisterForm } from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Create a farmer account — MiwaConnect Kenya',
  description:
    'Register your cane farm with your M-Pesa number to get a farmer ID, compare factory prices and book lorries.',
};

export default function RegisterPage() {
  return (
    <AuthFrame
      eyebrow="Farmer registration"
      title="Create your free farmer account"
      intro="Register your cane plot once, then sign in with your M-Pesa number and the password you choose."
      points={[
        'A farmer ID such as F-0001 is issued as soon as you submit.',
        'Your login is your M-Pesa number plus a password only you know.',
        'Share your farm location so distances to each factory are estimated.',
        'Your bookings, tickets and payout statements stay in one place.',
      ]}
      footnote="MiwaConnect is an independent tool for Kenyan cane growers and factory clerks. Always confirm the final rate with your factory before delivery."
    >
      <RegisterForm />
    </AuthFrame>
  );
}
