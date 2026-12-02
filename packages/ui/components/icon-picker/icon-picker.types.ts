/**
 * Interface CwIconPickerOption
 *
 * @description
 * One choice of an icon picker, given by the consumer: the brick knows no product list. The
 * option shows `text` when set (the initial of a space, mockup `App.dc.html`, space look),
 * otherwise the `ng-icon` named `icon`, or `value` when `icon` is omitted. The consumer registers
 * the icons it names (`provideIcons`).
 */
export interface CwIconPickerOption {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Value written to the picker's `value` when this option is chosen. `null` is the choice of no
   * icon (the space look's « Initiale »); give such an option a `text` or an `icon` to show.
   *
   * @type {string | null}
   */
  readonly value: string | null;

  /**
   * Property label
   * @readonly
   *
   * @description
   * Accessible name and tooltip of the option (« Réunion »), also read in the trigger's name.
   *
   * @type {string}
   */
  readonly label: string;

  /**
   * Property icon
   * @readonly
   *
   * @description
   * Name of the `ng-icon` shown, when it differs from `value` (`phosphorRocketBold` for the value
   * `rocket`).
   *
   * @type {string | undefined}
   */
  readonly icon?: string;

  /**
   * Property text
   * @readonly
   *
   * @description
   * A short text shown in place of an icon, one or two characters (« P » for the initial of
   * « Produit »).
   *
   * @type {string | undefined}
   */
  readonly text?: string;
  // #endregion
}

/**
 * Type CwIconPickerVariant
 *
 * @description
 * How the picker shows: `popup` is an icon button opening the grid in a floating panel (mockup
 * `App.dc.html` and `Compte.dc.html`, the status message pictogram); `inline` is the grid alone,
 * always visible (mockup `App.dc.html`, the icon of a space in its creation and edition dialog).
 *
 * @type {'popup' | 'inline'}
 */
export type CwIconPickerVariant = 'popup' | 'inline';

/**
 * Type CwIconPickerSize
 *
 * @description
 * Size of the `popup` trigger, a Button icon size: `icon-xs` 24 px (inside a `cw-input-group` of
 * 28 or 32 px), `icon-sm` 28 px (the mockup's `size-7`), `icon` 32 px.
 *
 * @type {'icon-xs' | 'icon-sm' | 'icon'}
 */
export type CwIconPickerSize = 'icon-xs' | 'icon-sm' | 'icon';

/**
 * Interface CwIconPickerLabels
 *
 * @description
 * Texts of the icon picker, French by default (`CW_ICON_PICKER_LABELS`), replaced through
 * `provideCwIconPickerLabels`; the `ariaLabel` input still overrides `name`.
 */
export interface CwIconPickerLabels {
  // #region Properties
  /**
   * Property name
   * @readonly
   *
   * @description
   * Name of the grid (`role="listbox"`) when neither `ariaLabel` nor `ariaLabelledBy` names it.
   *
   * @type {string}
   */
  readonly name: string;

  /**
   * Property choose
   * @readonly
   *
   * @description
   * Tooltip of the trigger, and its name while no option matches the value.
   *
   * @type {string}
   */
  readonly choose: string;

  /**
   * Property current
   * @readonly
   *
   * @description
   * Name of the trigger from the grid's name and the label of the current option.
   *
   * @type {(name: string, option: string) => string}
   */
  readonly current: (name: string, option: string) => string;
  // #endregion
}
