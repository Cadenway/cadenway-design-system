/**
 * Type CwStatTrend
 *
 * @description
 * Direction of a change, drawn as an up, down or right arrow.
 *
 * @type {'up' | 'down' | 'flat'}
 */
export type CwStatTrend = 'up' | 'down' | 'flat';

/**
 * Type CwStatSentiment
 *
 * @description
 * What the change means for the team, which sets its color: `positive` in jade, `negative` in
 * grenat, `neutral` muted. The color follows the meaning, never the sign: more late tasks is an
 * `up` trend with a `negative` sentiment.
 *
 * @type {'positive' | 'negative' | 'neutral'}
 */
export type CwStatSentiment = 'positive' | 'negative' | 'neutral';

/**
 * Type CwStatSize
 *
 * @description
 * Dashboard or smaller side-panel stat size.
 *
 * @type {'default' | 'sm'}
 */
export type CwStatSize = 'default' | 'sm';

/**
 * Type CwStatValueTone
 *
 * @description
 * Color of the value itself: the foreground by default, jade for a good figure and grenat for a
 * figure that needs attention (mockup `App.dc.html`, home and dashboards: the `En retard` count in
 * grenat when above 0). Like `sentiment`, it follows the meaning, never the sign.
 *
 * @type {'default' | 'positive' | 'negative'}
 */
export type CwStatValueTone = 'default' | 'positive' | 'negative';

/**
 * Type CwStatGroupLayout
 *
 * @description
 * Columns of a `cw-stat-group`: `row`, one row of equal columns at every width (the default), or
 * `responsive`, two columns with inner borders below 1024 px (two by two for four stats) and one
 * row from 1024 px (mockup `App.dc.html`, home, dashboards and goals).
 *
 * @type {'row' | 'responsive'}
 */
export type CwStatGroupLayout = 'row' | 'responsive';

/**
 * Type CwStatDeltaVariant
 *
 * @description
 * Change rendered as inline text or a tinted pill.
 *
 * @type {'inline' | 'pill'}
 */
export type CwStatDeltaVariant = 'inline' | 'pill';

/**
 * Interface CwStatGoal
 *
 * @description
 * A goal the value moves toward, drawn as a jade track under the value (« 34 sur 50 · 68 % »).
 * `unit` is appended to the maximum (« 34 sur 50 engagés »).
 */
export interface CwStatGoal {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Current progress toward the goal.
   *
   * @type {number}
   */
  readonly value: number;

  /**
   * Property max
   * @readonly
   *
   * @description
   * Target value for the progress track.
   *
   * @type {number}
   */
  readonly max: number;

  /**
   * Property unit
   * @readonly
   *
   * @description
   * Optional unit appended to the target value.
   *
   * @type {string | undefined}
   */
  readonly unit?: string;
  // #endregion
}

/**
 * Type CwStatSparklineType
 *
 * @description
 * Sparkline drawn as an area line or bars.
 *
 * @type {'line' | 'bar'}
 */
export type CwStatSparklineType = 'line' | 'bar';

/**
 * Type CwStatTrendLabels
 *
 * @description
 * Screen-reader text preceding the change for each trend.
 *
 * @type {Readonly<Record<CwStatTrend, string>>}
 */
export type CwStatTrendLabels = Readonly<Record<CwStatTrend, string>>;

/**
 * Interface CwStatLabels
 *
 * @description
 * Text used for statistic trends, refresh state and goals.
 */
export interface CwStatLabels extends CwStatTrendLabels {
  // #region Properties
  /**
   * Property refreshing
   *
   * @description
   * Accessible name of the refresh spinner.
   *
   * @type {string}
   * @readonly
   */
  readonly refreshing: string;

  /**
   * Property goalOf
   *
   * @description
   * Separator between the current and target goal values.
   *
   * @type {string}
   * @readonly
   */
  readonly goalOf: string;
  // #endregion
}
