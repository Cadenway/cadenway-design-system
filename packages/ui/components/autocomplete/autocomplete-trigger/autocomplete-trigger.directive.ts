import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  numberAttribute,
  type InputSignal,
  type InputSignalWithTransform,
  type Signal,
} from '@angular/core';

import type { CwAutocompleteOption } from '../autocomplete-option/autocomplete-option.component';
import type { CwAutocomplete } from '../autocomplete.component';
import type { CwAutocompleteOrigin } from '../autocomplete.types';

/**
 * Function optionalNumber
 *
 * @description
 * Converts an attribute or bound value to a number, keeping an absent value absent so that the
 * legacy `minLength` input still applies.
 *
 * @param {unknown} value - Attribute string, number, or nothing.
 *
 * @returns {number | undefined} Parsed number, or undefined when no value is given.
 */
function optionalNumber(value: unknown): number | undefined {
  return value === null || value === undefined || value === '' ? undefined : numberAttribute(value);
}

/**
 * Function originElement
 *
 * @description
 * Resolves the element a consumer gave as the panel's origin.
 *
 * @param {CwAutocompleteOrigin} origin - Element, element reference or `CdkOverlayOrigin`-like ref.
 *
 * @returns {HTMLElement} Element anchoring the panel.
 */
function originElement(origin: CwAutocompleteOrigin): HTMLElement {
  if (origin instanceof ElementRef) return origin.nativeElement;
  if ('elementRef' in origin) return origin.elementRef.nativeElement;
  return origin;
}

/**
 * Interface Search
 *
 * @description
 * Search range and query in the input field.
 */
interface Search {
  // #region Properties
  /**
   * Property start
   * @readonly
   *
   * @description
   * Start offset of the search.
   *
   * @type {number}
   */
  readonly start: number;

  /**
   * Property end
   * @readonly
   *
   * @description
   * End offset of the search.
   *
   * @type {number}
   */
  readonly end: number;

  /**
   * Property text
   * @readonly
   *
   * @description
   * Text of the query.
   *
   * @type {string}
   */
  readonly text: string;
  // #endregion
}

/**
 * Directive CwAutocompleteTrigger
 *
 * @description
 * Turns a text field into the trigger of a `cw-autocomplete` panel: the field keeps its free text,
 * the panel suggests while the user types (Autocomplete sheet of the Design System artifact).
 *
 * Put it on a native `<input>`, usually with `cwInput` for its look: `[cwAutocomplete]` names the
 * panel. The field carries `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`,
 * `aria-controls` and `aria-activedescendant`; the focus never leaves it. The panel opens once
 * `minLength` characters are typed (never on focus alone by default); with `trigger` (`'@'` for
 * mentions) it opens as soon as the character is typed at the start of a word, and the search is
 * what follows it up to the caret.
 *
 * `cwAutocompleteMinLength` is the same threshold under a name that does not clash with Angular
 * Signal Forms (`[formField]` refuses a `minLength` binding on its node, NG8022); it wins over
 * `minLength` when set, and 0 lets ↓ open the panel on an empty field with the empty query.
 * `cwAutocompleteOpenOnFocus` (opt-in, without `trigger`) opens the panel with the empty query
 * when an empty field receives the focus or a click, or ↓ ↑, and keeps it open when the field is
 * cleared, so a short list of presets shows in full; after Escape it opens again on the next
 * focus, click or arrow, not on other keys. `cwAutocompleteOrigin` anchors the panel on another
 * element (the input group around the field, with its icon and counter): the panel aligns to it
 * and is at least as wide; by default it is the field.
 *
 * Keyboard: ↓ ↑ highlight a suggestion; Enter or Tab choose the highlighted one, and without one
 * Enter keeps the text; Escape closes and keeps the text. Choosing writes the suggestion's text
 * into the field (in place of the mention after `trigger`, followed by a space) and dispatches an
 * `input` event, so the native value accessor of the field (`formControlName`, `[formControl]`,
 * `ngModel`, Signal Forms `[formField]`) takes the new text; not choosing leaves the text as typed.
 */
@Directive({
  selector: 'input[cwAutocomplete]',
  exportAs: 'cwAutocompleteTrigger',
  host: {
    role: 'combobox',
    'aria-autocomplete': 'list',
    '[attr.autocomplete]': 'nativeAutocomplete',
    '[attr.aria-expanded]': 'expanded()',
    '[attr.aria-controls]': 'expanded() ? panel().listboxId : null',
    '[attr.aria-activedescendant]': 'expanded() ? panel().activeId() : null',
    '(input)': 'onInput()',
    '(keydown)': 'onKeydown($event)',
    '(focus)': 'openWhenEmpty()',
    '(click)': 'openWhenEmpty()',
    '(blur)': 'collapse()',
  },
})
export class CwAutocompleteTrigger {
  // #region Properties
  /**
   * Property cwAutocomplete
   * @readonly
   *
   * @description
   * Suggestion panel opened by the field.
   *
   * @type {InputSignal<CwAutocomplete>}
   */
  public readonly cwAutocomplete: InputSignal<CwAutocomplete> = input.required<CwAutocomplete>();

  /**
   * Property trigger
   * @readonly
   *
   * @description
   * Optional character opening a word search.
   *
   * @type {InputSignal<string | undefined>}
   */
  public readonly trigger: InputSignal<string | undefined> = input<string>();

  /**
   * Property minLength
   * @readonly
   *
   * @description
   * Minimum query length without a trigger character.
   *
   * @type {InputSignalWithTransform<number, unknown>}
   */
  public readonly minLength: InputSignalWithTransform<number, unknown> = input(1, {
    transform: numberAttribute,
  });

  /**
   * Property cwAutocompleteMinLength
   * @readonly
   *
   * @description
   * Minimum query length without a trigger character, under a name Signal Forms accepts next to
   * `[formField]`. When set (0 included) it replaces `minLength`; unset, `minLength` applies.
   *
   * @type {InputSignalWithTransform<number | undefined, unknown>}
   */
  public readonly cwAutocompleteMinLength: InputSignalWithTransform<number | undefined, unknown> =
    input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  /**
   * Property cwAutocompleteOpenOnFocus
   * @readonly
   *
   * @description
   * Whether an empty field opens the panel with the empty query on focus, on click and on the
   * arrows, and keeps it open once cleared. False by default; ignored with `trigger`.
   *
   * @type {InputSignalWithTransform<boolean, unknown>}
   */
  public readonly cwAutocompleteOpenOnFocus: InputSignalWithTransform<boolean, unknown> = input(
    false,
    { transform: booleanAttribute },
  );

  /**
   * Property cwAutocompleteOrigin
   * @readonly
   *
   * @description
   * Element the panel is anchored to and at least as wide as, such as the input group wrapping the
   * field; the field itself when unset. Read each time the panel opens.
   *
   * @type {InputSignal<CwAutocompleteOrigin | null | undefined>}
   */
  public readonly cwAutocompleteOrigin: InputSignal<CwAutocompleteOrigin | null | undefined> =
    input<CwAutocompleteOrigin | null | undefined>();

  /**
   * Property field
   * @readonly
   *
   * @description
   * Input element containing the query.
   *
   * @type {HTMLInputElement}
   */
  private readonly field: HTMLInputElement =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  /**
   * Property nativeAutocomplete
   * @readonly
   *
   * @description
   * Native autocomplete attribute retained on the input.
   *
   * @type {string}
   */
  protected readonly nativeAutocomplete: string =
    inject(new HostAttributeToken('autocomplete'), { optional: true }) ?? 'off';

  /**
   * Property current
   *
   * @description
   * Current query range.
   *
   * @type {Search | null}
   */
  private current: Search | null = null;

  /**
   * Property writing
   *
   * @description
   * Whether the directive is writing a selected value.
   *
   * @type {boolean}
   */
  private writing: boolean = false;

  /**
   * Property panel
   * @readonly
   *
   * @description
   * Suggestion panel bound to the input.
   *
   * @type {InputSignal<CwAutocomplete>}
   */
  protected readonly panel: InputSignal<CwAutocomplete> = this.cwAutocomplete;

  /**
   * Property expanded
   * @readonly
   *
   * @description
   * Whether the panel is open for this field: fields sharing one panel are not all expanded.
   *
   * @type {Signal<boolean>}
   */
  protected readonly expanded: Signal<boolean> = computed(
    () => this.panel().isOpen() && this.panel().openedFor() === this.field,
  );
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Closes the panel when the trigger is destroyed.
   */
  public constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.collapse();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method onInput
   *
   * @description
   * Updates the query and opens or closes the panel.
   */
  protected onInput(): void {
    // The `input` event this directive dispatches after a choice is for the forms, not a search.
    if (this.writing) return;
    const search: Search | null = this.readSearch();
    this.current = search;
    const panel: CwAutocomplete = this.panel();
    if (!search) {
      panel.hide();
      return;
    }
    this.open(search);
  }

  /**
   * Method openWhenEmpty
   *
   * @description
   * Opens the panel with the empty query when `cwAutocompleteOpenOnFocus` is set and the field is
   * empty. Bound to focus and click only, so a panel closed with Escape stays closed while the user
   * presses other keys.
   */
  protected openWhenEmpty(): void {
    if (this.expanded() || !this.opensEmpty()) return;
    this.open({ start: 0, end: 0, text: '' });
  }

  /**
   * Method collapse
   *
   * @description
   * Closes the panel when it is open for this field, leaving it open for another field sharing it.
   */
  protected collapse(): void {
    if (this.expanded()) this.panel().hide();
  }

  /**
   * Method onKeydown
   *
   * @description
   * Handles navigation, selection and dismissal keys.
   *
   * @param {KeyboardEvent} event - Keyboard event received by the input.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const panel: CwAutocomplete = this.panel();
    if (!this.expanded()) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const search: Search | null = this.readSearch();
        if (!search) return;
        event.preventDefault();
        this.open(search);
      }
      return;
    }
    switch (event.key) {
      case 'Enter':
        // Without a highlighted suggestion, Enter keeps the text and does what it does natively.
        if (panel.chooseActive()) event.preventDefault();
        return;
      case 'Tab':
        panel.chooseActive();
        panel.hide();
        return;
      case 'Escape':
        event.preventDefault();
        // The Escape closed this panel: it must not also close the dialog around the field.
        event.stopPropagation();
        panel.hide();
        return;
      default:
        if (panel.navigate(event)) event.preventDefault();
    }
  }

  /**
   * Method readSearch
   *
   * @description
   * Reads the query and its range from the input.
   *
   * @returns {Search | null} Current query range and text, or null when the panel should remain closed.
   */
  private readSearch(): Search | null {
    const value: string = this.field.value;
    const trigger: string | undefined = this.trigger();
    if (!trigger) {
      const minLength: number = this.cwAutocompleteMinLength() ?? this.minLength();
      return value.length >= minLength || this.opensEmpty()
        ? { start: 0, end: value.length, text: value }
        : null;
    }
    const caret: number = this.field.selectionStart ?? value.length;
    const before: string = value.slice(0, caret);
    const index: number = before.lastIndexOf(trigger);
    if (index < 0) return null;
    const atWordStart: boolean = index === 0 || /\s/.test(before.charAt(index - 1));
    const text: string = before.slice(index + trigger.length);
    if (!atWordStart || /\s/.test(text)) return null;
    return { start: index, end: caret, text };
  }

  /**
   * Method opensEmpty
   *
   * @description
   * Reports whether the empty field shows every suggestion: `cwAutocompleteOpenOnFocus` is set,
   * there is no `trigger` character and the field holds no text.
   *
   * @returns {boolean} Whether the empty query opens the panel.
   */
  private opensEmpty(): boolean {
    return this.cwAutocompleteOpenOnFocus() && !this.trigger() && this.field.value === '';
  }

  /**
   * Method open
   *
   * @description
   * Emits the query and opens the panel at the origin, writing a chosen suggestion into the field.
   *
   * @param {Search} search - Query range and text to search.
   */
  private open(search: Search): void {
    const panel: CwAutocomplete = this.panel();
    const origin: CwAutocompleteOrigin | null | undefined = this.cwAutocompleteOrigin();
    this.current = search;
    panel.search(search.text);
    panel.showAnchored(this.field, origin ? originElement(origin) : this.field, (option) => {
      this.write(option);
    });
  }

  /**
   * Method write
   *
   * @description
   * Writes a selected suggestion into the input.
   *
   * @param {CwAutocompleteOption} option - Selected suggestion whose text is written to the field.
   */
  private write(option: CwAutocompleteOption): void {
    const text: string = option.text();
    const value: string = this.field.value;
    const trigger: string | undefined = this.trigger();
    const search: Search | null = this.current;
    let next: string;
    let caret: number;
    if (trigger && search) {
      const inserted: string = `${trigger}${text} `;
      next = value.slice(0, search.start) + inserted + value.slice(search.end);
      caret = search.start + inserted.length;
    } else {
      next = text;
      caret = text.length;
    }
    this.field.value = next;
    this.field.setSelectionRange(caret, caret);
    this.writing = true;
    try {
      this.field.dispatchEvent(new Event('input', { bubbles: true }));
    } finally {
      this.writing = false;
    }
    this.current = null;
  }
  // #endregion
}
