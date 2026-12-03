import type { CwSidebarSpaceColor } from './sidebar.types';

/* The space and list colors of the mockup palette (App.dc.html, `LOOK_COLORS`), as literal classes
   so Tailwind finds them; the consumer gives the key, never a class. */
/**
 * Constant SIDEBAR_COLORS
 *
 * @description
 * Literal icon and initial color classes by color key, shared by the space mark and the item icon.
 *
 * @type {Record<CwSidebarSpaceColor, string>}
 */
export const SIDEBAR_COLORS: Record<CwSidebarSpaceColor, string> = {
  neutral: 'text-muted-foreground',
  amethyste: 'text-amethyste',
  indigo: 'text-indigo',
  azur: 'text-azur',
  lagon: 'text-lagon',
  jade: 'text-jade',
  olive: 'text-olive',
  balise: 'text-balise',
  cornaline: 'text-cornaline',
  grenat: 'text-grenat',
  rose: 'text-rose',
  fuchsia: 'text-fuchsia',
  ardoise: 'text-ardoise',
};

/* The same palette for an `ng-icon` that carries the color itself: the icon's own `color` rule sits
   in a later cascade layer than the `text-*` utilities, so its color goes through `--ng-icon__color`. */
/**
 * Constant SIDEBAR_ICON_COLORS
 *
 * @description
 * Literal `--ng-icon__color` classes by color key, for icons that are not wrapped by a colored
 * element, as the item icon is not.
 *
 * @type {Record<CwSidebarSpaceColor, string>}
 */
export const SIDEBAR_ICON_COLORS: Record<CwSidebarSpaceColor, string> = {
  neutral: '[--ng-icon__color:var(--muted-foreground)]',
  amethyste: '[--ng-icon__color:var(--amethyste)]',
  indigo: '[--ng-icon__color:var(--indigo)]',
  azur: '[--ng-icon__color:var(--azur)]',
  lagon: '[--ng-icon__color:var(--lagon)]',
  jade: '[--ng-icon__color:var(--jade)]',
  olive: '[--ng-icon__color:var(--olive)]',
  balise: '[--ng-icon__color:var(--balise)]',
  cornaline: '[--ng-icon__color:var(--cornaline)]',
  grenat: '[--ng-icon__color:var(--grenat)]',
  rose: '[--ng-icon__color:var(--rose)]',
  fuchsia: '[--ng-icon__color:var(--fuchsia)]',
  ardoise: '[--ng-icon__color:var(--ardoise)]',
};
