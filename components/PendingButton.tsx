'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import TypingDots from './TypingDots';

/**
 * Submit button for any server-action form. While the action runs it is
 * disabled and shows the typing loader with what is happening, so a slow
 * connection reads as "working", not "nothing happened".
 */
export default function PendingButton({
  children,
  pendingLabel = 'Saving…',
  className = '',
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${className} transition disabled:cursor-wait disabled:opacity-70`}
    >
      {pending ? (
        <span className="inline-flex items-center justify-center gap-2">
          <TypingDots label={pendingLabel} />
          {pendingLabel}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
