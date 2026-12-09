import type { CwChartLabels } from './chart.types';

/**
 * Constant CW_CHART_LABELS
 *
 * @description
 * English default texts of the Chart sheet of the Design System artifact; `othersLabel` and `marker` are written in the same style. `showTable` and `showChart` are the dashboards' toggle of the mockup (`App.dc.html`). An application in another language replaces them with `provideCwChartLabels`.
 *
 * @type {Required<CwChartLabels>}
 */
export const CW_CHART_LABELS: Required<CwChartLabels> = {
  emptyText: 'No data for this period',
  categoryHeader: 'Category',
  capacityLabel: 'Capacity',
  othersLabel: 'Others',
  marker: (label: string, category: string): string => `${label}: ${category}`,
  showTable: 'Show table',
  showChart: 'Show chart',
};

/**
 * Constant CW_CHART_OTHERS_KEY
 *
 * @description
 * Series key of the “Others” series a chart builds when `series` holds more than `maxSeries` entries: the key `categorySelect` reports its value under. When a series or the chart's `x` key already uses it, the chart takes `__others-2`, then `__others-3`…, so it never overwrites the caller's values.
 *
 * @type {string}
 */
export const CW_CHART_OTHERS_KEY: string = '__others';
