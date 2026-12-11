/**
 * Type CwBadgeVariant
 *
 * @description
 * Badge appearance; the Badge sheet uses outline for statuses and metadata, and default for novelty.
 *
 * @type {'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'}
 */
export type CwBadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';

/**
 * Type CwBadgeSize
 *
 * @description
 * Badge height: 22 pixels by default or 18 pixels for counters and dense rows.
 *
 * @type {'default' | 'sm'}
 */
export type CwBadgeSize = 'default' | 'sm';

/**
 * Type CwBadgeTone
 *
 * @description
 * Semantic colour of a badge that reports a state, as the goal health pills of the mockup
 * (`App.dc.html`, goals): `success` in jade, `warning` in balise, `error` in grenat. A tone replaces
 * the variant's colours with a soft tinted background and a text that keeps a 4.5:1 contrast in
 * both themes.
 *
 * @type {'success' | 'warning' | 'error'}
 */
export type CwBadgeTone = 'success' | 'warning' | 'error';

/**
 * Type CwBadgeShape
 *
 * @description
 * Badge corners: `default` keeps the size's radius (4 pixels at the default size, square at `sm`),
 * `pill` rounds the ends fully, as the mockup's health pills and the sheet's counters.
 *
 * @type {'default' | 'pill'}
 */
export type CwBadgeShape = 'default' | 'pill';

/**
 * Interface CwBadgeLabels
 *
 * @description
 * Accessible names used for icon-only priority badges.
 */
export interface CwBadgeLabels {
  // #region Properties
  /**
   * Property urgente
   *
   * @description
   * Accessible name for urgent priority.
   *
   * @type {string}
   * @readonly
   */
  readonly urgente: string;

  /**
   * Property haute
   *
   * @description
   * Accessible name for high priority.
   *
   * @type {string}
   * @readonly
   */
  readonly haute: string;

  /**
   * Property moyenne
   *
   * @description
   * Accessible name for medium priority.
   *
   * @type {string}
   * @readonly
   */
  readonly moyenne: string;

  /**
   * Property basse
   *
   * @description
   * Accessible name for low priority.
   *
   * @type {string}
   * @readonly
   */
  readonly basse: string;
  // #endregion
}
