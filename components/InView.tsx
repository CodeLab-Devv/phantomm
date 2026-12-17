'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Fa partire le animazioni di quello che contiene (classi "m-" in globals.css) quando entra
 * nello schermo, una volta sola. Quello che si vede gia' all'apertura resta com'e', e senza
 * JavaScript non si nasconde niente. Con data-away, quando esce dallo schermo, si fermano anche
 * le animazioni che girano sempre (barrette audio, pallini): non le vedrebbe nessuno.
 */
export default function InView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'wait' | 'in'>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top >= window.innerHeight) setView('wait');
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.at(-1)!.isIntersecting;
        el.toggleAttribute('data-away', !visible);
        if (visible) setView((last) => (last === 'wait' ? 'in' : last));
      },
      { rootMargin: '0px 0px -80px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-view={view} className={className}>
      {children}
    </div>
  );
}
