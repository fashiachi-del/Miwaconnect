'use client';

import { useEffect } from 'react';

/**
 * Reveals each `[data-reveal]` block the first time it scrolls into view.
 * Mounted once on the page; no markup of its own. The styling lives in
 * globals.css so the blocks stay hidden until this runs.
 */
export default function ScrollReveal() {
  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    // Very old browsers (and tests without IntersectionObserver) get the
    // content immediately rather than an empty page.
    if (!('IntersectionObserver' in window)) {
      for (const block of blocks) block.dataset.revealed = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
      },
      // Trigger a little before a block is fully in view, so the motion is
      // finished by the time the reader's eye reaches it.
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
    );

    for (const block of blocks) observer.observe(block);
    return () => observer.disconnect();
  }, []);

  return null;
}
