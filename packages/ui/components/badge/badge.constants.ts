import type {
  CwBadgeLabels,
  CwBadgeShape,
  CwBadgeSize,
  CwBadgeTone,
  CwBadgeVariant,
} from './badge.types';

/**
 * Constant BADGE_LAYOUT
 *
 * @description
 * Literal layout and state classes every badge shares, from the Badge sheet; icons use `ng-icon` or
 * an inline SVG. The hover cue is apart (`BADGE_VEIL`, `BADGE_TONE_HOVERS`).
 *
 * @type {string}
 */
export const BADGE_LAYOUT: string =
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap border font-medium transition-colors ' +
  '[&>svg]:pointer-events-none [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0 ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

/**
 * Constant BADGE_VEIL
 *
 * @description
 * Literal hover veil of an untoned link or button badge; a span never takes it.
 *
 * @type {string}
 */
export const BADGE_VEIL: string =
  '[a&]:hover:bg-linear-to-b [a&]:hover:from-hover [a&]:hover:to-hover ' +
  '[button&]:hover:bg-linear-to-b [button&]:hover:from-hover [button&]:hover:to-hover';

/**
 * Constant BADGE_BASE
 *
 * @description
 * Shared classes of an untoned badge: the layout and the hover veil, so Tailwind finds them in the
 * package. The status and priority badges use it as is.
 *
 * @type {string}
 */
export const BADGE_BASE: string = `${BADGE_LAYOUT} ${BADGE_VEIL}`;

/**
 * Constant BADGE_VARIANTS
 *
 * @description
 * Literal colour and border classes for each supported badge appearance; the non-colour classes are
 * in `BADGE_DECORATIONS`.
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
  link: 'border-transparent text-foreground',
};

/**
 * Constant BADGE_DECORATIONS
 *
 * @description
 * Literal non-colour classes of each variant, kept apart from its colours so that a `tone`, which
 * replaces the colours, leaves them in place: a toned `link` badge stays underlined.
 *
 * @type {Record<CwBadgeVariant, string>}
 */
export const BADGE_DECORATIONS: Record<CwBadgeVariant, string> = {
  default: '',
  secondary: '',
  destructive: '',
  outline: '',
  ghost: '',
  link: 'underline underline-offset-4',
};

/**
 * Constant BADGE_TONES
 *
 * @description
 * Literal classes for each semantic tone; they replace the variant's colours and border. Every tone
 * sits on an opaque background, so its text keeps its contrast whatever the surface below: success
 * and error on the soft tokens (4.79:1 and 5.56:1 light, 9.56:1 and 7.56:1 dark). Balise has no
 * soft or text token and fails as text (1.9:1, Badge sheet), so a warning keeps ink on 10 % balise
 * mixed into `surface` (16.7:1 light, 13.1:1 dark): the look of the mockup's goal pill
 * (`bg-balise/10`, its `text-balise-text` class matching no token), without the translucency that
 * would let a contrasting panel show through.
 *
 * @type {Record<CwBadgeTone, string>}
 */
export const BADGE_TONES: Record<CwBadgeTone, string> = {
  success: 'border-transparent bg-jade-soft text-jade-text',
  warning:
    'border-transparent bg-[color-mix(in_oklab,var(--balise)_10%,var(--surface))] text-foreground',
  error: 'border-transparent bg-grenat-soft text-grenat-text',
};

/**
 * Constant BADGE_TONE_HOVERS
 *
 * @description
 * Literal hover cue of a toned link or button badge: its transparent border takes the tone's hue and
 * the background stays. The generic veil would darken the tone's background and drop the success
 * text from 4.79:1 to 4.43:1 in the light theme; with the border cue the text keeps its rest
 * contrast on hover (light 4.79, 16.75 and 5.56:1, dark 9.56, 13.08 and 7.56:1 for success, warning
 * and error).
 *
 * @type {Record<CwBadgeTone, string>}
 */
export const BADGE_TONE_HOVERS: Record<CwBadgeTone, string> = {
  success: '[a&]:hover:border-jade [button&]:hover:border-jade',
  warning: '[a&]:hover:border-balise [button&]:hover:border-balise',
  error: '[a&]:hover:border-grenat [button&]:hover:border-grenat',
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
