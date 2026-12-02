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
