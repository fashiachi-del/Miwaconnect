'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginFarmer, registerFarmer } from '@/lib/actions';
import { createTranslator, type Locale } from '@/lib/i18n';
import type { AuthState } from '@/lib/types';
import PendingButton from './PendingButton';
import RegistrationExtras from './RegistrationExtras';

const FIELD =
  'mt-1.5 w-full rounded-lg border border-line-strong bg-background px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none';
const LABEL = 'block text-xs font-medium uppercase tracking-[0.12em] text-ink-soft';
const PRIMARY =
  'inline-flex w-full items-center justify-center gap-2 rounded-lg bg-inverse px-6 py-3 text-base font-semibold tracking-tight text-inverse-ink transition hover:bg-inverse-hover';
const NOTICE =
  'rounded-lg border border-red-300 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200';

/** Errors plus the route to the other page when the phone number is unknown or taken. */
function AuthAlert({ state, locale }: { state: AuthState; locale: Locale }) {
  const t = createTranslator(locale);
  if (!state.error) return null;
  const target = state.hint === 'register' ? 'register' : 'login';
  const href = target === 'register' ? '/register' : '/login';
  const label = target === 'register' ? t('Create one instead') : t('Log in instead');

  return (
    <div className={`${NOTICE} space-y-1.5`} role="alert">
      <p>{state.error}</p>
      {state.hint && (
        <Link
          href={href}
          className="inline-block font-medium underline underline-offset-4"
        >
          {label} →
        </Link>
      )}
    </div>
  );
}

export function LoginForm({ locale }: { locale: Locale }) {
  const t = createTranslator(locale);
  const [state, formAction] = useActionState(loginFarmer, {});

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="login-phone" className={LABEL}>
          {t('M-Pesa phone number')}
        </label>
        <input
          id="login-phone"
          name="phone_number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          autoFocus
          required
          placeholder="0712 345 678"
          aria-describedby="login-phone-hint"
          className={FIELD}
        />
        <p id="login-phone-hint" className="mt-1.5 text-xs text-ink-faint">
          {t('The number you registered with. You can type it as 07…, 254… or +254….')}
        </p>
      </div>

      <div>
        <label htmlFor="login-password" className={LABEL}>
          {t('Password')}
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={FIELD}
        />
        <p className="mt-1.5 text-xs text-ink-faint">
          {t(
            'Five wrong attempts lock this number for ten minutes. Accounts created before passwords set one on their first login.',
          )}
        </p>
      </div>

      <AuthAlert state={state} locale={locale} />

      <PendingButton pendingLabel={t('Looking up your account…')} className={PRIMARY}>
        {t('Log in')}
      </PendingButton>

      <p className="border-t border-line pt-4 text-center text-sm text-ink-muted">
        {t('New to MiwaConnect?')}{' '}
        <Link href="/register" className="font-medium text-ink underline underline-offset-4">
          {t('Create a farmer account')}
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ locale }: { locale: Locale }) {
  const t = createTranslator(locale);
  const [state, formAction] = useActionState(registerFarmer, {});

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <fieldset className="space-y-4">
        <legend className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
          {t('Your farm')}
        </legend>

        <div>
          <label htmlFor="register-name" className={LABEL}>
            {t('Full name')}
          </label>
          <input
            id="register-name"
            name="full_name"
            autoComplete="name"
            required
            placeholder={t('As written on your ID')}
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor="register-phone" className={LABEL}>
            {t('M-Pesa phone number')}
          </label>
          <input
            id="register-phone"
            name="phone_number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="0712 345 678"
            aria-describedby="register-phone-hint"
            className={FIELD}
          />
          <p id="register-phone-hint" className="mt-1.5 text-xs text-ink-faint">
            {t('This becomes your login, so use the number registered with M-Pesa.')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-password" className={LABEL}>
              {t('Password')}
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              placeholder={t('At least 8 characters')}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="register-confirm-password" className={LABEL}>
              {t('Confirm password')}
            </label>
            <input
              id="register-confirm-password"
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              className={FIELD}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-county" className={LABEL}>
              {t('County / ward')}
            </label>
            <input
              id="register-county"
              name="county_ward"
              required
              placeholder="Bungoma – Kanduyi"
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="register-acres" className={LABEL}>
              {t('Cane plot size')}
            </label>
            <div className="relative">
              <input
                id="register-acres"
                name="plot_size_acres"
                type="number"
                min="0.1"
                step="0.1"
                inputMode="decimal"
                required
                placeholder="2.5"
                className={`${FIELD} pr-16`}
              />
              <span className="pointer-events-none absolute bottom-2.5 right-3.5 text-xs text-ink-faint">
                {t('acres')}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="register-contract" className={LABEL}>
            {t('Cane contract')}
          </label>
          <select id="register-contract" name="contract_status" className={FIELD}>
            <option value="Private / Independent">{t('Private / independent cane')}</option>
            <option value="Contracted">{t('Contracted outgrower')}</option>
          </select>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-6">
        <legend className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
          {t('Payout account (optional)')}
        </legend>
        <p className="-mt-1 text-xs leading-relaxed text-ink-muted">
          {t(
            'Add it now if you know it, or later under Bank in the portal. Factory cane payments are usually made by bank transfer.',
          )}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-bank" className={LABEL}>
              {t('Bank name')}
            </label>
            <input
              id="register-bank"
              name="bank_name"
              placeholder={t('e.g. Equity Bank')}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="register-branch" className={LABEL}>
              {t('Branch')}
            </label>
            <input
              id="register-branch"
              name="bank_branch"
              placeholder={t('e.g. Bungoma')}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="register-account-name" className={LABEL}>
              {t('Account name')}
            </label>
            <input
              id="register-account-name"
              name="bank_account_name"
              placeholder={t('Name on the account')}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="register-account-number" className={LABEL}>
              {t('Account number')}
            </label>
            <input
              id="register-account-number"
              name="bank_account_number"
              inputMode="numeric"
              placeholder="e.g. 0123456789"
              className={FIELD}
            />
          </div>
        </div>
      </fieldset>

      <RegistrationExtras locale={locale} />

      <AuthAlert state={state} locale={locale} />

      <PendingButton pendingLabel={t('Creating your farmer ID…')} className={PRIMARY}>
        {t('Create my farmer account')}
      </PendingButton>

      <p className="text-center text-sm text-ink-muted">
        {t('Already registered?')}{' '}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          {t('Log in')}
        </Link>
      </p>
    </form>
  );
}
