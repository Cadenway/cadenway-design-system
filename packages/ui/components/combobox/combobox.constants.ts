import type { CwComboboxLabels } from './combobox.types';

/**
 * Constant CW_COMBOBOX_LABELS
 *
 * @description
 * English default texts of the Combobox sheet of the Design System artifact, replaced with
 * `provideCwComboboxLabels`.
 *
 * @type {CwComboboxLabels}
 */
export const CW_COMBOBOX_LABELS: CwComboboxLabels = {
  placeholder: 'Choose…',
  searchPlaceholder: 'Search…',
  emptyText: 'No results',
  createLabel: (query: string) => `Create “${query}”`,
  loadingText: 'Searching…',
  summary: (count: number) => `${String(count)} selected`,
  resultsLabel: (count: number) => (count === 1 ? '1 result' : `${String(count)} results`),
  disabledLabel: 'Disabled',
};
