import { useEffect, useState, type RefObject } from 'react';

export interface ScrollFadesState {
  isScrolled: boolean;
  isAtBottom: boolean;
}

/**
 * Überwacht vertikales Scrollen für die Mobile-Top-Bar (`isScrolled`) und das
 * Erreichen des Seitenendes für den unteren Auslauf-Fade (`isAtBottom`).
 */
export function useScrollFades(
  sentinelRef: RefObject<HTMLDivElement | null>,
  depKey: string
): ScrollFadesState {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  useEffect(() => {
    const checkScrolled = () => window.scrollY > 8;
    const checkAtBottomFallback = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6;

    const sync = () => {
      setIsScrolled(checkScrolled());
      setIsAtBottom(checkAtBottomFallback());
    };

    sync();

    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });

    let observer: IntersectionObserver | undefined;
    const sentinel = sentinelRef.current;
    if (sentinel && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsAtBottom(entry.isIntersecting || checkAtBottomFallback());
          }
        },
        { threshold: 0 }
      );
      observer.observe(sentinel);
    }

    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      observer?.disconnect();
    };
  }, [sentinelRef, depKey]);

  return { isScrolled, isAtBottom };
}
