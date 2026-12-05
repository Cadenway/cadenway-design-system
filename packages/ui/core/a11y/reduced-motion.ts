/**
 * Function ɵprefersReducedMotion
 *
 * @description
 * Reads both the application's reduced-motion preference on the document root and the system
 * preference. Either can change while the page is open.
 *
 * Shared across the entry points of `@cadenway/ui`; not public API (`ɵ` prefix).
 *
 * @param {Document} document - Document whose root and window supply the motion preferences.
 *
 * @returns {boolean} Whether either preference requests reduced motion.
 */
export function ɵprefersReducedMotion(document: Document): boolean {
  if (document.documentElement.hasAttribute('data-reduced-motion')) return true;
  const view: Window | null = document.defaultView;
  if (typeof view?.matchMedia !== 'function') return false;
  return view.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
