/*
 * Public API of @cadenway/ui/autocomplete (Autocomplete sheet of the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwAutocomplete } from './autocomplete.component';
export { CwAutocompleteGroup } from './autocomplete-group/autocomplete-group.component';
export { CwAutocompleteOption } from './autocomplete-option/autocomplete-option.component';
export { CwAutocompleteTrigger } from './autocomplete-trigger/autocomplete-trigger.directive';

export { CW_AUTOCOMPLETE_LABELS } from './autocomplete.constants';
export { provideCwAutocompleteLabels } from './autocomplete.providers';
export type { CwAutocompleteLabels, CwAutocompleteOrigin } from './autocomplete.types';
