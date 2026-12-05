import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { createTranslator, DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import { LanguageSwitch } from './LanguagePicker';
import ThemeToggle from './ThemeToggle';

/**
 * The shell shared by the login and register pages: the same header, brand
 * panel and form card, so the two pages differ only in their fields and copy.
 */
export default function AuthFrame({
  eyebrow,
  title,
  intro,
  points,
  footnote,
  children,
  locale = DEFAULT_LOCALE,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  points: string[];
  footnote?: ReactNode;
  children: ReactNode;
  locale?: Locale;
}) {
  const t = createTranslator(locale);

  return (
    <div className="flex min-h-screen flex-col bg-background text-ink">
      <header className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.webp"
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 rounded-full"
            />
            <span className="leading-tight">
              <span className="block text-sm font-medium tracking-tight">MiwaConnect Kenya</span>
              <span className="hidden text-[11px] text-ink-soft sm:block">
                {t('Bridging farmers to sugarcane factories')}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center rounded-md border border-line px-3 py-2 text-xs font-medium text-ink-muted transition hover:border-line-strong hover:text-ink"
            >
              {t('← Prices')}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[0.9fr_1fr] lg:gap-14 lg:py-16">
        <aside className="order-2 space-y-6 lg:order-1">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
            {eyebrow}
          </p>
          <h2 className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
            {t('Your farm, priced and documented.')}
          </h2>
          <ul className="space-y-3 text-sm">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-ink-muted">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft"
                >
                  <path
                    d="M4 10.5l4 4 8-9"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {point}
              </li>
            ))}
          </ul>
          {footnote && (
            <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
              {footnote}
            </p>
          )}
        </aside>

        <section className="order-1 w-full rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:order-2">
          <div className="mb-4">
            <LanguageSwitch locale={locale} label={t('Language')} />
          </div>
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{intro}</p>
          <div className="mt-6">{children}</div>
        </section>
      </main>
    </div>
  );
}
