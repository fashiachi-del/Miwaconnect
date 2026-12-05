import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAdminData, updateFactoryPrice } from '@/lib/actions';
import WeighbridgeForm from '@/components/WeighbridgeForm';
import PendingButton from '@/components/PendingButton';

// The dashboard sits behind a PIN, so it must never appear in search results.
export const metadata: Metadata = {
  title: 'Clerk dashboard',
  description: 'Update factory gate prices, queue status and weighbridge tickets.',
  robots: { index: false, follow: false },
};

// Shared shells so the clerk dashboard matches the farmer-facing pages.
const CARD_CLASS = 'rounded-2xl border border-line bg-surface p-5';
const FIELD_CLASS =
  'rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none';
const PRIMARY_BUTTON =
  'rounded-md bg-inverse px-4 py-2.5 text-sm font-medium text-inverse-ink transition hover:bg-inverse-hover';

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ pin?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-ink-muted">Loading clerk dashboard…</p>
        </div>
      }
    >
      <AdminDashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ pin?: string }>;
}) {
  const resolved = await searchParams;
  if (resolved.pin !== (process.env.ADMIN_PIN || '2026')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4 text-ink">
        <form className={`${CARD_CLASS} w-full max-w-sm space-y-3`}>
          <h1 className="text-lg font-medium tracking-tight">Clerk / admin access</h1>
          <input
            name="pin"
            type="password"
            placeholder="Enter admin PIN"
            className={`${FIELD_CLASS} w-full`}
          />
          <button type="submit" className={`${PRIMARY_BUTTON} w-full`}>
            Unlock dashboard
          </button>
        </form>
      </div>
    );
  }

  const { factories, bookings, farmers } = await getAdminData();

  return (
    <div className="min-h-screen bg-background p-4 text-ink sm:p-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-medium tracking-tight">
            MiwaConnect — Clerk &amp; price control panel
          </h1>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              ← Home
            </Link>
            <Link
              href="/portal"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Farmer view
            </Link>
          </div>
        </header>

        {/* Section 1: update factory prices and queues */}
        <section className={`${CARD_CLASS} space-y-4`}>
          <h2 className="text-lg font-medium tracking-tight">1. Update factory gate prices &amp; payment speed</h2>
          <div className="grid gap-3">
            {factories.map((f) => (
              <form
                key={f.factory_id}
                action={updateFactoryPrice}
                className="grid grid-cols-1 items-center gap-2 border-b border-line pb-3 last:border-0 last:pb-0 sm:grid-cols-5"
              >
                <input type="hidden" name="factory_id" value={f.factory_id} />
                <div className="font-medium">{f.factory_name}</div>
                <input
                  name="price_per_tonne_kes"
                  type="number"
                  inputMode="decimal"
                  defaultValue={f.price_per_tonne_kes}
                  className={FIELD_CLASS}
                />
                <input
                  name="avg_payment_days"
                  type="number"
                  inputMode="numeric"
                  defaultValue={f.avg_payment_days}
                  className={FIELD_CLASS}
                />
                <select name="queue_status" defaultValue={f.queue_status} className={FIELD_CLASS}>
                  <option value="Low">Low queue</option>
                  <option value="Medium">Medium queue</option>
                  <option value="High">High queue</option>
                </select>
                <PendingButton pendingLabel="Updating…" className={PRIMARY_BUTTON}>
                  Save
                </PendingButton>
              </form>
            ))}
          </div>
        </section>

        {/* Section 2: enter weighbridge ticket and deductions */}
        <section className={`${CARD_CLASS} space-y-4`}>
          <h2 className="text-lg font-medium tracking-tight">2. Log weighbridge ticket &amp; factory deductions</h2>
          <p className="text-sm text-ink-muted">
            Pick the booking first — the farmer and mill fill themselves in.
          </p>
          <WeighbridgeForm bookings={bookings} />
        </section>

        {/* Section 3: farmer payout bank accounts */}
        <section className={`${CARD_CLASS} space-y-4`}>
          <h2 className="text-lg font-medium tracking-tight">3. Farmer payout bank accounts</h2>
          {farmers.length > 0 && (
            <p className="text-sm text-ink-muted">
              {farmers.length} {farmers.length === 1 ? 'farmer' : 'farmers'} registered ·{' '}
              {farmers.filter((f) => f.bank_account_number).length} with bank details on file
            </p>
          )}
          {farmers.length === 0 ? (
            <p className="text-sm text-ink-muted">No farmers registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-soft">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Farmer</th>
                    <th className="py-2 pr-3 font-medium">Phone</th>
                    <th className="py-2 pr-3 font-medium">Bank</th>
                    <th className="py-2 pr-3 font-medium">Branch</th>
                    <th className="py-2 pr-3 font-medium">Account name</th>
                    <th className="py-2 font-medium">Account no.</th>
                  </tr>
                </thead>
                <tbody>
                  {farmers.map((f) => (
                    <tr key={f.farmer_id} className="border-b border-line align-top last:border-0">
                      <td className="py-2 pr-3">
                        <div className="font-medium">{f.full_name}</div>
                        <div className="font-mono text-xs text-ink-soft">{f.farmer_id}</div>
                      </td>
                      <td className="whitespace-nowrap py-2 pr-3">{f.phone_number}</td>
                      <td className="py-2 pr-3">{f.bank_name ?? '—'}</td>
                      <td className="py-2 pr-3">{f.bank_branch ?? '—'}</td>
                      <td className="py-2 pr-3">{f.bank_account_name ?? '—'}</td>
                      <td className="whitespace-nowrap py-2 font-mono">{f.bank_account_number ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
