import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  type Signal,
  type WritableSignal,
} from '@angular/core';
import { ɵprefersReducedMotion } from '@cadenway/ui/core';

import { CwAccordionItem } from '../accordion-item/accordion-item.component';
import type { CwAccordionVariant } from '../accordion.types';

/**
 * Constant CONTENT
 *
 * @description
 * Grid and fade classes for the Accordion sheet's 300 ms transition, keyed to the panel's own
 * attributes so nested blocks do not inherit an ancestor's state.
 *
 * The rows fold to zero only while the panel is `inert` (folding away, or closed without
 * `hidden="until-found"`) or `hidden`; any other panel is laid out open. When the browser removes
 * `hidden` for a find in page or text fragment match, before or after hydration, the panel is
 * therefore open in the same task, before the browser scrolls to the match and before Angular
 * renders; a closed panel that is neither `inert` nor `hidden` drops its transition so it opens at
 * once. The grid display applies only without `hidden`: a browser without `hidden="until-found"`
 * keeps its own `[hidden] { display: none }`, so the server-rendered panel is neither focusable nor
 * exposed before hydration. Where `content-visibility` exists, a panel hidden until found is a block
 * box (`content-visibility` has no effect on the inline box of a custom element) with its content
 * skipped, the user agent style of `hidden="until-found"`, also kept by a browser that lacks the
 * attribute's search behaviour.
 *
 * @type {string}
 */
const CONTENT: string =
  '[&:not([hidden])]:grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 ease-snap motion-reduce:transition-none ' +
  '[&:is([inert],[hidden])]:grid-rows-[0fr] [&:is([inert],[hidden])]:opacity-0 ' +
  '[&[data-state=closed]:not([inert])]:transition-none ' +
  'supports-[content-visibility:hidden]:[&[hidden=until-found]]:block ' +
  'supports-[content-visibility:hidden]:[&[hidden=until-found]]:[content-visibility:hidden]';

/**
 * Constant REGIONS
 *
 * @description
 * Region spacing for each variant, aligning content text with the trigger title.
 *
 * @type {Record<CwAccordionVariant, string>}
 */
const REGIONS: Record<CwAccordionVariant, string> = {
  default: 'px-2 pt-0.5 pb-3 text-sm',
  card: 'px-3 pt-0.5 pb-3 text-sm',
};

/**
 * Constant FOLD_PROPERTY
 *
 * @description
 * The transitioned property whose `transitionend` means the panel has folded away.
 *
 * @type {string}
 */
const FOLD_PROPERTY: string = 'grid-template-rows';

/**
 * Constant FOLD_MARGIN
 *
 * @description
 * Milliseconds added to the fold transition before the panel is hidden without a `transitionend`
 * (a background tab, an accordion hidden by an ancestor, where the transition never runs).
 *
 * @type {number}
 */
const FOLD_MARGIN: number = 50;

/**
 * Constant VOICEOVER_FIXED_SAFARI
 *
 * @description
 * First Safari major whose VoiceOver reaches content revealed by removing `hidden="until-found"`
 * from script. WebKit bug 310623, reproduced on Safari 26.3.1 and 26.5, is fixed in Safari 27.0
 * (release notes: VoiceOver unable to navigate to content revealed by disclosure widgets using
 * `hidden="until-found"`). A find in page reveal is not affected.
 *
 * @type {number}
 */
const VOICEOVER_FIXED_SAFARI: number = 27;

/**
 * Function revealHidesFromVoiceOver
 *
 * @description
 * Tells whether the browser runs a WebKit whose VoiceOver cannot navigate into a panel once script
 * removes its `hidden="until-found"` (WebKit bug 310623), so the accordion keeps its `inert`
 * fallback there. The engine is WebKit when the user agent names `AppleWebKit` without the
 * `Chrome/` token every Blink browser carries (Edge, Opera, Android WebView, `HeadlessChrome/` included); every iOS
 * and iPadOS browser is WebKit and has no `Chrome/` token (`CriOS`, `FxiOS`, `EdgiOS`). The fix
 * ships with Safari, so the version read is Safari's `Version/` token, present in Safari on macOS,
 * iOS and iPadOS (desktop mode included). A WebKit user agent without it (Chrome, Firefox or Edge
 * on iOS, in-app web views) cannot tell its WebKit build, since iOS 26 freezes the OS version in
 * the user agent, and counts as affected: those browsers keep the previous behaviour (closed panels
 * `inert`, not searchable) rather than risk unreachable content.
 *
 * @param {string} userAgent - The browser's `navigator.userAgent`.
 *
 * @returns {boolean} Whether closed panels should stay `inert` instead of `hidden="until-found"`.
 */
function revealHidesFromVoiceOver(userAgent: string): boolean {
  if (!userAgent.includes('AppleWebKit/') || /(?:Chrome|Chromium)\//.test(userAgent)) {
    return false;
  }
  const safari: RegExpExecArray | null = /\bVersion\/(\d+)/.exec(userAgent);
  return !safari || Number(safari[1]) < VOICEOVER_FIXED_SAFARI;
}

/**
 * Type FoldPhase
 *
 * @description
 * Where a panel stands between open and searchable-hidden: `open`, `closing` while it folds away
 * (inert, so nothing in it takes the focus mid-fold), `collapsed` once folded.
 *
 * @type {'open' | 'closing' | 'collapsed'}
 */
type FoldPhase = 'open' | 'closing' | 'collapsed';

/**
 * Function milliseconds
 *
 * @description
 * Reads one CSS time (`0.3s`, `300ms`) in milliseconds.
 *
 * @param {string} time - Computed CSS time.
 *
 * @returns {number} Milliseconds, 0 when the value cannot be read.
 */
function milliseconds(time: string): number {
  const value: number = Number.parseFloat(time);
  if (Number.isNaN(value)) return 0;
  return time.trim().endsWith('ms') ? value : value * 1000;
}

/**
 * Function foldDuration
 *
 * @description
 * Reads how long the fold transition of `element` lasts, delay included, from its computed style.
 * Only the timing is read: a panel opened by a match had its transitioned properties dropped, and
 * the fold that closes it plays all the same. Reduced motion and a test DOM without styles count as
 * no transition.
 *
 * @param {HTMLElement} element - Folding content element.
 * @param {Document} document - Document the element belongs to.
 *
 * @returns {number} Milliseconds until the fold ends, 0 when nothing is to be waited for.
 */
function foldDuration(element: HTMLElement, document: Document): number {
  const view: Window | null = document.defaultView;
  if (!view || ɵprefersReducedMotion(document)) return 0;
  const style: CSSStyleDeclaration = view.getComputedStyle(element);
  const durations: string[] = style.transitionDuration.split(',');
  const delays: string[] = style.transitionDelay.split(',');
  const total: number = Math.max(
    0,
    ...durations.map(
      (duration, index) =>
        milliseconds(duration) + milliseconds(delays[index % delays.length] ?? ''),
    ),
  );
  // The reduced-motion rule of @cadenway/tokens shortens transitions to 0.01 ms.
  return total >= 1 ? total : 0;
}

/**
 * Class CwAccordionContent
 * @class CwAccordionContent
 *
 * @description
 * The folding content of a `cw-accordion-item` (Accordion sheet of the Design System artifact).
 *
 * Renders a `role="region"` named by its trigger (`aria-labelledby`) and referenced by the
 * trigger's `aria-controls`. Its content stays rendered while closed, and closed sections remain
 * searchable like a native `<details>`: once folded, the panel carries `hidden="until-found"`, which
 * keeps it out of the tab order and the accessibility tree yet lets find in page and text fragment
 * links (`#:~:text=`) match its text. On a match the browser fires `beforematch` and removes
 * `hidden`: the panel is laid out open at once by its styles alone, so the browser scrolls to the
 * final position, and the section opens through the accordion's own path (`[(value)]` updates;
 * single mode closes the other one). The server render carries `hidden="until-found"` as well, so
 * text fragment links resolve before hydration; a section the browser revealed before hydration
 * stays open and opens in the model as it hydrates.
 *
 * While it folds away the panel is `inert`. A disabled section, a browser without
 * `hidden="until-found"` (no `onbeforematch`), or a WebKit before Safari 27, whose VoiceOver cannot
 * enter a panel revealed from script (WebKit bug 310623), keeps it `inert` while closed instead, so
 * its text cannot be found. The rows shrink to zero in every case.
 */
@Component({
  selector: 'cw-accordion-content',
  host: {
    class: CONTENT,
    '[attr.data-state]': 'item.state()',
    '[attr.hidden]': 'untilFound() ? "until-found" : null',
    '[attr.inert]': 'inert() ? "" : null',
    '(beforematch)': 'onBeforeMatch($event)',
    '(transitionend)': 'onTransitionEnd($event)',
  },
  templateUrl: './accordion-content.component.html',
})
export class CwAccordionContent {
  // #region Properties
  /**
   * Property item
   * @readonly
   *
   * @description
   * Parent section providing expansion state and accessible identifiers.
   *
   * @type {CwAccordionItem}
   */
  protected readonly item: CwAccordionItem = inject(CwAccordionItem);

  /**
   * Property element
   * @readonly
   *
   * @description
   * Host element that carries `hidden="until-found"` and receives `beforematch`.
   *
   * @type {HTMLElement}
   */
  private readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Property document
   * @readonly
   *
   * @description
   * Document used to read reduced motion and the computed fold transition.
   *
   * @type {Document}
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property browser
   * @readonly
   *
   * @description
   * Whether the brick runs in a browser rather than in a server render.
   *
   * @type {boolean}
   */
  private readonly browser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * Property untilFoundSupported
   * @readonly
   *
   * @description
   * Whether the browser reveals `hidden="until-found"` content for a match (`onbeforematch`); the
   * server render assumes so.
   *
   * @type {boolean}
   */
  private readonly untilFoundSupported: boolean = !this.browser || 'onbeforematch' in this.element;

  /**
   * Property searchableSupported
   * @readonly
   *
   * @description
   * Whether closed panels can be searchable. The server render assumes so, so that text fragment
   * links resolve before hydration (a browser without the attribute's search behaviour still hides
   * that markup). Once hydrated, a browser without `onbeforematch`, or a WebKit before Safari 27
   * (`revealHidesFromVoiceOver`), keeps closed panels `inert` instead, as before: they fold with
   * their transition, and opening one never removes `hidden="until-found"` from script.
   *
   * @type {boolean}
   */
  private readonly searchableSupported: boolean =
    this.untilFoundSupported &&
    !(
      this.browser && revealHidesFromVoiceOver(this.document.defaultView?.navigator.userAgent ?? '')
    );

  /**
   * Property searchable
   * @readonly
   *
   * @description
   * Whether this panel hides as `until-found` when folded; a disabled section stays unfindable.
   *
   * @type {Signal<boolean>}
   */
  private readonly searchable: Signal<boolean> = computed(
    () => this.searchableSupported && !this.item.disabled(),
  );

  /**
   * Property phase
   * @readonly
   *
   * @description
   * Fold phase following the section's expansion: a section closed from the start is collapsed
   * at once, a section that closes later folds away first unless there is no transition to wait for.
   *
   * @type {WritableSignal<FoldPhase>}
   */
  private readonly phase: WritableSignal<FoldPhase> = linkedSignal<boolean, FoldPhase>({
    source: this.item.expanded,
    computation: (expanded: boolean, previous?: { source: boolean; value: FoldPhase }) => {
      if (expanded) return 'open';
      if (!previous || !this.browser) return 'collapsed';
      return foldDuration(this.element, this.document) > 0 ? 'closing' : 'collapsed';
    },
  });

  /**
   * Property revealing
   * @readonly
   *
   * @description
   * Whether hydration reuses a panel the browser already revealed for a match, until the section
   * opens after the first render; meanwhile the panel is neither hidden again nor `inert`, so the
   * match stays shown, laid out open, and highlighted.
   *
   * @type {WritableSignal<boolean>}
   */
  private readonly revealing: WritableSignal<boolean> = signal(
    this.browser && this.revealedBeforeHydration(),
  );

  /**
   * Property untilFound
   * @readonly
   *
   * @description
   * Whether the folded panel carries `hidden="until-found"`.
   *
   * @type {Signal<boolean>}
   */
  protected readonly untilFound: Signal<boolean> = computed(
    () => this.searchable() && this.phase() === 'collapsed' && !this.revealing(),
  );

  /**
   * Property inert
   * @readonly
   *
   * @description
   * Whether the closed panel is `inert`: while it folds away, or when it cannot be searchable.
   *
   * @type {Signal<boolean>}
   */
  protected readonly inert: Signal<boolean> = computed(
    () => !this.item.expanded() && !this.untilFound() && !this.revealing(),
  );

  /**
   * Property revealWatch
   *
   * @description
   * Observer armed by `beforematch` until the browser removes `hidden`, to hide the panel again
   * when the model kept the section closed; undefined when nothing is watched.
   *
   * @type {MutationObserver | undefined}
   */
  private revealWatch: MutationObserver | undefined;

  /**
   * Property regionClasses
   * @readonly
   *
   * @description
   * Content spacing classes for the parent accordion's variant.
   *
   * @type {Signal<string>}
   */
  protected readonly regionClasses: Signal<string> = computed(
    () => REGIONS[this.item.accordion.variant()],
  );
  // #endregion

  // #region Constructor
  /**
   * Constructor
   *
   * @description
   * Opens a section that the browser revealed before hydration, and hides a folding panel after
   * its transition when no `transitionend` comes.
   *
   * @constructor
   */
  public constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.revealWatch?.disconnect();
    });

    // The section's inputs are not set while the brick is built: open it after the first render.
    if (this.revealing()) {
      afterNextRender(() => {
        this.reveal();
      });
    }

    effect((onCleanup) => {
      if (this.phase() !== 'closing') return;
      const wait: number = foldDuration(this.element, this.document) + FOLD_MARGIN;
      const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
        this.collapse();
      }, wait);
      onCleanup(() => {
        clearTimeout(timer);
      });
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method onBeforeMatch
   * @method onBeforeMatch
   *
   * @description
   * Opens the section when find in page or a text fragment matches text in its folded panel; the
   * event of a nested accordion's panel is left to that panel.
   *
   * @param {Event} event - `beforematch` event fired by the browser.
   */
  protected onBeforeMatch(event: Event): void {
    if (event.target !== this.element) return;
    this.watchReveal();
    this.reveal();
  }

  /**
   * Method onTransitionEnd
   * @method onTransitionEnd
   *
   * @description
   * Hides the panel as `until-found` once its rows have folded; transitions of its content and of
   * its opacity are ignored.
   *
   * @param {TransitionEvent} event - Transition end event bubbling to the host.
   */
  protected onTransitionEnd(event: TransitionEvent): void {
    if (event.target === this.element && event.propertyName === FOLD_PROPERTY) this.collapse();
  }

  /**
   * Method watchReveal
   * @method watchReveal
   *
   * @description
   * Waits for the browser to remove `hidden` after `beforematch`, then puts
   * `hidden="until-found"` back when the section is still closed: a synchronous `valueChange`
   * subscriber may restore the previous value (a controlled selection), and Angular then sees no
   * change to re-apply. A section that opened, or that started folding, is left to its bindings.
   */
  private watchReveal(): void {
    this.revealWatch?.disconnect();
    const view: (Window & typeof globalThis) | null = this.document.defaultView;
    if (!view) return;
    const watch: MutationObserver = new view.MutationObserver(() => {
      if (this.element.hasAttribute('hidden')) return;
      watch.disconnect();
      this.revealWatch = undefined;
      if (this.untilFound()) this.element.setAttribute('hidden', 'until-found');
    });
    watch.observe(this.element, { attributes: true, attributeFilter: ['hidden'] });
    this.revealWatch = watch;
  }

  /**
   * Method reveal
   * @method reveal
   *
   * @description
   * Opens a closed section through the accordion's model; the browser has already laid its panel out
   * open by removing `hidden`.
   */
  private reveal(): void {
    this.revealing.set(false);
    if (this.item.expanded() || this.item.disabled()) return;
    this.item.toggle();
  }

  /**
   * Method collapse
   * @method collapse
   *
   * @description
   * Ends the fold of a closing panel; a panel reopened meanwhile is left open.
   */
  private collapse(): void {
    if (this.phase() === 'closing') this.phase.set('collapsed');
  }

  /**
   * Method revealedBeforeHydration
   * @method revealedBeforeHydration
   *
   * @description
   * Tells whether hydration reuses a server-rendered closed panel that the browser has already
   * revealed for a match: a closed, enabled panel is rendered with `hidden="until-found"` and
   * without `inert`, and the browser removes that `hidden` when it reveals the panel. An element
   * created on the client has no `data-state` yet when the brick is built. A WebKit before Safari
   * 27 counts too: the browser, not script, removed `hidden`, which WebKit bug 310623 spares.
   *
   * @returns {boolean} Whether the panel was revealed before hydration.
   */
  private revealedBeforeHydration(): boolean {
    return (
      this.untilFoundSupported &&
      this.element.getAttribute('data-state') === 'closed' &&
      !this.element.hasAttribute('hidden') &&
      !this.element.hasAttribute('inert')
    );
  }
  // #endregion
}
