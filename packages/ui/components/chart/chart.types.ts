/**
 * Type CwChartType
 *
 * @description
 * Form of a chart: vertical or horizontal bars, lines, lines with their area, or a ring.
 *
 * @type {'bar' | 'line' | 'area' | 'donut'}
 */
export type CwChartType = 'bar' | 'line' | 'area' | 'donut';

/**
 * Type CwChartColor
 *
 * @description
 * The five data colors, in this order; no other color is allowed in a chart.
 *
 * @type {'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'}
 */
export type CwChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5';

/**
 * Type CwChartOrientation
 *
 * @description
 * Direction of the bars: one column per category, or one row per category.
 *
 * @type {'vertical' | 'horizontal'}
 */
export type CwChartOrientation = 'vertical' | 'horizontal';

/**
 * Type CwChartSize
 *
 * @description
 * Height of the plot: 150 px (`default`), 120 px (`sm`), or 192 px (`lg`, the dashboards' weekly
 * completion card of mockup App.dc.html: `h-48` plot, 12 px axis text, bars up to 36 px wide).
 *
 * @type {'sm' | 'default' | 'lg'}
 */
export type CwChartSize = 'sm' | 'default' | 'lg';

/**
 * Type CwChartValueLabels
 *
 * @description
 * Which vertical bars carry their value above them: none, every bar, or the highlights the mockup
 * labels (App.dc.html, « Tâches terminées par semaine »): the highest bars and the `current`
 * category. One label per category: a stacked column shows its total, grouped bars their highest
 * value over the bar that holds it; 0 sits on the baseline, and a label that would overlap its left neighbour is dropped.
 * Negative values are neither drawn nor labelled: a category whose highest value is negative, or a
 * stack with a negative part, gets no label. Labels stay inside the plot, and with markers the plot
 * leaves room for the marker labels above them.
 *
 * @type {'none' | 'all' | 'peak'}
 */
export type CwChartValueLabels = 'none' | 'all' | 'peak';

/**
 * Interface CwChartSeries
 *
 * @description
 * One series drawn by a chart: `key` reads its value in each entry of `data`, `label` names it in the legend, the tooltip and the data table. `dashed` draws a reference series (ideal, target) as a dashed line, without area or end dot.
 */
export interface CwChartSeries {
  // #region Properties
  /**
   * Property key
   *
   * @description
   * Key used to read this series from each datum.
   *
   * @type {string}
   * @readonly
   */
  readonly key: string;

  /**
   * Property label
   *
   * @description
   * Display name used in the legend and tooltip.
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;

  /**
   * Property color
   *
   * @description
   * Chart color assigned to this series.
   *
   * @type {CwChartColor}
   * @readonly
   */
  readonly color: CwChartColor;

  /**
   * Property dashed
   *
   * @description
   * Whether to draw this series as a dashed reference line.
   *
   * @type {boolean | undefined}
   * @readonly
   */
  readonly dashed?: boolean;
  // #endregion
}

/**
 * Type CwChartDatum
 *
 * @description
 * One entry of `data`: the category under the `x` key (« S45 »), and one value per series key. A missing or non-numeric value is a gap: no bar, a break in the line.
 *
 * @type {Readonly<Record<string, number | string | null | undefined>>}
 */
export type CwChartDatum = Readonly<Record<string, number | string | null | undefined>>;

/**
 * Type CwChartBarColor
 *
 * @description
 * Chooses the data color of one bar from its entry of `data` (the caller's own object, also past
 * `maxSeries`, so it can be looked up by identity), its series (the « Others » series for the summed
 * bar) and the entry's index in `data`; `null` or `undefined` keeps the series' color (the current sprint of the mockup's
 * velocity chart in `chart-1`, the others in their series' `chart-2`). The legend, the tooltip and
 * the data table keep the series' color.
 *
 * @type {(datum: CwChartDatum, series: CwChartSeries, index: number) => CwChartColor | null | undefined}
 */
export type CwChartBarColor = (
  datum: CwChartDatum,
  series: CwChartSeries,
  index: number,
) => CwChartColor | null | undefined;

/**
 * Type CwChartView
 *
 * @description
 * What a chart shows: its plot (`chart`) or its values as a visible table (`table`).
 *
 * @type {'chart' | 'table'}
 */
export type CwChartView = 'chart' | 'table';

/**
 * Type CwChartValueFormat
 *
 * @description
 * Formats a value for the axis, the tooltip, the legend and the data table.
 *
 * @type {(value: number) => string}
 */
export type CwChartValueFormat = (value: number) => string;

/**
 * Type CwChartCategoryFormat
 *
 * @description
 * Formats a category for the tooltip title and the announcement (« S45 » → « Semaine 45 »).
 *
 * @type {(category: string) => string}
 */
export type CwChartCategoryFormat = (category: string) => string;

/**
 * Interface CwChartCategorySelect
 *
 * @description
 * Emitted when a category is clicked or chosen with Enter: its key and the values of its series.
 */
export interface CwChartCategorySelect {
  // #region Properties
  /**
   * Property x
   *
   * @description
   * Selected category key.
   *
   * @type {string}
   * @readonly
   */
  readonly x: string;

  /**
   * Property values
   *
   * @description
   * Numeric values of the selected category by series key.
   *
   * @type {Readonly<Record<string, number>>}
   * @readonly
   */
  readonly values: Readonly<Record<string, number>>;
  // #endregion
}

/**
 * Interface CwChartLabels
 *
 * @description
 * Texts used by the chart controls and their accessible descriptions.
 */
export interface CwChartLabels {
  // #region Properties
  /**
   * Property emptyText
   *
   * @description
   * Message shown when there is no data.
   *
   * @type {string}
   * @readonly
   */
  readonly emptyText: string;

  /**
   * Property categoryHeader
   *
   * @description
   * Header for categories in the data table.
   *
   * @type {string}
   * @readonly
   */
  readonly categoryHeader: string;

  /**
   * Property capacityLabel
   *
   * @description
   * Label for the capacity reference.
   *
   * @type {string}
   * @readonly
   */
  readonly capacityLabel: string;

  /**
   * Property othersLabel
   *
   * @description
   * Name of the series that sums the series past `maxSeries`, in the legend, the tooltip and the data table.
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly othersLabel?: string;

  /**
   * Property marker
   *
   * @description
   * Description of a reference marker read by screen readers, from its label and its formatted category (« Aujourd’hui : Jour 7 »).
   *
   * @type {((label: string, category: string) => string) | undefined}
   * @readonly
   */
  readonly marker?: (label: string, category: string) => string;

  /**
   * Property showTable
   *
   * @description
   * Text of the toggle that shows the values as a table (`tableToggle`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly showTable?: string;

  /**
   * Property showChart
   *
   * @description
   * Text of the toggle that shows the plot again (`tableToggle`).
   *
   * @type {string | undefined}
   * @readonly
   */
  readonly showChart?: string;
  // #endregion
}

/**
 * Interface CwChartMarker
 *
 * @description
 * A vertical reference line drawn across the plot of a vertical bar, line or area chart, at the center of the category whose key is `x` (« today » on a burndown). A marker whose category is not in `data` is not drawn.
 */
export interface CwChartMarker {
  // #region Properties
  /**
   * Property x
   *
   * @description
   * Category key the marker stands on, as read by the chart's `x` key.
   *
   * @type {string}
   * @readonly
   */
  readonly x: string;

  /**
   * Property label
   *
   * @description
   * Short text written at the top of the line and read by screen readers (« Today »).
   *
   * @type {string}
   * @readonly
   */
  readonly label: string;
  // #endregion
}
