'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setFarmerLanguage } from '@/lib/actions';
import { LANGUAGE_NAMES, LOCALES, type Locale } from '@/lib/i18n';

/**
 * The post-registration prompt. It appears only while `farmers.language` is
 * still NULL, i.e. the farmer has not made a choice yet. Both labels stay in
 * their own language so the choice never depends on the current UI language.
 */
export function LanguagePrompt({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    const formData = new FormData();
    formData.set('language', next);
    startTransition(async () => {
      await setFarmerLanguage(formData);
      router.refresh();
    });
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-prompt-title"
    >
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6 text-center">
        <div aria-hidden="true" className="text-2xl">
          🌍
        </div>
        <h2 id="language-prompt-title" className="text-lg font-medium tracking-tight">
          {locale === 'sw' ? 'Chagua lugha yako' : 'Choose your language'}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted">
          {locale === 'sw'
            ? 'Ungependa kutumia lugha gani? Unaweza kubadilisha baadaye chini ya Taarifa zangu.'
            : 'Which language would you like to use? You can change this later under My details.'}
        </p>
        <div className="grid gap-2.5">
          {LOCALES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              disabled={pending}
              className="w-full rounded-lg border border-line-strong px-4 py-3 text-sm font-medium text-ink transition hover:border-ink disabled:opacity-60"
            >
              {LANGUAGE_NAMES[option]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Compact English / Kiswahili switch for the portal header, sidebar and details tab. */
export function LanguageSwitch({
  locale,
  label,
  showLabel = true,
}: {
  locale: Locale;
  label: string;
  /** Set false where the pill sits next to other controls and has no room for a caption. */
  showLabel?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;
    const formData = new FormData();
    formData.set('language', next);
    startTransition(async () => {
      await setFarmerLanguage(formData);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center justify-between gap-2">
      {showLabel && (
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-faint">
          {label}
        </span>
      )}
      <div
        className="flex gap-1 rounded-md bg-subtle p-0.5"
        role="group"
        aria-label={label}
      >
        {LOCALES.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => choose(option)}
            disabled={pending}
            aria-pressed={locale === option}
            className={`rounded px-2 py-1 text-[11px] font-medium transition disabled:opacity-60 ${
              locale === option
                ? 'bg-inverse text-inverse-ink'
                : 'text-subtle-ink hover:text-ink'
            }`}
          >
            {option === 'en' ? 'EN' : 'SW'}
          </button>
        ))}
      </div>
    </div>
  );
}
