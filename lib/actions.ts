'use server';

import { neon } from '@neondatabase/serverless';
import { setDefaultAutoSelectFamily } from 'node:net';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type {
  AdminBooking,
  AdminData,
  AppData,
  AuthState,
  Factory,
  Farmer,
  HarvestBooking,
  PayoutRow,
} from '@/lib/types';
import { normalizeKenyanPhone } from '@/lib/phone';
import { hashPassword, passwordProblem, verifyPassword } from '@/lib/password';
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit';
import { isLocale } from '@/lib/i18n';
import {
  clearFarmerSession,
  getFarmerPhone,
  setFarmerSession,
  setLocaleCookie,
} from '@/lib/session';

type NeonSql = ReturnType<typeof neon>;

let client: NeonSql | null = null;

// Neon resolves to both IPv4 and IPv6 records. On networks where the IPv6
// route blackholes, Node's parallel connect (happy eyeballs) keeps waiting on
// the dead IPv6 socket and every query dies with ETIMEDOUT. Connecting to the
// resolved addresses one at a time uses the first record instead.
setDefaultAutoSelectFamily(false);

// Created lazily so importing this module never requires DATABASE_URL
// (for example during `next build`).
function db(): NeonSql {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        'DATABASE_URL is not set. Add your Neon connection string to .env.local and run `npm run db:setup`.',
      );
    }
    client = neon(url);
  }
  return client;
}

const sql = ((strings: TemplateStringsArray, ...values: unknown[]) =>
  db()(strings, ...values)) as NeonSql;

// The tagged-template wrapper above has no .query method of its own, so plain
// SQL strings (where a column list is interpolated) go through the raw client.
async function queryRows<T>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await db().query(text, params)) as T[];
}

// Columns safe to send to the browser. password_hash is deliberately absent.
const FARMER_COLUMNS = `farmer_id, full_name, phone_number, county_ward, plot_size_acres,
  contract_status, bank_name, bank_branch, bank_account_name, bank_account_number,
  latitude, longitude, location_accuracy_m, alerts_opt_in, language, created_at`;

async function clientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || requestHeaders.get('x-real-ip') || 'unknown';
}

function tooManyAttempts(seconds: number): AuthState {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return {
    error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
  };
}

/** The logged-in farmer, resolved from the session cookie rather than a form field. */
async function sessionFarmerId(): Promise<string | null> {
  const phone = await getFarmerPhone();
  if (!phone) return null;
  const rows = (await sql`
    SELECT farmer_id FROM farmers WHERE phone_number = ${phone} LIMIT 1
  `) as { farmer_id: string }[];
  return rows[0]?.farmer_id ?? null;
}

export async function getAppData(farmerPhone?: string): Promise<AppData> {
  const factories = (await sql`
    SELECT * FROM factories ORDER BY price_per_tonne_kes DESC
  `) as Factory[];

  let farmer: Farmer | null = null;
  let bookings: HarvestBooking[] = [];
  let payouts: PayoutRow[] = [];

  if (farmerPhone) {
    const fRes = await queryRows<Farmer>(
      `SELECT ${FARMER_COLUMNS} FROM farmers WHERE phone_number = $1 LIMIT 1`,
      [farmerPhone],
    );

    if (fRes.length > 0) {
      farmer = fRes[0];
      bookings = (await sql`
        SELECT b.booking_id, b.farmer_id, b.factory_id, b.est_tonnage, b.harvest_date,
               b.distance_band, b.need_cutters, b.use_factory_transport, b.status,
               b.factory_truck_plate, b.created_at, f.factory_name
        FROM harvest_bookings b
        JOIN factories f ON b.factory_id = f.factory_id
        WHERE b.farmer_id = ${farmer.farmer_id}
        ORDER BY b.created_at DESC
      `) as HarvestBooking[];

      payouts = (await sql`
        SELECT p.*, d.gross_tonnes, d.tare_tonnes, d.trash_percent, d.delivery_date, f.factory_name
        FROM payouts_deductions p
        JOIN deliveries_weighbridge d ON p.ticket_no = d.ticket_no
        JOIN factories f ON d.factory_id = f.factory_id
        WHERE p.farmer_id = ${farmer.farmer_id}
        ORDER BY d.delivery_date DESC
      `) as PayoutRow[];
    }
  }

  return { factories, farmer, bookings, payouts };
}

const PHONE_EXAMPLE = '0712 345 678';

function phoneError(): AuthState {
  return { error: `Enter a valid Kenyan M-Pesa number, for example ${PHONE_EXAMPLE}.` };
}

export async function loginFarmer(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const phone = normalizeKenyanPhone(String(formData.get('phone_number') || ''));
  if (!phone) return phoneError();

  const ip = await clientIp();
  const byPhone = checkRateLimit(`login:phone:${phone}`, 5, 10 * 60 * 1000);
  const byIp = checkRateLimit(`login:ip:${ip}`, 25, 10 * 60 * 1000);
  if (!byPhone.allowed || !byIp.allowed) {
    return tooManyAttempts(Math.max(byPhone.retryAfterSeconds, byIp.retryAfterSeconds));
  }

  const password = String(formData.get('password') || '');
  if (!password) return { error: 'Enter your password.' };

  const accounts = (await sql`
    SELECT farmer_id, password_hash FROM farmers WHERE phone_number = ${phone} LIMIT 1
  `) as { farmer_id: string; password_hash: string | null }[];
  const account = accounts[0];

  // Logging in must not silently create an account: a wrong digit would look
  // like a successful login with an empty farm.
  if (!account) {
    return { error: 'No farmer account uses that number yet.', hint: 'register' };
  }
  // Accounts created before passwords existed claim one on their first login:
  // they already proved ownership with the phone number, exactly as before.
  if (!account.password_hash) {
    const problem = passwordProblem(password);
    if (problem) {
      return { error: `This account needs a password. ${problem}` };
    }
    const firstPasswordHash = await hashPassword(password);
    await sql`
      UPDATE farmers SET password_hash = ${firstPasswordHash}
      WHERE farmer_id = ${account.farmer_id}
    `;
    resetRateLimit(`login:phone:${phone}`);
    await setFarmerSession(phone);
    redirect('/portal');
  }

  const matches = await verifyPassword(password, account.password_hash);
  if (!matches) return { error: 'That password does not match this M-Pesa number.' };

  // A successful login clears the typo counter for this number.
  resetRateLimit(`login:phone:${phone}`);
  await setFarmerSession(phone);
  redirect('/portal');
}

export async function registerFarmer(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const phone = normalizeKenyanPhone(String(formData.get('phone_number') || ''));
  if (!phone) return phoneError();

  const ip = await clientIp();
  // 10 an hour, not 5: several farmers may register from one cyber-café or
  // shared phone hotspot on the same IP.
  const byIp = checkRateLimit(`register:ip:${ip}`, 10, 60 * 60 * 1000);
  if (!byIp.allowed) return tooManyAttempts(byIp.retryAfterSeconds);

  const password = String(formData.get('password') || '');
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (password !== String(formData.get('confirm_password') || '')) {
    return { error: 'The two passwords do not match.' };
  }

  const fullName = String(formData.get('full_name') || '').trim();
  if (fullName.length < 3) {
    return { error: 'Enter your full name as it appears on your ID.' };
  }

  const countyWard = String(formData.get('county_ward') || '').trim();
  if (!countyWard) {
    return { error: 'Enter the county and ward where your cane plot is.' };
  }

  const plotAcres = Number(formData.get('plot_size_acres') || 0);
  if (!Number.isFinite(plotAcres) || plotAcres <= 0) {
    return { error: 'Enter your cane plot size in acres, for example 2.5.' };
  }

  // Anything other than the contracted option is treated as private cane, so a
  // tampered form cannot invent a contract status.
  const contractStatus =
    String(formData.get('contract_status') || '') === 'Contracted'
      ? 'Contracted'
      : 'Private / Independent';

  const bankName = String(formData.get('bank_name') || '').trim();
  const bankBranch = String(formData.get('bank_branch') || '').trim();
  const bankAccountName = String(formData.get('bank_account_name') || '').trim();
  const bankAccountNumber = String(formData.get('bank_account_number') || '').trim();

  if (bankName && !bankAccountNumber) {
    return {
      error: 'Add the account number for that bank, or leave the payout section empty for now.',
    };
  }

  // Farm coordinates are optional: the browser only sends them if the farmer
  // accepts the location prompt. Anything out of range is discarded.
  const latRaw = String(formData.get('latitude') || '').trim();
  const lngRaw = String(formData.get('longitude') || '').trim();
  const latValue = Number(latRaw);
  const lngValue = Number(lngRaw);
  const hasCoordinates =
    latRaw !== '' &&
    lngRaw !== '' &&
    Number.isFinite(latValue) &&
    Number.isFinite(lngValue) &&
    Math.abs(latValue) <= 90 &&
    Math.abs(lngValue) <= 180;
  const accuracyValue = Number(formData.get('location_accuracy_m'));
  const accuracy = hasCoordinates && Number.isFinite(accuracyValue) && accuracyValue > 0
    ? Math.min(accuracyValue, 100_000)
    : null;

  const alertsOptIn = formData.get('alerts_opt_in') === 'on';
  const passwordHash = await hashPassword(password);

  const existing = (await sql`
    SELECT farmer_id FROM farmers WHERE phone_number = ${phone} LIMIT 1
  `) as { farmer_id: string }[];

  if (existing.length > 0) {
    return {
      error: 'That number already has a farmer account.',
      hint: 'login',
    };
  }

  // ON CONFLICT keeps a double submit from creating two accounts even if the
  // pre-check above raced with another request.
  const inserted = (await sql`
    INSERT INTO farmers (full_name, phone_number, county_ward, plot_size_acres, contract_status,
                         bank_name, bank_branch, bank_account_name, bank_account_number,
                         password_hash, latitude, longitude, location_accuracy_m, alerts_opt_in)
    VALUES (${fullName}, ${phone}, ${countyWard}, ${plotAcres}, ${contractStatus},
            ${bankName || null}, ${bankBranch || null}, ${bankAccountName || null},
            ${bankAccountNumber || null}, ${passwordHash},
            ${hasCoordinates ? latValue : null}, ${hasCoordinates ? lngValue : null},
            ${accuracy}, ${alertsOptIn})
    ON CONFLICT (phone_number) DO NOTHING
    RETURNING farmer_id
  `) as { farmer_id: string }[];

  if (inserted.length === 0) {
    return { error: 'That number already has a farmer account.', hint: 'login' };
  }

  await setFarmerSession(phone);
  redirect('/portal');
}

export async function logoutFarmer(): Promise<void> {
  await clearFarmerSession();
  redirect('/');
}

/**
 * Save the English/Kiswahili choice. The cookie is always written so guests and
 * the auth pages follow the same choice; the farmer row is updated when a
 * session exists.
 */
export async function setFarmerLanguage(formData: FormData): Promise<void> {
  const language = formData.get('language');
  if (!isLocale(language)) return;

  await setLocaleCookie(language);

  const farmerId = await sessionFarmerId();
  if (farmerId) {
    await sql`
      UPDATE farmers SET language = ${language} WHERE farmer_id = ${farmerId}
    `;
  }

  revalidatePath('/portal');
}

export async function updateFarmerProfile(formData: FormData): Promise<void> {
  const farmerId = await sessionFarmerId();
  if (!farmerId) return;

  const fullName = String(formData.get('full_name') || '').trim();
  const countyWard = String(formData.get('county_ward') || '').trim();
  const plotAcres = Number(formData.get('plot_size_acres'));
  if (fullName.length < 3 || !countyWard) return;
  if (!Number.isFinite(plotAcres) || plotAcres <= 0) return;

  const contractStatus =
    String(formData.get('contract_status') || '') === 'Contracted'
      ? 'Contracted'
      : 'Private / Independent';

  await sql`
    UPDATE farmers
    SET full_name = ${fullName},
        county_ward = ${countyWard},
        plot_size_acres = ${plotAcres},
        contract_status = ${contractStatus}
    WHERE farmer_id = ${farmerId}
  `;
  revalidatePath('/portal');
}

export async function updateFarmerBankDetails(formData: FormData): Promise<void> {
  // The farmer comes from the session, so a tampered hidden field cannot edit
  // somebody else's payout account.
  const farmerId = await sessionFarmerId();
  const bankName = String(formData.get('bank_name') || '').trim();
  const bankBranch = String(formData.get('bank_branch') || '').trim();
  const accountName = String(formData.get('bank_account_name') || '').trim();
  const accountNumber = String(formData.get('bank_account_number') || '').trim();

  if (!farmerId) return;

  await sql`
    UPDATE farmers SET bank_name = ${bankName || null},
        bank_branch = ${bankBranch || null},
        bank_account_name = ${accountName || null},
        bank_account_number = ${accountNumber || null}
    WHERE farmer_id = ${farmerId}
  `;
  revalidatePath('/portal');
  revalidatePath('/admin');
}

export async function createBooking(formData: FormData): Promise<void> {
  const farmerId = await sessionFarmerId();
  if (!farmerId) return;

  const factoryId = String(formData.get('factory_id'));
  const estTonnage = Number(formData.get('est_tonnage'));
  const harvestDate = String(formData.get('harvest_date'));
  const distanceBand = String(formData.get('distance_band'));
  const needCutters = formData.get('need_cutters') === 'on';
  const idempotencyKey = String(formData.get('idempotency_key') || '').trim();

  if (!factoryId || !harvestDate) return;
  if (!Number.isFinite(estTonnage) || estTonnage <= 0) return;

  // The idempotency key is generated when the booking form opens. A retry or a
  // double click reuses it, so the unique index stops a second identical row.
  await sql`
    INSERT INTO harvest_bookings (farmer_id, factory_id, est_tonnage, harvest_date, distance_band, need_cutters, use_factory_transport, idempotency_key)
    VALUES (${farmerId}, ${factoryId}, ${estTonnage}, ${harvestDate}, ${distanceBand}, ${needCutters}, TRUE, ${idempotencyKey || null})
    ON CONFLICT (idempotency_key) DO NOTHING
  `;
  revalidatePath('/portal');
}

// --- ADMIN / CLERK ACTIONS ---

export async function getAdminData(): Promise<AdminData> {
  const factories = (await sql`
    SELECT * FROM factories ORDER BY factory_name ASC
  `) as Factory[];

  const bookings = (await sql`
    SELECT b.*, fm.full_name, fm.phone_number, fc.factory_name, fc.price_per_tonne_kes
    FROM harvest_bookings b
    JOIN farmers fm ON b.farmer_id = fm.farmer_id
    JOIN factories fc ON b.factory_id = fc.factory_id
    ORDER BY b.created_at DESC
  `) as AdminBooking[];

  const farmers = await queryRows<Farmer>(
    `SELECT ${FARMER_COLUMNS} FROM farmers ORDER BY full_name ASC`,
  );

  return { factories, bookings, farmers };
}

export async function updateFactoryPrice(formData: FormData): Promise<void> {
  const factoryId = String(formData.get('factory_id'));
  const price = Number(formData.get('price_per_tonne_kes'));
  const avgDays = Number(formData.get('avg_payment_days'));
  const queueStatus = String(formData.get('queue_status'));

  await sql`
    UPDATE factories
    SET price_per_tonne_kes = ${price},
        avg_payment_days = ${avgDays},
        payment_speed_rating = ${
          avgDays <= 10
            ? `Fast (${avgDays} Days)`
            : avgDays <= 15
              ? `Moderate (${avgDays} Days)`
              : `Slow (${avgDays}+ Days)`
        },
        queue_status = ${queueStatus},
        last_updated = CURRENT_TIMESTAMP
    WHERE factory_id = ${factoryId}
  `;
  revalidatePath('/admin');
  revalidatePath('/portal');
  revalidatePath('/');
}

export async function logWeighbridgeAndPayout(formData: FormData): Promise<void> {
  const ticketNo = String(formData.get('ticket_no')).trim().toUpperCase();
  const bookingId = String(formData.get('booking_id'));
  const farmerId = String(formData.get('farmer_id')).trim().toUpperCase();
  const factoryId = String(formData.get('factory_id')).trim().toUpperCase();
  const grossTonnes = Number(formData.get('gross_tonnes'));
  const tareTonnes = Number(formData.get('tare_tonnes'));
  const trashPercent = Number(formData.get('trash_percent') || 0);
  const pricePerTonne = Number(formData.get('price_per_tonne_kes'));
  const transportKes = Number(formData.get('transport_kes') || 0);
  const harvestingKes = Number(formData.get('harvesting_kes') || 0);
  const inputLoanKes = Number(formData.get('input_loan_kes') || 0);
  const cessLevyKes = Number(formData.get('cess_levy_kes') || 0);
  const truckPlate = String(formData.get('factory_truck_plate') || '').toUpperCase();

  const delivery = (await sql`
    INSERT INTO deliveries_weighbridge (ticket_no, booking_id, farmer_id, factory_id, gross_tonnes, tare_tonnes, trash_percent)
    VALUES (${ticketNo}, ${bookingId}, ${farmerId}, ${factoryId}, ${grossTonnes}, ${tareTonnes}, ${trashPercent})
    RETURNING payable_tonnage
  `) as { payable_tonnage: string }[];

  const payableTonnage = delivery[0].payable_tonnage;

  await sql`
    INSERT INTO payouts_deductions (ticket_no, farmer_id, payable_tonnage, price_per_tonne_kes, transport_kes, harvesting_kes, input_loan_kes, cess_levy_kes)
    VALUES (${ticketNo}, ${farmerId}, ${payableTonnage}, ${pricePerTonne}, ${transportKes}, ${harvestingKes}, ${inputLoanKes}, ${cessLevyKes})
  `;

  await sql`
    UPDATE harvest_bookings
    SET status = 'Weighed & Delivered', factory_truck_plate = ${truckPlate}
    WHERE booking_id = ${bookingId}
  `;

  revalidatePath('/admin');
  revalidatePath('/portal');
  revalidatePath('/');
}
