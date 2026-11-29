// Kenyan mobile numbers are written as 0712 345 678, 254712345678 or
// +254712345678. They are stored in one canonical form so a farmer can log in
// however they happen to type the number.
const KENYAN_MOBILE = /^(?:\+?254|0)?([17]\d{8})$/;

export function normalizeKenyanPhone(raw: string): string | null {
  const compact = raw.replace(/[\s\-()]/g, '');
  const match = compact.match(KENYAN_MOBILE);
  return match ? `+254${match[1]}` : null;
}
