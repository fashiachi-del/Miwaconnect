import { cookies } from 'next/headers';

// The farmer session is just the phone number, kept out of the URL so it is not
// left in browser history or shared by copying the address bar.
const FARMER_COOKIE = 'miwa_farmer';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function getFarmerPhone(): Promise<string | null> {
  const store = await cookies();
  return store.get(FARMER_COOKIE)?.value ?? null;
}

export async function setFarmerSession(phone: string): Promise<void> {
  const store = await cookies();
  store.set(FARMER_COOKIE, phone, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: THIRTY_DAYS,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearFarmerSession(): Promise<void> {
  const store = await cookies();
  store.delete(FARMER_COOKIE);
}
