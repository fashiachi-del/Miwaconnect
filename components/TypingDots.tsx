'use client';

/**
 * The waiting mark for the whole app: three dots typing in sequence with a
 * blinking caret, as if the next price were being keyed in.
 * `role="status"` means screen readers hear the label once, not each dot.
 */
export default function TypingDots({
  label = 'Loading',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-flex items-center gap-[3px] align-middle ${className}`}
    >
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          aria-hidden="true"
          className="h-1.5 w-1.5 animate-[typing-dot_1.1s_ease-in-out_infinite] rounded-full bg-current motion-reduce:animate-none"
          style={{ animationDelay: `${index * 0.15}s` }}
        />
      ))}
      <span
        aria-hidden="true"
        className="ml-0.5 h-3.5 w-[1.5px] animate-[typing-caret_1.1s_steps(1,end)_infinite] bg-current motion-reduce:hidden"
      />
    </span>
  );
}
