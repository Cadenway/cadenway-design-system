import type { ElementRef } from '@angular/core';

/**
 * Type CwAutocompleteOrigin
 *
 * @description
 * Element a `cwAutocompleteOrigin` anchors the panel to: the element itself, its `ElementRef`, or
 * any reference exposing `elementRef` such as the CDK's `CdkOverlayOrigin`.
 *
 * @type {HTMLElement | ElementRef<HTMLElement> | { readonly elementRef: ElementRef<HTMLElement> }}
 */
export type CwAutocompleteOrigin =
  HTMLElement | ElementRef<HTMLElement> | { readonly elementRef: ElementRef<HTMLElement> };

/**
 * Interface CwAutocompleteLabels
 *
 * @description
 * Texts used by Autocomplete instances.
 */
export interface CwAutocompleteLabels {
  // #region Properties
  /**
   * Property loading
   *
   * @description
   * Loading message.
   *
   * @type {string}
   */
  loading: string;

  /**
   * Property empty
   *
   * @description
   * Message for an unmatched query.
   *
   * @type {(query: string) => string}
   */
  empty: (query: string) => string;

  /**
   * Property aria
   *
   * @description
   * Suggestion list accessible name.
   *
   * @type {string}
   */
  aria: string;

  /**
   * Property results
   *
   * @description
   * Suggestion count announcement.
   *
   * @type {(count: number) => string}
   */
  results: (count: number) => string;
  // #endregion
}
