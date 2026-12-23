import { useEffect } from 'react';

/** Finds the element for a #hash and opens any closed <details> around it. */
function reveal(hash: string): { element: HTMLElement; opened: boolean } | null {
  const element = document.getElementById(hash.replace(/^#/, ''));
  if (!element) return null;
  let opened = false;
  for (let details = element.closest('details'); details; details = details.parentElement?.closest('details') ?? null) {
    if (!details.open) {
      details.open = true;
      opened = true;
    }
  }
  return { element, opened };
}

/**
 * Makes links to a section work in the two cases browsers do not cover:
 * - shared links such as /#project-codelens, because the browser looks for the
 *   section before React has rendered it;
 * - links to a demo inside a closed <details>.
 */
export function useSectionLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      const hash = link?.getAttribute('href');
      if (hash) reveal(hash);
    };
    const onHashChange = () => {
      const target = reveal(window.location.hash);
      if (target?.opened) target.element.scrollIntoView();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    // Reloads are left alone, because the browser restores the old position.
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (entry && entry.type !== 'navigate') return;
    const element = reveal(window.location.hash)?.element;
    if (!element) return;

    let active = true;
    element.scrollIntoView({ behavior: 'instant' });
    const position = window.scrollY;
    // Once more when the fonts have settled the layout, unless the visitor has moved.
    void document.fonts.ready.then(() => {
      if (active && Math.abs(window.scrollY - position) < 2) element.scrollIntoView({ behavior: 'instant' });
    });
    return () => {
      active = false;
    };
  }, []);
}
