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
 * Theme changes of one document: which call is the latest and which reveal is still running.
 */
interface ThemeTransitionState {
  // #region Properties
  /**
   * Property generation
   *
   * @description
   * Number of the latest call. The delayed update callback of an older reveal compares it with
   * its own and does nothing once a newer change exists, so it cannot bring an older theme back.
   *
   * @type {number}
   */
  generation: number;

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
 * `data-theme` on the root element; it runs at most once, and the `change` of the latest call
 * always runs.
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
 * A call made while an earlier reveal of the same document is still running skips that reveal,
 * and the earlier `change`, if the browser has not run it yet, is dropped: the latest theme wins
 * whatever order the browser calls the update callbacks in.
 *
 * @param {Document} document - Document whose theme changes, usually Angular's `DOCUMENT`.
 * @param {() => void} change - Applies the new theme to the document.
 * @param {CwThemeTransitionOptions} options - Origin of the reveal and the application's reduced-motion setting.
 *
 * @returns {Promise<void>} Settles once `change` has run, or has been dropped for a newer call:
 * resolves after it returns, rejects with the error it threw. It does not wait for the animation.
 */
export function cwThemeTransition(
  document: Document,
  change: () => void,
  options: CwThemeTransitionOptions = {},
): Promise<void> {
  const root: HTMLElement = document.documentElement;
  const state: ThemeTransitionState = states.get(document) ?? { generation: 0, transition: null };
  states.set(document, state);
  const generation: number = ++state.generation;
  const previous: ViewTransition | null = state.transition;
  state.transition = null;
  previous?.skipTransition();

  if (
    typeof document.startViewTransition !== 'function' ||
    options.reducedMotion === true ||
    ɵprefersReducedMotion(document)
  ) {
    if (previous) root.removeAttribute(THEME_TRANSITION_ATTRIBUTE);
    // The executor runs synchronously, and a throw in it rejects the promise with that error.
    return new Promise<void>((resolve) => {
      change();
      resolve();
    });
  }

  const position: string = options.origin
    ? `${String(options.origin.x)}px ${String(options.origin.y)}px`
    : THEME_TRANSITION_DEFAULT_ORIGIN;
  root.setAttribute(THEME_TRANSITION_ATTRIBUTE, '');
  const transition: ViewTransition = document.startViewTransition(() => {
    if (state.generation === generation) change();
  });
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
  return transition.updateCallbackDone;
}
