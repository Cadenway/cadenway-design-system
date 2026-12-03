import { Directive, computed, input, type InputSignal, type Signal } from '@angular/core';

import type { CwKbdSize, CwKbdVariant } from './kbd.types';

/**
 * Constant BASE
 *
 * @description
 * Literal classes for a flat key from the Kbd sheet and mockup, kept visible to Tailwind.
 *
 * @type {string}
 */
const BASE: string =
  'pointer-events-none inline-flex w-fit items-center justify-center gap-0.5 align-middle font-sans leading-none font-medium whitespace-nowrap select-none [font-variant-emoji:text]';

/**
 * Constant VARIANTS
 *
 * @description
 * Key appearance classes, including the default key's two-pixel bottom border. `inverse` is the
 * key on an ink fill: a 15 % tint of the page background with its ink, in both themes (mockup
 * App.dc.html, « Créer la tâche » button: `bg-background/15 text-background`, no border). A
 * surface that is not an ink fill in dark, such as the tooltip bubble, restyles its own keys.
 *
 * @type {Record<CwKbdVariant, string>}
 */
const VARIANTS: Record<CwKbdVariant, string> = {
  default:
    'border border-line-strong border-b-2 border-b-line-control bg-background text-muted-foreground dark:bg-surface-overlay',
  inverse: 'bg-background/15 text-background',
};

/**
 * Constant ON_SOLID_BUTTON
 *
 * @description
 * Classes that turn a `default` key into an inverse key when it sits inside a solid `cwButton`
 * (`data-variant` `default` or `destructive`, the button being the `group/button`), so a consumer
 * writes the same markup in a button as anywhere else. The destructive button is solid in the
 * light theme only; in dark it is a soft garnet tint whose own ink carries the key.
 *
 * @type {string}
 */
const ON_SOLID_BUTTON: string =
  'group-data-[variant=default]/button:border-0 group-data-[variant=default]/button:bg-background/15 group-data-[variant=default]/button:text-background ' +
  'group-data-[variant=destructive]/button:border-0 group-data-[variant=destructive]/button:bg-foreground/15 group-data-[variant=destructive]/button:text-destructive-foreground ' +
  'dark:group-data-[variant=destructive]/button:bg-grenat-text/15 dark:group-data-[variant=destructive]/button:text-grenat-text';

/**
 * Constant ON_SOLID_BUTTON_SIZES
 *
 * @description
 * Dimensions that the inverse key changes against the default key of the same size, applied with
 * the solid button classes: a four-pixel radius everywhere, and the `sm` key's padding and text.
 *
 * @type {Record<CwKbdSize, string>}
 */
const ON_SOLID_BUTTON_SIZES: Record<CwKbdSize, string> = {
  sm: 'group-data-[variant=default]/button:px-1 group-data-[variant=default]/button:text-[10px] group-data-[variant=destructive]/button:px-1 group-data-[variant=destructive]/button:text-[10px]',
  default:
    'group-data-[variant=default]/button:rounded-[4px] group-data-[variant=destructive]/button:rounded-[4px]',
  lg: 'group-data-[variant=default]/button:rounded-[4px] group-data-[variant=destructive]/button:rounded-[4px]',
  xl: 'group-data-[variant=default]/button:rounded-[4px] group-data-[variant=destructive]/button:rounded-[4px]',
};

/**
 * Constant SIZES
 *
 * @description
 * Dimensions by appearance and size. Inverse tooltip keys keep a four-pixel radius and no border.
 *
 * @type {Record<CwKbdVariant, Record<CwKbdSize, string>>}
 */
const SIZES: Record<CwKbdVariant, Record<CwKbdSize, string>> = {
  default: {
    sm: 'h-4 min-w-4 rounded-[4px] px-[3px] text-[9px]',
    default: 'h-[18px] min-w-[18px] rounded-[5px] px-1 text-[10px]',
    lg: 'h-5 min-w-5 rounded-md px-1.5 text-[11px]',
    xl: 'h-6 min-w-6 rounded-[5px] px-1.5 text-xs',
  },
  inverse: {
    sm: 'h-4 min-w-4 rounded-[4px] px-1 text-[10px]',
    default: 'h-[18px] min-w-[18px] rounded-[4px] px-1 text-[10px]',
    lg: 'h-5 min-w-5 rounded-[4px] px-1.5 text-[11px]',
    xl: 'h-6 min-w-6 rounded-[4px] px-1.5 text-xs',
  },
};

/**
 * Class CwKbd
 * @class CwKbd
 *
 * @description
 * One keyboard key, drawn as a small flat key (Kbd sheet of the Design System artifact).
 *
 * Put it on a native `<kbd>`, one key per element: `Ctrl`, `Maj`, `Alt` under Windows and Linux,
 * `⌘`, `⇧`, `⌥` under macOS, Échap, Entrée, Tab, Suppr in full, arrows `↑ ↓ ← →`. It is not
 * interactive and never takes the focus; it follows the state of its container (a disabled menu
 * item dims it). Inside a solid `cwButton` (`default` or `destructive`) every key takes the inverse
 * look by itself, whatever its variant. Set `variant="inverse"` on the other ink fills, a tooltip
 * or a toast. A shortcut is never the only way to an action.
 */
@Directive({
  selector: 'kbd[cwKbd]',
  host: {
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
})
export class CwKbd {
  // #region Properties
  /**
   * Property variant
   * @readonly
   *
   * @description
   * Input selecting the key appearance; inverse is the key on an ink fill (tooltip, toast).
   *
   * @type {InputSignal<CwKbdVariant>}
   * @default 'default'
   */
  public readonly variant: InputSignal<CwKbdVariant> = input<CwKbdVariant>('default');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Input selecting key height, padding and text size.
   *
   * @type {InputSignal<CwKbdSize>}
   * @default 'default'
   */
  public readonly size: InputSignal<CwKbdSize> = input<CwKbdSize>('default');

  /**
   * Property classes
   * @readonly
   *
   * @description
   * Computed classes for the selected appearance and size.
   *
   * @type {Signal<string>}
   */
  protected readonly classes: Signal<string> = computed(
    () =>
      `${BASE} ${VARIANTS[this.variant()]} ${SIZES[this.variant()][this.size()]} ` +
      `${ON_SOLID_BUTTON} ${ON_SOLID_BUTTON_SIZES[this.size()]}`,
  );
  // #endregion
}
