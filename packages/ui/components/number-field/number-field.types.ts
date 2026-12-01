/**
 * Type CwNumberFieldSize
 *
 * @description
 * Height of the field, matching the `cw-button-group` sizes: `sm` 28 px (`icon-sm` buttons),
 * `default` 32 px (`icon`), `lg` 36 px (`icon-lg`).
 *
 * @type {'sm' | 'default' | 'lg'}
 */
export type CwNumberFieldSize = 'sm' | 'default' | 'lg';

/**
 * Interface CwNumberFieldLabels
 *
 * @description
 * Text defaults replaceable for an application or subtree with `provideCwNumberFieldLabels`.
 */
export interface CwNumberFieldLabels {
  // #region Properties
  /**
   * Property decrement
   *
   * @description
   * Accessible name of the button that lowers the value by one step.
   *
   * @type {string}
   * @readonly
   */
  readonly decrement: string;

  /**
   * Property increment
   *
   * @description
   * Accessible name of the button that raises the value by one step.
   *
   * @type {string}
   * @readonly
   */
  readonly increment: string;
  // #endregion
}
