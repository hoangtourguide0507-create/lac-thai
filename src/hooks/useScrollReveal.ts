import { useEffect } from 'react';

/** Elements that fade/rise into view as the guest scrolls (each page's hero has its own entrance). */
export const REVEAL_SELECTOR =
  'main section:not(:first-of-type):not([data-no-reveal]), main [data-reveal]';

/**
 * Purely visual: marks matching elements as pending, then reveals each one
 * the first time it enters the viewport. Without IntersectionObserver
 * (old browsers, tests) everything is shown immediately.
 *
 * `routeKey` re-scans the page after navigation.
 */
export function useScrollReveal(routeKey: string): void {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

    if (typeof window.IntersectionObserver !== 'function') {
      elements.forEach((el) => el.classList.add('reveal-in'));
      return;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in');
            observer.unobserve(entry.target);
          }
        });
      },
      // threshold 0: a section many screens tall (menu pages on a phone held sideways)
      // can never show a fixed share of itself at once, and would stay invisible.
      { rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );

    elements.forEach((el) => {
      el.classList.add('reveal-pending');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [routeKey]);
}
