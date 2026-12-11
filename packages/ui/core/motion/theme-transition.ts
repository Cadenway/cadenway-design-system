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
 * Type CwThemeChange
 *
 * @description
 * Applies a theme to the document. Its synchronous part applies the theme (sets the root attribute,
 * or the signal that drives it); it may return a promise that resolves once the new theme is
 * rendered, and its reveal captures the new view only then.
 *
 * @type {() => void | Promise<void>}
 */
export type CwThemeChange = () => void | Promise<void>;

/**
 * Interface ThemeChangeEntry
 *
 * @description
 * One call's change, waiting in its document's queue.
 */
interface ThemeChangeEntry {
  // #region Properties
  /**
   * Property change
   * @readonly
   *
   * @description
   * Change given by the caller.
   *
   * @type {CwThemeChange}
   */
  readonly change: CwThemeChange;

  /**
   * Property held
   *
   * @description
   * Whether the change waits for the update callback of its reveal, so the browser captures the
   * old view first. A newer call releases it, and the queue then runs it in turn.
   *
   * @type {boolean}
   */
  held: boolean;

  /**
   * Property settle
   * @readonly
   *
   * @description
   * Settles the caller's promise and `applied` once the change has run.
   *
   * @type {(error?: Error) => void}
   */
  readonly settle: (error?: Error) => void;

  /**
   * Property applied
   * @readonly
   *
   * @description
   * Resolves once the change has run, even when it failed: what the update callback of the reveal
   * waits for, since a failed change has nothing left to capture.
   *
   * @type {Promise<void>}
   */
  readonly applied: Promise<void>;
  // #endregion
}

/**
 * Interface ThemeTransitionState
 *
 * @description
 * Theme changes of one document: the ordered queue of changes still to run and the reveal that is
 * still running.
 */
interface ThemeTransitionState {
  // #region Properties
  /**
   * Property queue
   * @readonly
   *
   * @description
   * Changes not run yet, in call order.
   *
   * @type {ThemeChangeEntry[]}
   */
  readonly queue: ThemeChangeEntry[];

  /**
   * Property running
   *
   * @description
   * Whether the synchronous part of a change of this document is executing. `cwThemeTransition`
   * rejects a call made then, which could only run after the change that requested it; a call
   * made once that part has returned, even while the promise it returned is pending, queues.
   *
   * @type {boolean}
   */
  running: boolean;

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
 * Function asError
 *
 * @description
 * Turns a thrown value into the rejection reason of the caller's promise.
 *
 * @param {unknown} error - Value thrown or rejected by a change.
 *
 * @returns {Error} The value itself when it is an `Error`, else an `Error` with it as `cause`.
 */
function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error('Theme change failed', { cause: error });
}

/**
 * Function isPromiseLike
 *
 * @description
 * Tells an asynchronous change, which the queue waits for, from a synchronous one.
 *
 * @param {unknown} value - Value returned by a change.
 *
 * @returns {boolean} Whether the value has a `then` method.
 */
function isPromiseLike(value: unknown): value is PromiseLike<void> {
  return (
    (typeof value === 'object' || typeof value === 'function') &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * Function drain
 *
 * @description
 * Starts the queued changes of a document in call order, each once, until the queue is empty or
 * its head waits for its reveal. The next change starts as soon as the synchronous part of the
 * previous one has returned, since that part applies the theme: the promise a change returns only
 * tells when it is rendered, and settles that change's caller and reveal, never the queue.
 *
 * @param {ThemeTransitionState} state - State of the document whose queue runs.
 */
function drain(state: ThemeTransitionState): void {
  if (state.running) return;
  while (state.queue.length > 0 && !state.queue[0].held) {
    const entry: ThemeChangeEntry = state.queue[0];
    state.queue.shift();
    let result: void | Promise<void>;
    state.running = true;
    try {
      result = entry.change();
    } catch (error: unknown) {
      state.running = false;
      entry.settle(asError(error));
      continue;
    }
    state.running = false;
    if (isPromiseLike(result)) {
      void Promise.resolve(result).then(
        () => {
          entry.settle();
        },
        (error: unknown) => {
          entry.settle(asError(error));
        },
      );
    } else {
      entry.settle();
    }
  }
}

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
 * While the reveal runs, about 700 ms, the page does not receive pointer input: the reveal captures
 * the root element, and the browser takes a captured element and its contents out of hit-testing
 * (css-view-transitions-1, section 4.2), so a click, a tap or a hover meant for the page in that
 * window, a second press on the toggle included, reaches the root element and is lost.
 * `pointer-events` on `::view-transition` does not change it. This is accepted (owner decision of
 * 2026-12-12), as in the webapp.
 *
 * `change` applies its effect synchronously and may return a promise only to say when the new
 * theme is rendered: the browser captures the new view once `change` returns, or once that
 * promise resolves. In Angular, either set the root attribute in `change`, or set the signal that
 * drives the rendered theme and return a promise that resolves after the next render:
 * `new Promise((resolve) => { theme.set(next); afterNextRender(() => resolve(), { injector }); })`.
 *
 * `change` runs without any animation, synchronously when nothing runs before it, when the
 * document has no View Transitions (older browsers, server rendering), when
 * `options.reducedMotion` is true, or when reduced motion is requested by
 * `prefers-reduced-motion: reduce` or by `data-reduced-motion` on the root element. A reveal that
 * cannot start (the page is hidden, another transition replaced it) only loses its animation: that
 * rejection is swallowed.
 *
 * Calls on the same document start their changes in call order, each once the synchronous part
 * of the previous one has returned; a pending promise does not hold the next change back. A call
 * made during the synchronous part of a change of the same document is rejected at once and
 * changes nothing: apply the new theme in the same change. A call made from the change's
 * asynchronous part queues like any other. A call made while an earlier reveal is still running
 * releases the earlier change if the browser has not run it yet, so it starts first, and skips
 * that reveal: only the latest change animates, and the final state is the result of every
 * change, so relative updates (`theme.update((dark) => !dark)`) are never lost.
 *
 * @param {Document} document - Document whose theme changes, usually Angular's `DOCUMENT`.
 * @param {CwThemeChange} change - Applies the new theme to the document.
 * @param {CwThemeTransitionOptions} options - Origin of the reveal and the application's reduced-motion setting.
 *
 * @returns {Promise<void>} Settles once this call's `change` has run and the promise it returned
 * has settled: resolves when it succeeds, rejects with its own error otherwise (a non-`Error`
 * value becomes the `cause` of an `Error`). It does not wait for the animation. Rejects at once,
 * without running `change`, when called during the synchronous part of a change of the same
 * document.
 */
export function cwThemeTransition(
  document: Document,
  change: CwThemeChange,
  options: CwThemeTransitionOptions = {},
): Promise<void> {
  const root: HTMLElement = document.documentElement;
  const state: ThemeTransitionState = states.get(document) ?? {
    queue: [],
    running: false,
    transition: null,
  };
  states.set(document, state);
  if (state.running) {
    return Promise.reject(
      new Error(
        'cwThemeTransition cannot be called from inside a theme change; apply the new theme in the same change',
      ),
    );
  }

  const animated: boolean =
    typeof document.startViewTransition === 'function' &&
    options.reducedMotion !== true &&
    !ɵprefersReducedMotion(document);
  let resolveDone: () => void = (): void => undefined;
  let rejectDone: (error: Error) => void = (): void => undefined;
  let markApplied: () => void = (): void => undefined;
  const done: Promise<void> = new Promise<void>((resolve, reject) => {
    resolveDone = resolve;
    rejectDone = reject;
  });
  const applied: Promise<void> = new Promise<void>((resolve) => {
    markApplied = resolve;
  });
  const entry: ThemeChangeEntry = {
    change,
    held: animated,
    settle: (error?: Error): void => {
      if (error) rejectDone(error);
      else resolveDone();
      markApplied();
    },
    applied,
  };

  for (const queued of state.queue) queued.held = false;
  state.queue.push(entry);
  const previous: ViewTransition | null = state.transition;
  state.transition = null;
  previous?.skipTransition();

  if (!animated) {
    if (previous) root.removeAttribute(THEME_TRANSITION_ATTRIBUTE);
    drain(state);
    return done;
  }

  // Earlier changes released above run now, before this reveal captures the old view.
  drain(state);
  const position: string = options.origin
    ? `${String(options.origin.x)}px ${String(options.origin.y)}px`
    : THEME_TRANSITION_DEFAULT_ORIGIN;
  root.setAttribute(THEME_TRANSITION_ATTRIBUTE, '');
  const transition: ViewTransition = document.startViewTransition(() => {
    entry.held = false;
    drain(state);
    return entry.applied;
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
  return done;
}
