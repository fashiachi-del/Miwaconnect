import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getAppData } from '@/lib/actions';
import { getLocaleCookie } from '@/lib/session';
import { LanguageSwitch } from '@/components/LanguagePicker';
import { createTranslator, localeTag, type Locale, type Translate } from '@/lib/i18n';
import PhotoCarousel from '@/components/PhotoCarousel';
import ScrollReveal from '@/components/ScrollReveal';
import ThemeToggle from '@/components/ThemeToggle';
import type { Factory } from '@/lib/types';

// The layout appends "| MiwaConnect Kenya", so the page names its own topic.
export const metadata: Metadata = {
  title: 'Know what your cane is worth',
  description:
    'Compare cane gate prices from Kenyan sugar factories, estimate transport, book a factory lorry and see every weighbridge deduction before you are paid.',
  alternates: { canonical: '/' },
};

const kes = (value: number, locale: Locale) => value.toLocaleString(localeTag(locale));

const fmtUpdate = (value: string, locale: Locale) =>
  new Date(value).toLocaleDateString(localeTag(locale), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Sprout() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="M12 21v-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 14C12 10.5 9.5 8 6 8c0 3.5 2.5 6 6 6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 13c0-3 2.2-5.5 5.5-5.5 0 3-2.2 5.5-5.5 5.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="7" cy="18" r="1.6" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.5" cy="18" r="1.6" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="M12 4v16M6 20h12M4 8h16M7 8l-3 6h6L7 8ZM17 8l-3 6h6l-3-6Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v12H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 8h16M15 13h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function LivePriceCard({
  factory,
  locale,
  t,
}: {
  factory: Factory;
  locale: Locale;
  t: Translate;
}) {
  const price = Number(factory.price_per_tonne_kes);
  const transport = Number(factory.transport_rate_0_15km);
  const net = price - transport;

  return (
    <article className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-line-strong">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium leading-tight text-ink">{factory.factory_name}</h3>
          <p className="mt-0.5 text-xs text-ink-soft">{factory.location}</p>
        </div>
        <span className="shrink-0 text-[11px] uppercase tracking-wide text-ink-soft">
          {t(factory.payment_speed_rating)}
        </span>
      </div>

      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="text-2xl font-medium tracking-tight text-ink">
          KES {kes(price, locale)}
        </span>
        <span className="text-xs text-ink-soft">{t('/ tonne')}</span>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-dashed border-line pt-3 text-xs">
        <div className="flex justify-between gap-3 text-ink-muted">
          <dt>{t('Factory transport (0–15 km)')}</dt>
          <dd className="tabular-nums">− KES {kes(transport, locale)}</dd>
        </div>
        <div className="flex justify-between gap-3 font-medium text-ink">
          <dt>{t('Est. net per tonne')}</dt>
          <dd className="tabular-nums">KES {kes(net, locale)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-ink-soft">
        <span>
          {t('Queue:')}{' '}
          <strong className="font-medium text-subtle-ink">{t(factory.queue_status)}</strong>
        </span>
        {/* Always visible: a hover-only arrow does not exist on a phone. */}
        <Link
          href="/portal"
          className="inline-flex items-center gap-1.5 font-medium text-ink-muted transition group-hover:text-ink"
        >
          {t('Compare in portal')}
          <Arrow />
        </Link>
      </div>
    </article>
  );
}

async function LivePrices({ locale, t }: { locale: Locale; t: Translate }) {
  let factories: Factory[] = [];

  try {
    const data = await getAppData();
    factories = data.factories;
  } catch (error) {
    console.error('Landing page could not load factory prices:', error);
  }

  if (factories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-8 text-center">
        <p className="text-sm font-medium text-ink">{t('Gate prices are being updated.')}</p>
        <p className="mt-1 text-sm text-ink-muted">
          {t('Open the farmer portal to see the latest rates, or try again in a moment.')}
        </p>
        <Link
          href="/portal"
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-inverse px-4 py-2 text-sm font-medium text-inverse-ink hover:bg-inverse-hover"
        >
          {t('Open the portal')} <Arrow />
        </Link>
      </div>
    );
  }

  // The newest clerk edit is the useful freshness signal for the whole grid.
  const latestUpdate = factories.reduce<string | null>((latest, factory) => {
    if (!factory.last_updated) return latest;
    return !latest || new Date(factory.last_updated) > new Date(latest) ? factory.last_updated : latest;
  }, null);

  return (
    <>
      {latestUpdate && (
        <p className="mb-3 text-xs text-ink-faint">
          {t('Rates last updated {date}', { date: fmtUpdate(latestUpdate, locale) })}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {factories.slice(0, 9).map((factory) => (
          <LivePriceCard key={factory.factory_id} factory={factory} locale={locale} t={t} />
        ))}
      </div>
    </>
  );
}

function PriceSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-52 animate-pulse rounded-2xl border border-line bg-subtle" />
      ))}
    </div>
  );
}

const steps = (t: Translate) => [
  {
    title: t('Register with your M-Pesa number'),
    body: t('No app to install. You get a farmer ID such as F-0001 the moment you sign up.'),
    icon: <Sprout />,
  },
  {
    title: t('Compare the real net price'),
    body: t('Pick your distance band and see gate price minus factory transport, side by side.'),
    icon: <ScaleIcon />,
  },
  {
    title: t('Book a factory lorry'),
    body: t('Send a harvest booking to the mill, with your tonnage, date and cutting crew needs.'),
    icon: <TruckIcon />,
  },
  {
    title: t('Track the ticket to the payout'),
    body: t('When the weighbridge ticket is entered, every deduction and your net cash appear.'),
    icon: <WalletIcon />,
  },
];

const faqs = (t: Translate) => [
  {
    q: t('Is MiwaConnect an official Kenya Sugar Board service?'),
    a: t('No. MiwaConnect is an independent tool for farmers and factory clerks. Gate prices are entered by clerks and can differ from KSB notices or the price on your contract. Always confirm the final rate with your factory before delivery.'),
  },
  {
    q: t('Do I need a smartphone or an app?'),
    a: t('You only need a browser. The portal is built to work on a basic phone, and nothing is installed. Your M-Pesa number and a password you choose are the login.'),
  },
  {
    q: t('How is my net payout calculated?'),
    a: t('Payable weight is gross weight minus tare, reduced by the trash percentage. That weight is multiplied by the factory price, then transport, harvesting, input advances and cess are deducted. The database calculates the figures when a clerk saves the ticket, so the same numbers appear on your screen.'),
  },
  {
    q: t('Why does each factory show a different price?'),
    a: t('Mills set their own gate prices, payment timelines and queue positions. Transport also changes with distance, which is why the portal compares net value for 0–15 km, 16–30 km and 31+ km.'),
  },
  {
    q: t('What happens if the price changes after I book?'),
    a: t('Your payout uses the price recorded on the weighbridge ticket on the day of delivery, not the price shown when you booked. The booking is your place in the queue; the ticket is the money.'),
  },
];

export default async function Home() {
  const locale = await getLocaleCookie();
  const t = createTranslator(locale);
  const STEPS = steps(t);
  const FAQS = faqs(t);
  // Illustrative settlement figures, computed rather than typed, so the maths
  // on the hero card always adds up.
  const grossTonnes = 24;
  const tareTonnes = 2.4;
  const trashPercent = 5;
  const pricePerTonne = 6100;
  const payable = Math.round((grossTonnes - tareTonnes) * (1 - trashPercent / 100) * 1000) / 1000;
  const grossValue = Math.round(payable * pricePerTonne);
  const transport = Math.round(payable * 1050);
  const cutters = 18000;
  const inputLoan = 7500;
  const cess = Math.round(grossValue * 0.01);
  const netPayout = grossValue - transport - cutters - inputLoan - cess;

  return (
    <div className="min-h-screen bg-surface text-ink selection:bg-inverse selection:text-inverse-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-inverse focus:px-4 focus:py-2 focus:text-sm focus:text-inverse-ink"
      >
        {t('Skip to content')}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
            <Image
              src="/logo.webp"
              alt="MiwaConnect"
              width={1024}
              height={1024}
              preload
              className="h-10 w-10 rounded-full sm:h-14 sm:w-14"
            />
            <span className="leading-tight">
              <span className="block text-sm font-medium tracking-tight">MiwaConnect</span>
              <span className="block text-[11px] text-ink-soft">Kenya</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-ink-muted lg:flex">
            <a href="#prices" className="hover:text-ink">{t('Gate prices')}</a>
            <a href="#how" className="hover:text-ink">{t('How it works')}</a>
            <a href="#deductions" className="hover:text-ink">{t('Payouts')}</a>
            <a href="#faq" className="hover:text-ink">{t('Questions')}</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/admin"
              className="hidden text-sm text-ink-muted hover:text-ink sm:inline-flex"
            >
              {t('Clerk login')}
            </Link>
            <ThemeToggle />
            <LanguageSwitch locale={locale} label={t('Language')} showLabel={false} />
            <Link
              href="/portal"
              className="inline-flex items-center gap-2 rounded-md bg-inverse px-3 py-2 text-sm font-medium text-inverse-ink transition hover:bg-inverse-hover sm:px-4"
            >
              <span className="sm:hidden">Portal</span>
              <span className="hidden sm:inline">{t('Farmer portal')}</span>
              <span className="hidden sm:inline-flex">
                <Arrow />
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <ScrollReveal />

        {/* NAME + WHAT IT IS, OVER THE PHOTO BAND */}
        <section className="relative isolate flex min-h-[540px] items-center overflow-hidden border-b border-line bg-surface sm:min-h-[620px] lg:min-h-[680px]">
          <PhotoCarousel />
          {/* Fades the photographs out from the top left so the words stay readable, never below 50%. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-br from-surface via-surface/88 to-surface/50"
          />
          <div className="relative mx-auto w-full max-w-5xl px-5 py-20 text-center sm:px-6 sm:py-24 lg:py-28">
            <h1 className="mx-auto text-[clamp(2.9rem,11.5vw,6.75rem)] font-medium leading-[0.98] tracking-tight">
              MiwaConnect
            </h1>
            {/* Motto: small caps between two rules, so it reads as a statement rather than a subtitle. */}
            <p className="mx-auto mt-4 flex items-center justify-center gap-3 text-[0.7rem] font-medium uppercase leading-relaxed tracking-[0.16em] text-ink sm:mt-5 sm:text-[0.95rem] sm:tracking-[0.26em]">
              <span aria-hidden="true" className="hidden h-px w-10 shrink-0 bg-ink-faint sm:block lg:w-14" />
              <span className="text-balance">
                {t('Bridging Farmers to Sugarcane Factories')}
              </span>
              <span aria-hidden="true" className="hidden h-px w-10 shrink-0 bg-ink-faint sm:block lg:w-14" />
            </p>
            <p className="mx-auto mt-6 max-w-[38rem] text-pretty text-[1.0625rem] leading-relaxed text-ink-muted sm:mt-8 sm:text-xl">
              {t(
                'A farmer-facing digital platform that registers independent (“private”), contracted sugarcane growers across Bungoma, Kakamega, Busia and Kisumu.',
              )}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-inverse px-10 py-4 text-base font-semibold tracking-tight text-inverse-ink transition hover:bg-inverse-hover sm:w-auto sm:min-w-44"
              >
                {t('Login')}
              </Link>
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-line-strong bg-surface/80 px-10 py-4 text-base font-semibold tracking-tight text-ink backdrop-blur transition hover:border-ink sm:w-auto sm:min-w-44"
              >
                {t('Register')}
              </Link>
            </div>
          </div>
        </section>

        {/* HERO */}
        <section>
          <div
            data-reveal
            className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-20"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
                {t('Built for Kenyan cane growers')}
              </p>

              <h2 className="mt-5 text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.6rem]">
                {t('Know what your cane is worth before the lorry leaves.')}
              </h2>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                {t(
                  'Compare gate prices from ten Kenyan sugar factories, see what transport really costs, book a factory lorry, and follow every weighbridge deduction down to the shilling.',
                )}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/portal"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-inverse px-6 py-3 text-sm font-medium text-inverse-ink transition hover:bg-inverse-hover sm:w-auto"
                >
                  {t('Check gate prices')} <Arrow />
                </Link>
                <a
                  href="#deductions"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-line-strong px-6 py-3 text-sm font-medium text-ink transition hover:border-ink sm:w-auto"
                >
                  {t('See how payouts work')}
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft">
                <li className="flex items-center gap-1.5"><Check /> {t('Free to use')}</li>
                <li className="flex items-center gap-1.5"><Check /> {t('No app to install')}</li>
                <li className="flex items-center gap-1.5"><Check /> {t('Works on any phone')}</li>
              </ul>

              <p className="mt-8 max-w-lg border-t border-line pt-5 text-xs leading-relaxed text-ink-soft">
                {t(
                  'Covering Mumias, Nzoia, Chemelil, Muhoroni, Sony, Kibos, Butali, Sukari, West Kenya and Transmara.',
                )}
              </p>
            </div>

            {/* SAMPLE SETTLEMENT CARD */}
            <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
              <div className="rounded-2xl border border-line bg-surface p-6 shadow-lg shadow-black/5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-ink-soft">
                      {t('Sample weighbridge statement')}
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {t('Ticket WB-2481 · Nzoia Sugar')}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wide text-ink-faint">
                    {t('Illustrative')}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-line p-3 text-xs">
                  <div>
                    <p className="text-ink-soft">{t('Gross weight')}</p>
                    <p className="mt-0.5 font-medium tabular-nums">{grossTonnes.toFixed(1)} t</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">{t('Tare')}</p>
                    <p className="mt-0.5 font-medium tabular-nums">{tareTonnes.toFixed(1)} t</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">{t('Trash deducted')}</p>
                    <p className="mt-0.5 font-medium tabular-nums">{trashPercent}%</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">{t('Payable weight')}</p>
                    <p className="mt-0.5 font-medium tabular-nums text-ink">{payable.toFixed(3)} t</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-muted">
                      {t('Gross value ({price}/t)', { price: kes(pricePerTonne, locale) })}
                    </dt>
                    <dd className="font-medium tabular-nums">KES {kes(grossValue, locale)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted">
                    <dt>{t('Factory transport')}</dt>
                    <dd className="tabular-nums">− KES {kes(transport, locale)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted">
                    <dt>{t('Cutters')}</dt>
                    <dd className="tabular-nums">− KES {kes(cutters, locale)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted">
                    <dt>{t('Input advance')}</dt>
                    <dd className="tabular-nums">− KES {kes(inputLoan, locale)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-ink-muted">
                    <dt>{t('Cess levy')}</dt>
                    <dd className="tabular-nums">− KES {kes(cess, locale)}</dd>
                  </div>
                </dl>

                <div className="mt-5 rounded-xl bg-inverse px-4 py-3.5 text-inverse-ink">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-inverse-muted">
                      {t('Net cash to farmer')}
                    </span>
                    <span className="text-xl font-medium tabular-nums">
                      KES {kes(netPayout, locale)}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
                  {t(
                    'Illustrative figures only. Your statement uses the price and deductions recorded against your own ticket.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="border-y border-line">
          <div
            data-reveal
            className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 px-4 py-8 sm:px-6 lg:grid-cols-4"
          >
            {[
              { value: '10', label: t('sugar factories compared') },
              { value: '3', label: t('transport distance bands') },
              { value: '100%', label: t('of deductions shown') },
              { value: '1', label: t('M-Pesa number to sign in') },
            ].map((stat) => (
              <div key={stat.label} className="px-2 text-center lg:border-l lg:border-line lg:first:border-l-0">
                <p className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs text-ink-soft">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* LIVE PRICES */}
        <section id="prices" className="scroll-mt-24">
          <div data-reveal className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
                  {t('Today at the gate')}
                </p>
                <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
                  {t('Cane prices, side by side.')}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
                  {t(
                    'Gate price per tonne and the estimated net after factory transport for a 0–15 km farm. Rates are maintained by factory clerks and update as the season moves.',
                  )}
                </p>
              </div>
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 rounded-md border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:border-ink"
              >
                {t('Compare all bands')} <Arrow />
              </Link>
            </div>

            <div className="mt-8">
              <Suspense fallback={<PriceSkeleton />}>
                <LivePrices locale={locale} t={t} />
              </Suspense>
            </div>

            <p className="mt-6 text-xs text-ink-faint">
              {t(
                'Net figures subtract factory transport only. Cutting, input advances and cess are shown on your weighbridge statement.',
              )}
            </p>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="scroll-mt-24 border-y border-line">
          <div data-reveal className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
                {t('From shamba to payout')}
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
                {t('Four steps, no paperwork shuffle.')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {t(
                  'The portal replaces the phone calls and the notebook: one place for the price you were offered, the lorry you booked, and the money the factory says you earned.',
                )}
              </p>
            </div>

            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-line p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-subtle text-subtle-ink">
                      {step.icon}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-ink-faint">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-medium leading-snug">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FIELD NOTE — the one rule the product is built around */}
        <section className="border-y border-line">
          <div data-reveal className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
              {t('The rule we build around')}
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-balance text-2xl italic leading-snug tracking-tight sm:text-3xl">
              {t('A farmer should never have to guess what the factory paid for.')}
            </p>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted">
              {t(
                'Weights, transport, cutters, advances and cess are recorded once, on the ticket, and the same figures are shown to the grower and the clerk. Nobody retypes a payout.',
              )}
            </p>
          </div>
        </section>

        {/* DEDUCTIONS */}
        <section id="deductions" className="scroll-mt-24">
          <div
            data-reveal
            className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
                {t('No mystery arithmetic')}
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
                {t('Every shilling has a name and a line.')}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {t(
                  'Factory deductions used to arrive as a single number at the end of the season. Here they arrive as a statement: weights, transport, cutters, input advances and cess, each one visible before you accept the payment.',
                )}
              </p>

              <ul className="mt-7 space-y-3 text-sm">
                {[
                  t('Payable weight calculated from gross, tare and trash — not retyped by hand.'),
                  t('Transport compared across 0–15 km, 16–30 km and 31+ km before booking.'),
                  t('The same stored figures power the clerk view and the farmer statement.'),
                  t('A failed ticket entry cannot quietly invent a different payout.'),
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-ink-soft">
                      <Check />
                    </span>
                    <span className="text-ink-muted">{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/portal"
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-inverse px-5 py-2.5 text-sm font-medium text-inverse-ink hover:bg-inverse-hover"
              >
                {t('Open your statement')} <Arrow />
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                  {t('How the net is built')}
                </p>
                <span className="text-[10px] uppercase tracking-wide text-ink-faint">
                  {t('Stored in the database')}
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5">
                  <span className="text-ink-muted">{t('Payable weight × price')}</span>
                  <span className="font-medium tabular-nums">{t('Gross value')}</span>
                </div>
                {['Factory transport', 'Harvesting / cutters', 'Input advance', 'Cess / levy'].map((line) => (
                  <div key={line} className="flex items-center justify-between px-3">
                    <span className="text-ink-muted">{t(line)}</span>
                    <span className="font-medium tabular-nums text-ink-soft">{t('deducted')}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl bg-inverse px-3 py-3 text-inverse-ink">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    {t('Net payout')}
                  </span>
                  <span className="font-medium tabular-nums">{t('what reaches you')}</span>
                </div>
              </div>

              <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
                {t(
                  'Gross value and net payout are generated columns. They are recalculated by Postgres whenever a ticket is saved, so the statement cannot drift from the inputs.',
                )}
              </p>
            </div>
          </div>
        </section>

        {/* FOR CLERKS */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div data-reveal className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-line">
            <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
                  {t('For clerks and factory offices')}
                </p>
                <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
                  {t('One dashboard for prices, queues and tickets.')}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted">
                  {t(
                    'Update a mill gate price, change its queue status, then enter the weighbridge ticket once. The farmer sees the result immediately, with the arithmetic already done.',
                  )}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-md bg-inverse px-5 py-2.5 text-sm font-medium text-inverse-ink transition hover:bg-inverse-hover"
                  >
                    {t('Clerk dashboard')} <Arrow />
                  </Link>
                  <a
                    href="#faq"
                    className="inline-flex items-center gap-2 rounded-md border border-line-strong px-5 py-2.5 text-sm font-medium text-ink hover:border-ink"
                  >
                    {t('Read the questions')}
                  </a>
                </div>
              </div>

              <ul className="grid gap-3 self-center">
                {[
                  t('Prices and payment-speed ratings in one list'),
                  t('Weighbridge entry with generated deductions'),
                  t('Bookings and truck plates visible to both sides'),
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-xl border border-line p-3.5 text-sm text-ink-muted">
                    <span className="mt-0.5 text-ink-soft">
                      <Check />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-line">
          <div data-reveal className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
              {t('Straight answers')}
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
              {t('Questions farmers ask first.')}
            </h2>

            <div className="mt-8 space-y-3">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group rounded-2xl border border-line bg-surface p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span className="shrink-0 text-ink-soft transition group-open:rotate-45">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                        <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-ink-muted">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <div
            data-reveal
            className="mx-auto max-w-6xl rounded-2xl border border-line p-8 text-center sm:p-12"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-subtle text-subtle-ink">
              <Sprout />
            </div>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">
              {t('Better prices start with better information.')}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
              {t(
                'Sign in with your M-Pesa number, compare the mills, and keep the paperwork where you can see it.',
              )}
            </p>
            <p className="mx-auto mt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              Bungoma · Kakamega · Busia · Kisumu
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 rounded-md bg-inverse px-6 py-3 text-sm font-medium text-inverse-ink hover:bg-inverse-hover"
              >
                {t('Enter the farmer portal')} <Arrow />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-md border border-line-strong px-6 py-3 text-sm font-medium text-ink hover:border-ink"
              >
                {t('I am a clerk')}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <Image
              src="/logo.webp"
              alt="MiwaConnect Kenya"
              width={1024}
              height={1024}
              className="h-auto w-48 rounded-full"
            />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-ink-soft">
              {t(
                'A clearer view of cane prices, factory bookings and weighbridge payouts for Kenyan growers and the clerks who serve them.',
              )}
            </p>
          </div>

          <div className="text-xs">
            <p className="font-medium uppercase tracking-wider text-ink-faint">{t('Explore')}</p>
            <ul className="mt-3 space-y-2 text-ink-muted">
              <li><a href="#prices" className="hover:text-ink">{t('Gate prices')}</a></li>
              <li><a href="#how" className="hover:text-ink">{t('How it works')}</a></li>
              <li><a href="#deductions" className="hover:text-ink">{t('Payout calculations')}</a></li>
              <li><Link href="/portal" className="hover:text-ink">{t('Farmer portal')}</Link></li>
              <li><Link href="/admin" className="hover:text-ink">{t('Clerk dashboard')}</Link></li>
            </ul>
          </div>

          <div className="text-xs leading-relaxed text-ink-soft">
            <p className="font-medium uppercase tracking-wider text-ink-faint">
              {t('A note on prices')}
            </p>
            <p className="mt-3">
              {t(
                'Prices shown here are indicative and maintained by factory clerks. They can differ from Kenya Sugar Board notices or your contract. Confirm the final rate with your factory before delivery.',
              )}
            </p>
            <p className="mt-4 text-ink-faint">© MiwaConnect Kenya</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
