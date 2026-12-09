/**
 * Type CwMeterVariant
 *
 * @description
 * Gauge rendered as a continuous bar, blocks or stacked series.
 *
 * @type {'bar' | 'segmented' | 'stacked'}
 */
export type CwMeterVariant = 'bar' | 'segmented' | 'stacked';

/**
 * Type CwMeterSize
 *
 * @description
 * Track height from 4 px to 10 px.
 *
 * @type {'sm' | 'default' | 'lg'}
 */
export type CwMeterSize = 'sm' | 'default' | 'lg';

/**
 * Type CwMeterZone
 *
 * @description
 * Value level determining the fill color and note icon.
 *
 * @type {'normal' | 'high' | 'critical' | 'optimum'}
 */
export type CwMeterZone = 'normal' | 'high' | 'critical' | 'optimum';

/**
 * Type CwMeterTone
 *
 * @description
 * A data color for a fill that stands for a series rather than a level: the person's color of the
 * mockup's timesheet breakdown (`App.dc.html`, the breakdown by person). The same five colors
 * as `cw-chart`, so a gauge matches its series in a chart next to it.
 *
 * @type {'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'}
 */
export type CwMeterTone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5';

/**
 * Type CwMeterNotePlacement
 *
 * @description
 * Where the note shows: under the track (the default), or in the header right after the label
 * (mockup `App.dc.html`, dashboards: an “Overloaded” note beside the person's name).
 *
 * @type {'below' | 'header'}
 */
export type CwMeterNotePlacement = 'below' | 'header';

/**
 * Interface CwMeterSeries
 *
 * @description
 * A labeled amount within a stacked gauge.
 */
export interface CwMeterSeries {
  // #region Properties
  /**
   * Property label
   * @readonly
   *
   * @description
   * Legend label for the series.
   *
   * @type {string}
   */
  readonly label: string;

  /**
   * Property value
   * @readonly
   *
   * @description
   * Amount in the gauge range's unit.
   *
   * @type {number}
   */
  readonly value: number;

  /**
   * Property tone
   * @readonly
   *
   * @description
   * Data color of this part and its legend swatch; without it the part takes the neutral fill of
   * its position (ink, muted ink, light muted ink).
   *
   * @type {CwMeterTone | undefined}
   */
  readonly tone?: CwMeterTone;
  // #endregion
}

/**
 * Type CwMeterFormat
 *
 * @description
 * Formats a measured value and maximum for the header and accessible value text.
 *
 * @type {(value: number, max: number) => string}
 */
export type CwMeterFormat = (value: number, max: number) => string;

/**
 * Interface CwMeterLabels
 *
 * @description
 * Text defaults replaceable for an application or subtree with `provideCwMeterLabels`.
 */
export interface CwMeterLabels {
  // #region Properties
  /**
   * Property free
   *
   * @description
   * Legend label for the remaining capacity.
   *
   * @type {string}
   * @readonly
   */
  readonly free: string;

  /**
   * Property unmeasured
   *
   * @description
   * Accessible text for an unmeasured value.
   *
   * @type {string}
   * @readonly
   */
  readonly unmeasured: string;

  /**
   * Property threshold
   *
   * @description
   * Text identifying the threshold on the meter.
   *
   * @type {string}
   * @readonly
   */
  readonly threshold: string;
  // #endregion
}
