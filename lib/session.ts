import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n';

// The farmer session is just the phone number, kept out of the URL so it is not
// left in browser history or shared by copying the address bar.
const FARMER_COOKIE = 'miwa_farmer';
const LANGUAGE_COOKIE = 'miwa_language';
const THIRTY_DAYS = 60 * 60 * 24 * 30;
const ONE_YEAR = 60 * 60 * 24 * 365;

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

/**
 * Language for guests and for the auth pages, which run before an account is
 * known. Once a farmer is logged in, `farmers.language` wins over this cookie.
 */
export async function getLocaleCookie(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LANGUAGE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function setLocaleCookie(locale: Locale): Promise<void> {
  const store = await cookies();
  store.set(LANGUAGE_COOKIE, locale, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ONE_YEAR,
    secure: process.env.NODE_ENV === 'production',
  });
}
