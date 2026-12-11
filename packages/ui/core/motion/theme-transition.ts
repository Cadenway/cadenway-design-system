import { ɵprefersReducedMotion } from '../a11y/reduced-motion';

/**
 * Interface CwThemeTransitionOrigin
 *
 * @description
 * Viewport point, in CSS pixels, that the theme reveal grows from: usually the center of the theme
 * toggle, or the `clientX` and `clientY` of the click.
 */
export interface CwThemeTransitionOrigin {
  // #region Properties
  /**
   * Property x
   * @readonly
   *
   * @description
   * Horizontal position in CSS pixels from the left edge of the viewport.
   *
   * @type {number}
   */
  readonly x: number;

  /**
   * Property y
   * @readonly
   *
   * @description
   * Vertical position in CSS pixels from the top edge of the viewport.
   *
   * @type {number}
   */
  readonly y: number;
  // #endregion
}

/**
 * Interface CwThemeTransitionOptions
 *
 * @description
 * Where the theme reveal starts and whether the caller already knows motion is reduced.
 */
export interface CwThemeTransitionOptions {
  // #region Properties
  /**
   * Property origin
   * @readonly
   *
   * @description
   * Point the circle grows from. When omitted, the reveal starts at the bottom center of the
   * viewport (`50% 100%`), as in the mockup.
   *
   * @type {CwThemeTransitionOrigin | undefined}
   */
  readonly origin?: CwThemeTransitionOrigin;

  /**
   * Property reducedMotion
   * @readonly
   *
   * @description
   * Skips the animation when true, for an application setting that the document does not carry.
   * The system preference and `data-reduced-motion` on the root element skip it in any case.
   *
   * @type {boolean | undefined}
   */
  readonly reducedMotion?: boolean;
  // #endregion
}

/**
 * Constant THEME_TRANSITION_ATTRIBUTE
 *
 * @description
 * Root attribute present while a theme reveal runs. The rules of `@cadenway/tokens/theme.css` turn
 * the default cross-fade of the root snapshots off under it only, so the view transitions of the
 * router or of the application keep their own animation.
 *
 * @type {string}
 */
const THEME_TRANSITION_ATTRIBUTE: string = 'data-cw-theme-transition';

/**
 * Constant THEME_TRANSITION_DURATION
 *
 * @description
 * Length of the reveal in milliseconds (mockup `App.dc.html`, `cw-circle-blur-reveal`: 0.7 s).
 *
 * @type {number}
 */
const THEME_TRANSITION_DURATION: number = 700;

/**
 * Constant THEME_TRANSITION_EASING
 *
 * @description
 * Easing of the reveal, the mockup's `cubic-bezier(.4, 0, .2, 1)`.
 *
 * @type {string}
 */
const THEME_TRANSITION_EASING: string = 'cubic-bezier(0.4, 0, 0.2, 1)';

/**
 * Constant THEME_TRANSITION_DEFAULT_ORIGIN
 *
 * @description
 * CSS position the reveal grows from without an origin: the bottom center of the viewport.
 *
 * @type {string}
 */
const THEME_TRANSITION_DEFAULT_ORIGIN: string = '50% 100%';

/**
 * Interface ThemeTransitionState
 *
 * @description
 * Theme changes of one document: the change still waiting for its reveal's update callback and
 * the reveal that is still running.
 */
interface ThemeTransitionState {
  // #region Properties
  /**
   * Property pending
   *
   * @description
   * Run-once wrapper of the change the browser has not applied yet, or null. A newer call runs it
   * first, so every change applies in call order (two quick relative toggles both count) and the
   * late update callback of the skipped reveal finds it already done.
   *
   * @type {(() => void) | null}
   */
  pending: (() => void) | null;

  /**
   * Property transition
   *
   * @description
   * Reveal that owns the root attribute, or null. A newer call skips it, and its end must not
   * remove the attribute a newer reveal still needs.
   *
   * @type {ViewTransition | null}
   */
  transition: ViewTransition | null;
  // #endregion
}

/**
 * Constant states
 *
 * @description
 * Theme change state per document, created on the first call.
 *
 * @type {WeakMap<Document, ThemeTransitionState>}
 */
const states: WeakMap<Document, ThemeTransitionState> = new WeakMap<
  Document,
  ThemeTransitionState
>();

/**
 * Function cwThemeTransition
 *
 * @description
 * Applies a theme change behind the light and dark switch animation of Cadenway: the new theme is
 * revealed by a circle that grows from `origin` while an 8 px blur clears, over 700 ms (mockup
 * `App.dc.html`, `themeTransition`). `change` performs the change itself, for example setting
 * `data-theme` on the root element; it runs exactly once.
 *
 * With View Transitions (`document.startViewTransition`), `change` runs asynchronously, once the
 * browser has captured the current page, and the root element carries `data-cw-theme-transition`
 * until the transition ends. The consumer stylesheet must import `@cadenway/tokens/theme.css`,
 * whose rules turn the default cross-fade of the root snapshots off under that attribute.
 *
 * `change` runs synchronously, without any animation, when the document has no View Transitions
 * (older browsers, server rendering), when `options.reducedMotion` is true, or when reduced motion
 * is requested by `prefers-reduced-motion: reduce` or by `data-reduced-motion` on the root element.
 * A reveal that cannot start (the page is hidden, another transition replaced it) only loses its
 * animation: that rejection is swallowed.
 *
 * Calls on the same document apply their changes in call order. A call made while an earlier
 * reveal is still running first runs the earlier `change` if the browser has not run it yet, then
 * skips that reveal: only the latest change animates, and the final state is the result of every
 * change, so relative updates (`theme.update((dark) => !dark)`) are never lost.
 *
 * @param {Document} document - Document whose theme changes, usually Angular's `DOCUMENT`.
 * @param {() => void} change - Applies the new theme to the document.
 * @param {CwThemeTransitionOptions} options - Origin of the reveal and the application's reduced-motion setting.
 *
 * @returns {Promise<void>} Settles once this call's `change` has run: resolves after it returns,
 * rejects with the error it threw (a thrown non-`Error` value becomes the `cause` of an `Error`).
 * It does not wait for the animation.
 */
export function cwThemeTransition(
  document: Document,
  change: () => void,
  options: CwThemeTransitionOptions = {},
): Promise<void> {
  const root: HTMLElement = document.documentElement;
  const state: ThemeTransitionState = states.get(document) ?? { pending: null, transition: null };
  states.set(document, state);

  let settle: (error?: Error) => void = (): void => undefined;
  const done: Promise<void> = new Promise<void>((resolve, reject) => {
    settle = (error?: Error): void => {
      if (error === undefined) resolve();
      else reject(error);
    };
  });
  let ran: boolean = false;
  // The error settles this call's promise rather than escaping: a newer call may be the one that
  // runs this change, and it must not fail because of it.
  const run: () => void = (): void => {
    if (ran) return;
    ran = true;
    if (state.pending === run) state.pending = null;
    try {
      change();
      settle();
    } catch (error: unknown) {
      settle(error instanceof Error ? error : new Error('Theme change failed', { cause: error }));
    }
  };

  state.pending?.();
  const previous: ViewTransition | null = state.transition;
  state.transition = null;
  previous?.skipTransition();

  if (
    typeof document.startViewTransition !== 'function' ||
    options.reducedMotion === true ||
    ɵprefersReducedMotion(document)
  ) {
    if (previous) root.removeAttribute(THEME_TRANSITION_ATTRIBUTE);
    run();
    return done;
  }

  const position: string = options.origin
    ? `${String(options.origin.x)}px ${String(options.origin.y)}px`
    : THEME_TRANSITION_DEFAULT_ORIGIN;
  root.setAttribute(THEME_TRANSITION_ATTRIBUTE, '');
  state.pending = run;
  const transition: ViewTransition = document.startViewTransition(run);
  state.transition = transition;

  const end: () => void = (): void => {
    if (state.transition !== transition) return;
    state.transition = null;
    root.removeAttribute(THEME_TRANSITION_ATTRIBUTE);
  };
  void transition.finished.then(end, end);
  void transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [`circle(0% at ${position})`, `circle(150% at ${position})`],
          filter: ['blur(8px)', 'blur(0px)'],
        },
        {
          duration: THEME_TRANSITION_DURATION,
          easing: THEME_TRANSITION_EASING,
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => undefined);
  return done;
}
