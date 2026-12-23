import { useEffect } from 'react';

/**
 * Opens shared links such as /#project-codelens at the right section.
 * The browser looks for the section before React has rendered it, so it is
 * done again here, and once more when the fonts have settled the layout.
 * Reloads are left alone, because the browser restores the old position.
 */
export function useInitialHash() {
  useEffect(() => {
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target || (entry && entry.type !== 'navigate')) return;

    let active = true;
    target.scrollIntoView({ behavior: 'instant' });
    const position = window.scrollY;
    void document.fonts.ready.then(() => {
      if (active && Math.abs(window.scrollY - position) < 2) target.scrollIntoView({ behavior: 'instant' });
    });
    return () => {
      active = false;
    };
  }, []);
}
