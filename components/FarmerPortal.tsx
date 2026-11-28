'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  registerOrLoginFarmer,
  createBooking,
  updateFarmerBankDetails,
} from '@/lib/actions';
import type { AppData, Factory } from '@/lib/types';
import PendingButton from './PendingButton';

const DISTANCE_BANDS = ['0-15 km', '16-30 km', '31+ km'] as const;
type DistanceBand = (typeof DISTANCE_BANDS)[number];

const TABS = ['prices', 'bookings', 'payouts', 'account'] as const;
type Tab = (typeof TABS)[number];

// Farmers decide on net cash, payment speed or queue length, so the list can be
// ordered by whichever of the three they care about.
const SORTS = ['net', 'payment', 'queue'] as const;
type Sort = (typeof SORTS)[number];

const SORT_LABELS: Record<Sort, string> = {
  net: 'Best net first',
  payment: 'Fastest payment',
  queue: 'Shortest queue',
};

const QUEUE_WEIGHT: Record<string, number> = { Low: 0, Medium: 1, High: 2 };

const TAB_LABELS: Record<Tab, string> = {
  prices: 'Prices',
  bookings: 'Bookings',
  payouts: 'Deductions',
  account: 'Bank',
};

// Inputs share one shell so the forms read as part of the landing page.
const FIELD_CLASS =
  'mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none';

const CARD_CLASS = 'rounded-2xl border border-line bg-surface';

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-md bg-inverse px-4 py-2.5 text-sm font-medium text-inverse-ink transition hover:bg-inverse-hover';

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-md border border-line-strong px-4 py-2.5 text-sm font-medium text-ink transition hover:border-ink';

const NOTICE_CLASS =
  'rounded-md border border-red-300 bg-red-50 p-2.5 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200';

const HINT_CLASS =
  'rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200';

// Bookings run from "Pending Confirmation" to "Weighed & Delivered". The tone
// says which end of that queue a farmer is at before the words are read.
function statusTone(status: string) {
  const s = status.toLowerCase();
  if (s.includes('cancel') || s.includes('reject')) {
    return 'bg-red-50 text-red-800 dark:bg-red-500/10 dark:text-red-200';
  }
  if (s.includes('weigh') || s.includes('deliver') || s.includes('paid')) {
    return 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200';
  }
  if (s.includes('assign') || s.includes('confirm') || s.includes('truck')) {
    return 'bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-200';
  }
  return 'bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200';
}

// Kenyan date format, rather than the visitor's browser locale.
const fmtDate = (value: string) =>
  new Date(value).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' });

export default function FarmerPortal({
  initialData,
  initialMode = null,
}: {
  initialData: AppData;
  initialMode?: 'register' | null;
}) {
  const router = useRouter();
  const { factories, farmer, bookings, payouts } = initialData;
  const [distanceBand, setDistanceBand] = useState<DistanceBand>('0-15 km');
  const [sortBy, setSortBy] = useState<Sort>('net');
  const [selectedFactory, setSelectedFactory] = useState<Factory | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('prices');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState(false);

  const bankLast4 = farmer?.bank_account_number?.slice(-4) ?? '';
  const hasBankAccount = Boolean(farmer?.bank_name && bankLast4);

  const getTransportRate = (f: Factory) => {
    if (distanceBand === '0-15 km') return Number(f.transport_rate_0_15km || 750);
    if (distanceBand === '16-30 km') return Number(f.transport_rate_16_30km || 1050);
    return Number(f.transport_rate_31_plus_km || 1350);
  };

  // Price, transport and net are derived together so every card and the sort
  // order always describe the same numbers.
  const priceRows = factories.map((f) => {
    const gross = Number(f.price_per_tonne_kes);
    const transport = getTransportRate(f);
    return { factory: f, gross, transport, net: gross - transport };
  });

  const sortedRows = [...priceRows].sort((a, b) => {
    if (sortBy === 'payment') return Number(a.factory.avg_payment_days) - Number(b.factory.avg_payment_days);
    if (sortBy === 'queue') {
      const byQueue =
        (QUEUE_WEIGHT[a.factory.queue_status] ?? 1) - (QUEUE_WEIGHT[b.factory.queue_status] ?? 1);
      if (byQueue !== 0) return byQueue;
    }
    return b.net - a.net;
  });

  const bestNet = priceRows.length > 0 ? Math.max(...priceRows.map((row) => row.net)) : 0;
  const latestUpdate = factories.reduce<string | null>((latest, f) => {
    if (!f.last_updated) return latest;
    return !latest || new Date(f.last_updated) > new Date(latest) ? f.last_updated : latest;
  }, null);

  const nets = priceRows.map((row) => row.net).sort((a, b) => a - b);
  const medianNet = nets.length
    ? nets.length % 2 === 1
      ? nets[(nets.length - 1) / 2]
      : Math.round((nets[nets.length / 2 - 1] + nets[nets.length / 2]) / 2)
    : 0;

  async function handleAuth(formData: FormData) {
    const res = await registerOrLoginFarmer(formData);
    if ('farmer' in res) {
      setAuthError('');
      router.push(`/portal?phone=${encodeURIComponent(res.farmer.phone_number)}`);
      return;
    }
    setAuthError(res.error);
  }

  return (
    <div className="min-h-screen bg-background pb-20 text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="group leading-tight">
            <span className="block text-sm font-medium tracking-tight group-hover:text-ink-muted">
              MiwaConnect Kenya
            </span>
            <span className="block text-[11px] text-ink-soft">
              Prices, trucks and weighbridge payouts
            </span>
          </Link>

          {farmer ? (
            <div className="text-right text-xs">
              <span className="rounded-md bg-subtle px-2 py-1 font-mono text-[11px] text-subtle-ink">
                {farmer.farmer_id}
              </span>
              <div className="mt-1 font-medium">{farmer.full_name}</div>
            </div>
          ) : (
            <Link href="/admin" className="text-xs text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              Clerk / Admin
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        {/* Farmer quick login / auto-register */}
        {!farmer ? (
          <section id="farmer-signin" className={`${CARD_CLASS} scroll-mt-20 p-5`}>
            <h2 className="text-lg font-medium tracking-tight">
              {initialMode === 'register' ? 'Create your free farmer account' : 'Log in to your farmer account'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {initialMode === 'register'
                ? 'Your farmer ID is issued as soon as you submit. Only your M-Pesa number is required; the rest can wait until later.'
                : 'No password — your M-Pesa phone number brings up your farmer ID, bookings and payouts.'}
            </p>
            {authNotice && (
              <p className={`${HINT_CLASS} mt-4`}>
                Enter your M-Pesa number below to get a farmer ID first — the truck booking is tied
                to that ID.
              </p>
            )}
            <form action={handleAuth} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                name="phone_number"
                required
                autoFocus={initialMode !== 'register'}
                placeholder="M-Pesa phone (+2547…)"
                className={FIELD_CLASS}
              />
              <input
                name="full_name"
                autoFocus={initialMode === 'register'}
                placeholder="Full name (required if new)"
                className={FIELD_CLASS}
              />
              <input
                name="county_ward"
                placeholder="County / ward (e.g. Bungoma – Kanduyi)"
                className={FIELD_CLASS}
              />
              <input
                name="plot_size_acres"
                type="number"
                step="0.1"
                placeholder="Farm size (acres)"
                className={FIELD_CLASS}
              />
              <select name="contract_status" className={`${FIELD_CLASS} sm:col-span-2`}>
                <option value="Private / Independent">Private / independent cane</option>
                <option value="Contracted">Contracted outgrower</option>
              </select>

              {/* Optional at signup; editable later under the Bank tab. */}
              <fieldset className="space-y-2 border-t border-line pt-3 sm:col-span-2">
                <legend className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                  Bank details for payouts (optional)
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input name="bank_name" placeholder="Bank name (e.g. Equity)" className={FIELD_CLASS} />
                  <input name="bank_branch" placeholder="Branch (e.g. Bungoma)" className={FIELD_CLASS} />
                  <input name="bank_account_name" placeholder="Account name" className={FIELD_CLASS} />
                  <input
                    name="bank_account_number"
                    inputMode="numeric"
                    placeholder="Account number"
                    className={FIELD_CLASS}
                  />
                </div>
              </fieldset>
              {authError && <p className={`${NOTICE_CLASS} sm:col-span-2`}>{authError}</p>}
              <PendingButton
                pendingLabel="Checking your number…"
                className={`${PRIMARY_BUTTON} sm:col-span-2`}
              >
                Continue &amp; get farmer ID
              </PendingButton>
            </form>
          </section>
        ) : (
          <div className={`${CARD_CLASS} flex gap-1.5 p-1.5`}>
            {TABS.map((tab) => {
              const count =
                tab === 'bookings' ? bookings.length : tab === 'payouts' ? payouts.length : null;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 whitespace-nowrap rounded-lg px-1 py-2 text-xs font-medium transition sm:text-sm ${
                    activeTab === tab
                      ? 'bg-inverse text-inverse-ink'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {TAB_LABELS[tab]}
                  {count !== null && <span className="hidden sm:inline"> ({count})</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Tab 1: factory price and transport comparison */}
        {activeTab === 'prices' && (
          <section className="space-y-4">
            <div className={`${CARD_CLASS} flex flex-wrap items-center justify-between gap-2 p-4`}>
              <span className="text-sm font-medium">Distance from farm to factory</span>
              <div className="flex gap-1.5">
                {DISTANCE_BANDS.map((band) => (
                  <button
                    key={band}
                    onClick={() => setDistanceBand(band)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      distanceBand === band
                        ? 'bg-inverse text-inverse-ink'
                        : 'bg-subtle text-subtle-ink hover:text-ink'
                    }`}
                  >
                    {band}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SORTS.map((sort) => (
                <button
                  key={sort}
                  onClick={() => setSortBy(sort)}
                  aria-pressed={sortBy === sort}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                    sortBy === sort
                      ? 'border-ink bg-inverse text-inverse-ink'
                      : 'border-line-strong text-ink-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {SORT_LABELS[sort]}
                </button>
              ))}
              {latestUpdate && (
                <span className="ml-auto text-xs text-ink-faint">
                  Prices updated {fmtDate(latestUpdate)}
                </span>
              )}
            </div>

            <div className="grid gap-3">
              {sortedRows.map(({ factory: f, gross, transport, net: netPerTonne }) => {
                const vsMedian = netPerTonne - medianNet;
                return (
                  <div
                    key={f.factory_id}
                    className={`${CARD_CLASS} flex flex-col justify-between gap-4 p-5 transition hover:border-line-strong sm:flex-row`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-medium leading-tight">{f.factory_name}</h3>
                        <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-medium text-subtle-ink">
                          {f.payment_speed_rating}
                        </span>
                        {/* Only the top net for the chosen distance band earns this. */}
                        {netPerTonne === bestNet && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                            Best net here
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {f.location} • Queue: <strong className="font-medium text-ink-muted">{f.queue_status}</strong>
                      </p>
                      <div className="mt-3 space-y-1 text-sm">
                        <div className="flex justify-between gap-6 sm:justify-start sm:gap-2">
                          <span className="text-ink-muted">Gate price</span>
                          <strong className="font-medium tabular-nums">
                            KES {gross.toLocaleString('en-KE')}/t
                          </strong>
                        </div>
                        <div className="flex justify-between gap-6 text-ink-muted sm:justify-start sm:gap-2">
                          <span>Factory transport ({distanceBand})</span>
                          <span className="tabular-nums">− KES {transport.toLocaleString('en-KE')}/t</span>
                        </div>
                        <div className="flex justify-between gap-6 border-t border-dashed border-line pt-1.5 font-medium text-ink sm:justify-start sm:gap-2">
                          <span>Est. net before cutters</span>
                          <span className="tabular-nums">
                            KES {netPerTonne.toLocaleString('en-KE')}/tonne
                          </span>
                        </div>
                        {/* Position against the middle mill: an absolute number alone
                            is hard to judge across ten factories. */}
                        <p className="text-xs text-ink-faint">
                          {Math.abs(vsMedian) < 1
                            ? 'Level with the median mill'
                            : `${vsMedian > 0 ? '+' : '−'}KES ${Math.abs(vsMedian).toLocaleString('en-KE')} vs the median mill`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <button
                        onClick={() => {
                          if (!farmer) {
                            // A banner beside the form beats a browser alert: it stays
                            // on screen while the farmer types.
                            setAuthNotice(true);
                            document
                              .getElementById('farmer-signin')
                              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            return;
                          }
                          setSelectedFactory(f);
                        }}
                        className={`${PRIMARY_BUTTON} w-full sm:w-auto`}
                      >
                        Request factory truck
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Booking modal */}
        {selectedFactory && farmer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className={`${CARD_CLASS} w-full max-w-md space-y-4 p-5`}>
              <h3 className="text-lg font-medium">Book harvest — {selectedFactory.factory_name}</h3>
              <form
                action={async (fd) => {
                  await createBooking(fd);
                  setSelectedFactory(null);
                  setActiveTab('bookings');
                  router.refresh();
                }}
                className="space-y-3"
              >
                <input type="hidden" name="farmer_id" value={farmer.farmer_id} />
                <input type="hidden" name="factory_id" value={selectedFactory.factory_id} />
                <input type="hidden" name="distance_band" value={distanceBand} />
                <label className="block text-xs font-medium text-ink-muted">
                  Estimated tonnage (tonnes)
                  <input
                    name="est_tonnage"
                    type="number"
                    step="0.5"
                    inputMode="decimal"
                    required
                    placeholder="e.g. 25"
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="block text-xs font-medium text-ink-muted">
                  Preferred harvest date
                  <input name="harvest_date" type="date" required className={FIELD_CLASS} />
                </label>
                <label className="flex items-center gap-2 text-sm text-ink-muted">
                  <input type="checkbox" name="need_cutters" /> Need a local cane-cutting crew arranged
                </label>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFactory(null)}
                    className={`${SECONDARY_BUTTON} flex-1`}
                  >
                    Cancel
                  </button>
                  <PendingButton pendingLabel="Sending booking…" className={`${PRIMARY_BUTTON} flex-1`}>
                    Confirm booking
                  </PendingButton>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: bookings tracker */}
        {activeTab === 'bookings' && farmer && (
          <section className="space-y-3">
            {bookings.length === 0 && (
              <div className={`${CARD_CLASS} p-6 text-center`}>
                <p className="text-sm font-medium">No harvest bookings yet.</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
                  A booking holds your place in the factory queue. Pick a mill in the Prices tab and
                  request its truck — it will appear here with its status.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('prices')}
                  className={`${PRIMARY_BUTTON} mt-4`}
                >
                  Compare factory prices
                </button>
              </div>
            )}
            {bookings.map((b) => (
              <div
                key={b.booking_id}
                className={`${CARD_CLASS} flex items-center justify-between gap-3 p-5`}
              >
                <div>
                  <div className="font-mono text-xs text-ink-soft">
                    {b.booking_id} • {fmtDate(b.harvest_date)}
                  </div>
                  <div className="font-medium">
                    {b.factory_name} ({b.est_tonnage} tonnes)
                  </div>
                  <div className="text-xs text-ink-soft">Distance: {b.distance_band}</div>
                  {b.factory_truck_plate && (
                    <div className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-0.5 font-mono text-xs text-ink">
                      <span className="font-sans text-[10px] uppercase tracking-wide text-ink-soft">
                        Truck
                      </span>
                      {b.factory_truck_plate}
                    </div>
                  )}
                </div>
                <span
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${statusTone(b.status)}`}
                >
                  {b.status}
                </span>
              </div>
            ))}
          </section>
        )}

        {/* Tab 3: weighbridge and transparent deductions */}
        {activeTab === 'payouts' && farmer && (
          <section className="space-y-3">
            {payouts.length === 0 && (
              <div className={`${CARD_CLASS} p-6 text-center`}>
                <p className="text-sm font-medium">No weighbridge tickets yet.</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
                  When your cane is weighed, the clerk enters the ticket and every deduction appears
                  here — gross value, transport, cutters, advances and cess, down to the shilling.
                </p>
                <Link href="/#deductions" className={`${SECONDARY_BUTTON} mt-4`}>
                  See how a payout is built
                </Link>
              </div>
            )}
            {payouts.map((p) => (
              <div key={p.ticket_no} className={`${CARD_CLASS} p-5`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-xs text-ink-soft">Ticket #{p.ticket_no}</div>
                    <div className="font-medium">{p.factory_name}</div>
                  </div>
                  <div className="text-xs text-ink-soft">{fmtDate(p.delivery_date)}</div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-subtle p-3">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-subtle-ink">
                    Net cash payable
                  </span>
                  <span className="text-lg font-medium tabular-nums text-ink">
                    KES {Number(p.net_payout_kes).toLocaleString('en-KE')}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">
                      Payable weight
                      {Number(p.trash_percent) > 0
                        ? ` (${Number(p.trash_percent)}% trash deducted)`
                        : ''}
                    </span>
                    <strong className="font-medium tabular-nums">
                      {Number(p.payable_tonnage).toFixed(3)} T
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Gross value</span>
                    <strong className="font-medium tabular-nums">
                      KES {Number(p.gross_kes).toLocaleString('en-KE')}
                    </strong>
                  </div>
                  {[
                    ['Factory transport', p.transport_kes],
                    ['Harvesting / cutters', p.harvesting_kes],
                    ['Input advance', p.input_loan_kes],
                    ['Cess / levy', p.cess_levy_kes],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="flex justify-between text-ink-muted">
                      <span>{label}</span>
                      <span className="tabular-nums">− KES {Number(value).toLocaleString('en-KE')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Tab 4: bank details for factory payouts */}
        {activeTab === 'account' && farmer && (
          <section className="space-y-3">
            <form action={updateFarmerBankDetails} className={`${CARD_CLASS} space-y-4 p-5`}>
              <div>
                <h2 className="text-lg font-medium tracking-tight">Bank details for payouts</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Most factories pay outgrowers by bank transfer. Keep this account current so your
                  cane payment is not delayed.
                </p>
              </div>
              <input type="hidden" name="farmer_id" value={farmer.farmer_id} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-ink-muted">
                  Bank name
                  <input
                    name="bank_name"
                    required
                    defaultValue={farmer.bank_name ?? ''}
                    placeholder="e.g. Equity Bank"
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="block text-xs font-medium text-ink-muted">
                  Branch
                  <input
                    name="bank_branch"
                    defaultValue={farmer.bank_branch ?? ''}
                    placeholder="e.g. Bungoma"
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="block text-xs font-medium text-ink-muted">
                  Account name
                  <input
                    name="bank_account_name"
                    required
                    defaultValue={farmer.bank_account_name ?? farmer.full_name}
                    placeholder="Name on the account"
                    className={FIELD_CLASS}
                  />
                </label>
                <label className="block text-xs font-medium text-ink-muted">
                  Account number
                  <input
                    name="bank_account_number"
                    required
                    inputMode="numeric"
                    defaultValue={farmer.bank_account_number ?? ''}
                    placeholder="e.g. 0123456789"
                    className={FIELD_CLASS}
                  />
                </label>
              </div>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-ink-soft">
                  {hasBankAccount
                    ? `Saved: ${farmer.bank_name} • account ending ${bankLast4}`
                    : 'No bank account saved yet.'}
                </span>
                <PendingButton
                  pendingLabel="Saving bank details…"
                  className={`${PRIMARY_BUTTON} w-full sm:w-auto`}
                >
                  Save bank details
                </PendingButton>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
