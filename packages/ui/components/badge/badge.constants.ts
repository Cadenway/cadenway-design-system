import type {
  CwBadgeLabels,
  CwBadgeShape,
  CwBadgeSize,
  CwBadgeTone,
  CwBadgeVariant,
} from './badge.types';

/**
 * Constant BADGE_BASE
 *
 * @description
 * Literal shared classes from the Badge sheet, so Tailwind finds them in the package. The hover
 * veil applies only to links and buttons; icons use `ng-icon` or an inline SVG.
 *
 * @type {string}
 */
export const BADGE_BASE: string =
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap border font-medium transition-colors ' +
  '[&>svg]:pointer-events-none [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0 ' +
  '[a&]:hover:bg-linear-to-b [a&]:hover:from-hover [a&]:hover:to-hover ' +
  '[button&]:hover:bg-linear-to-b [button&]:hover:from-hover [button&]:hover:to-hover ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

/**
 * Constant BADGE_VARIANTS
 *
 * @description
 * Literal classes for each supported badge appearance.
 *
 * @type {Record<CwBadgeVariant, string>}
 */
export const BADGE_VARIANTS: Record<CwBadgeVariant, string> = {
  default: 'text-primary',
  secondary: 'border-transparent bg-secondary text-secondary-foreground',
  destructive:
    'border-transparent bg-destructive text-destructive-foreground dark:bg-grenat-soft dark:text-grenat-text',
  outline: 'text-foreground',
  ghost: 'border-transparent text-foreground',
  link: 'border-transparent text-foreground underline underline-offset-4',
};

/**
 * Constant BADGE_TONES
 *
 * @description
 * Literal classes for each semantic tone; they replace the variant's colours. Success and error sit
 * on the opaque soft tokens, so their text keeps at least 4.79:1 (light) and 7.56:1 (dark) whatever
 * the surface below. Balise has no text token and fails as text (1.9:1, Badge sheet), so a warning
 * keeps ink on a 10 % balise tint, which is also what the mockup's goal pill renders (its
 * `text-balise-text` class matches no token).
 *
 * @type {Record<CwBadgeTone, string>}
 */
export const BADGE_TONES: Record<CwBadgeTone, string> = {
  success: 'border-transparent bg-jade-soft text-jade-text',
  warning: 'border-transparent bg-balise/10 text-foreground',
  error: 'border-transparent bg-grenat-soft text-grenat-text',
};

/**
 * Constant BADGE_DOTS
 *
 * @description
 * Literal fill of the leading dot for each tone, the vivid hue of the mockup's health pills; a dot
 * without a tone takes the text colour.
 *
 * @type {Record<CwBadgeTone, string>}
 */
export const BADGE_DOTS: Record<CwBadgeTone, string> = {
  success: 'bg-jade',
  warning: 'bg-balise',
  error: 'bg-grenat',
};

/**
 * Constant BADGE_DOT_BASE
 *
 * @description
 * Literal classes of the leading dot: 6 pixels, round, and 2 pixels more than the badge gap so the
 * dot stands 6 pixels from the label as in the mockup (`gap-1.5`).
 *
 * @type {string}
 */
export const BADGE_DOT_BASE: string = 'mr-0.5 size-1.5 shrink-0 rounded-full';

/**
 * Constant BADGE_SIZES
 *
 * @description
 * Literal classes for badge dimensions and icon sizes. The radius comes from `BADGE_RADII`.
 *
 * @type {Record<CwBadgeSize, string>}
 */
export const BADGE_SIZES: Record<CwBadgeSize, string> = {
  default: 'px-2 py-0.5 text-xs [&>svg]:size-3 [&_ng-icon]:[--ng-icon__size:0.75rem]',
  sm: 'h-[18px] px-1.5 text-[11px] leading-none [&>svg]:size-2.5 [&_ng-icon]:[--ng-icon__size:0.625rem]',
};

/**
 * Constant BADGE_RADII
 *
 * @description
 * Literal radius for each shape and size, kept apart from the sizes so that a pill never carries
 * two competing radius utilities. The default `sm` badge stays square, as in the Badge sheet
 * preview, where the counter rounds itself.
 *
 * @type {Record<CwBadgeShape, Record<CwBadgeSize, string>>}
 */
export const BADGE_RADII: Record<CwBadgeShape, Record<CwBadgeSize, string>> = {
  default: { default: 'rounded-md', sm: '' },
  pill: { default: 'rounded-full', sm: 'rounded-full' },
};

/**
 * Constant CW_BADGE_LABELS
 *
 * @description
 * Default accessible names for icon-only priority badges (Badge sheet).
 *
 * @type {CwBadgeLabels}
 */
export const CW_BADGE_LABELS: CwBadgeLabels = {
  urgente: 'Urgent priority',
  haute: 'High priority',
  moyenne: 'Medium priority',
  basse: 'Low priority',
};
