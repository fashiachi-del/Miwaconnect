import type { ReactNode } from 'react';
import TypingDots from './TypingDots';

/** One pale block with a highlight sweeping left to right. */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden rounded-md bg-subtle ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-[skeleton-sweep_1.6s_ease-in-out_infinite] bg-linear-to-r from-transparent via-line to-transparent motion-reduce:animate-none" />
    </div>
  );
}

function Waiting({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center justify-center gap-2 py-4 text-xs text-ink-soft">
      <TypingDots />
      {children}
    </p>
  );
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-surface p-5 ${className}`}>{children}</div>;
}

function PriceCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="space-y-3">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-9 w-1/2" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </Card>
      ))}
    </div>
  );
}

/** The farmer portal: header bar, sign-in card, tab strip, price cards. */
export function PortalSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-20 text-ink" aria-busy="true">
      <span className="sr-only">Loading your farmer account…</span>
      <div className="border-b border-line bg-surface/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-2.5 w-52" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      </div>
      <Waiting>Opening your farmer account…</Waiting>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <Card className="space-y-4">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
          <Skeleton className="h-10 w-full" />
        </Card>
        <div className="flex gap-1.5 rounded-2xl border border-line bg-surface p-1.5">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-9 flex-1" />
          ))}
        </div>
        <PriceCards />
      </main>
    </div>
  );
}

/** The clerk dashboard: header, price rows, weighbridge form, bank table. */
export function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-20 text-ink" aria-busy="true">
      <span className="sr-only">Loading the clerk dashboard…</span>
      <div className="border-b border-line bg-surface/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-2.5 w-56" />
          </div>
          <Skeleton className="h-6 w-16" />
        </div>
      </div>
      <Waiting>Loading today&apos;s clerk book…</Waiting>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
        <Card className="space-y-4">
          <Skeleton className="h-5 w-2/3" />
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </Card>
        <Card className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-10 w-full" />
          <div className="grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        </Card>
        <Card className="space-y-3">
          <Skeleton className="h-5 w-1/3" />
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </Card>
      </main>
    </div>
  );
}

/** The login and register pages: header, brand panel, form card. */
export function AuthSkeleton() {
  return (
    <div className="min-h-screen bg-background text-ink" aria-busy="true">
      <span className="sr-only">Loading the sign-in page…</span>
      <div className="border-b border-line bg-surface/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-2.5 w-48" />
            </div>
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
      <Waiting>Opening your account page…</Waiting>
      <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[0.9fr_1fr] lg:gap-14 lg:py-16">
        <div className="order-2 space-y-4 lg:order-1">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-4/5" />
          <div className="space-y-3 pt-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-3 w-3/4" />
            ))}
          </div>
        </div>
        <Card className="order-1 space-y-4 lg:order-2">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <div className="space-y-3 pt-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-1.5">
                <Skeleton className="h-2.5 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-11 w-full rounded-lg" />
        </Card>
      </main>
    </div>
  );
}

/** The landing page: photo band, headline, price grid. */
export function LandingSkeleton() {
  return (
    <div className="min-h-screen bg-background text-ink" aria-busy="true">
      <span className="sr-only">Loading prices…</span>
      <div className="border-b border-line bg-surface/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>
      <section className="flex min-h-[420px] flex-col items-center justify-center gap-4 border-b border-line px-5 py-20 sm:min-h-[520px]">
        <Skeleton className="h-16 w-2/3 max-w-md" />
        <Skeleton className="h-3 w-1/2 max-w-xs" />
        <Skeleton className="h-3 w-2/3 max-w-lg" />
        <div className="mt-4 flex gap-3">
          <Skeleton className="h-12 w-36" />
          <Skeleton className="h-12 w-36" />
        </div>
      </section>
      <Waiting>Fetching today&apos;s gate prices…</Waiting>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Skeleton className="mb-3 h-3 w-40" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Card key={index} className="space-y-3">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-3 w-1/4" />
              <Skeleton className="h-10 w-3/5" />
              <Skeleton className="h-3 w-full" />
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
