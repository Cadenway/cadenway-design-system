import { cwThemeTransition } from './theme-transition';
import type { Mock } from 'vitest';

/**
 * Interface FakeTransition
 *
 * @description
 * View transition double whose `ready` and `finished` promises the test settles by hand.
 */
interface FakeTransition {
  // #region Properties
  /**
   * Property transition
   * @readonly
   *
   * @description
   * Object returned by the mocked `startViewTransition`.
   *
   * @type {ViewTransition}
   */
  readonly transition: ViewTransition;

  /**
   * Property ready
   * @readonly
   *
   * @description
   * Settles `transition.ready`: resolves it, or rejects it with a reason.
   *
   * @type {(reason?: Error) => void}
   */
  readonly ready: (reason?: Error) => void;

  /**
   * Property finish
   * @readonly
   *
   * @description
   * Resolves `transition.finished`.
   *
   * @type {() => void}
   */
  readonly finish: () => void;

  /**
   * Property capture
   * @readonly
   *
   * @description
   * Runs the update callback, as the browser does once it has captured the old view; a second
   * call does nothing.
   *
   * @type {() => void}
   */
  readonly capture: () => void;

  /**
   * Property skipped
   * @readonly
   *
   * @description
   * Spy on `transition.skipTransition`.
   *
   * @type {Mock<() => void>}
   */
  readonly skipped: Mock<() => void>;
  // #endregion
}

/**
 * Constant transitions
 *
 * @description
 * Transitions started by the mocked `startViewTransition`, in order.
 *
 * @type {FakeTransition[]}
 */
const transitions: FakeTransition[] = [];

/**
 * Constant capture
 *
 * @description
 * Whether the mocked browser runs the update callback as soon as a transition starts (`now`) or
 * only when the test calls `capture` (`later`), to keep a transition in flight.
 *
 * @type {{ mode: 'now' | 'later' }}
 */
const capture: { mode: 'now' | 'later' } = { mode: 'now' };

/**
 * Function fakeTransition
 *
 * @description
 * Returns a transition whose update callback, `ready` and `finished` the test drives.
 *
 * @param {() => void} update - Update callback given to `startViewTransition`.
 *
 * @returns {FakeTransition} The transition and the functions that drive it.
 */
function fakeTransition(update: () => void): FakeTransition {
  let settleReady: (reason?: Error) => void = (): void => undefined;
  let finish: () => void = (): void => undefined;
  let updated: (reason?: Error) => void = (): void => undefined;
  let captured: boolean = false;
  const ready: Promise<void> = new Promise<void>((resolve, reject) => {
    settleReady = (reason?: Error): void => {
      if (reason === undefined) resolve();
      else reject(reason);
    };
  });
  const finished: Promise<void> = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const updateCallbackDone: Promise<void> = new Promise<void>((resolve, reject) => {
    updated = (reason?: Error): void => {
      if (reason === undefined) resolve();
      else reject(reason);
    };
  });
  const run: () => void = (): void => {
    if (captured) return;
    captured = true;
    try {
      update();
      updated();
    } catch (error: unknown) {
      updated(error as Error);
    }
  };
  const skipped: Mock<() => void> = vi.fn<() => void>();
  const transition: ViewTransition = {
    ready,
    finished,
    updateCallbackDone,
    types: new Set<string>(),
    skipTransition: skipped,
  };
  if (capture.mode === 'now') run();
  return { transition, ready: settleReady, finish, capture: run, skipped };
}

/**
 * Function theme
 *
 * @description
 * Returns a change that sets the given theme on the root, as a consumer's change does.
 *
 * @param {string} value - Theme written to `data-theme`.
 *
 * @returns {() => void} Change to pass to `cwThemeTransition`.
 */
function theme(value: string): () => void {
  return (): void => {
    document.documentElement.setAttribute('data-theme', value);
  };
}

/**
 * Function flush
 *
 * @description
 * Lets the promise callbacks queued by the helper run.
 *
 * @returns {Promise<void>} Resolves after pending microtasks.
 */
async function flush(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

/**
 * Function stubReducedMotion
 *
 * @description
 * Gives the window a `matchMedia` that reports `prefers-reduced-motion: reduce` as given.
 *
 * @param {boolean} reduce - Whether the system asks for reduced motion.
 */
function stubReducedMotion(reduce: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): MediaQueryList =>
      ({
        matches: reduce && query === '(prefers-reduced-motion: reduce)',
        media: query,
      }) as MediaQueryList,
  });
}

describe('cwThemeTransition', () => {
  let start: Mock<(update: () => void) => ViewTransition>;
  let animate: Mock<
    (keyframes: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => Animation
  >;
  let change: Mock<() => void>;

  beforeEach(() => {
    start = vi.fn((update: () => void): ViewTransition => {
      const fake: FakeTransition = fakeTransition(update);
      transitions.push(fake);
      return fake.transition;
    });
    animate = vi.fn(() => ({}) as Animation);
    change = vi.fn<() => void>();
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
    Object.defineProperty(document.documentElement, 'animate', {
      configurable: true,
      value: animate,
    });
    stubReducedMotion(false);
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(document.documentElement, 'animate');
    Reflect.deleteProperty(window, 'matchMedia');
    document.documentElement.removeAttribute('data-reduced-motion');
    document.documentElement.removeAttribute('data-cw-theme-transition');
    document.documentElement.removeAttribute('data-theme');
    capture.mode = 'now';
    transitions.length = 0;
  });

  it('reveals the new theme with a circle and a blur from the given origin', async () => {
    await cwThemeTransition(document, change, { origin: { x: 120, y: 48 } });
    transitions[0].ready();
    await flush();
    expect(change).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledExactlyOnceWith(
      {
        clipPath: ['circle(0% at 120px 48px)', 'circle(150% at 120px 48px)'],
        filter: ['blur(8px)', 'blur(0px)'],
      },
      {
        duration: 700,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    );
  });

  it('grows from the bottom center of the viewport without an origin', async () => {
    await cwThemeTransition(document, change);
    transitions[0].ready();
    await flush();
    expect(animate).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        clipPath: ['circle(0% at 50% 100%)', 'circle(150% at 50% 100%)'],
      }),
      expect.objectContaining({ pseudoElement: '::view-transition-new(root)' }),
    );
  });

  it('marks the root until the latest transition finishes', async () => {
    const root: HTMLElement = document.documentElement;
    void cwThemeTransition(document, change);
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(true);
    void cwThemeTransition(document, change);
    transitions[0].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(true);
    transitions[1].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('swallows a transition that cannot start', async () => {
    await cwThemeTransition(document, change);
    transitions[0].ready(new DOMException('Skipped', 'AbortError'));
    await flush();
    expect(animate).not.toHaveBeenCalled();
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('runs the change at once without View Transitions', async () => {
    Reflect.deleteProperty(document, 'startViewTransition');
    const done: Promise<void> = cwThemeTransition(document, change, { origin: { x: 1, y: 2 } });
    expect(change).toHaveBeenCalledTimes(1);
    await done;
    expect(animate).not.toHaveBeenCalled();
    expect(document.documentElement.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('runs the change at once when the caller reports reduced motion', async () => {
    await cwThemeTransition(document, change, { reducedMotion: true });
    expect(change).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
  });

  it('runs the change at once when the system or the root asks for reduced motion', async () => {
    stubReducedMotion(true);
    await cwThemeTransition(document, change);
    stubReducedMotion(false);
    document.documentElement.setAttribute('data-reduced-motion', '');
    await cwThemeTransition(document, change);
    expect(change).toHaveBeenCalledTimes(2);
    expect(start).not.toHaveBeenCalled();
  });

  it('rejects with the error of the change, which still runs once', async () => {
    const failing: Mock<() => void> = vi.fn<() => void>(() => {
      throw new Error('theme');
    });
    await expect(cwThemeTransition(document, failing)).rejects.toThrow('theme');
    await expect(cwThemeTransition(document, failing, { reducedMotion: true })).rejects.toThrow(
      'theme',
    );
    expect(failing).toHaveBeenCalledTimes(2);
  });
  it('keeps a reduced-motion change made while a transition is in flight', async () => {
    const root: HTMLElement = document.documentElement;
    capture.mode = 'later';
    const first: Promise<void> = cwThemeTransition(document, theme('dark'));
    await cwThemeTransition(document, theme('light'), { reducedMotion: true });
    expect(transitions[0].skipped).toHaveBeenCalledTimes(1);
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
    transitions[0].capture();
    transitions[0].finish();
    await first;
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('keeps the last of two rapid animated changes, whichever callback runs last', async () => {
    const root: HTMLElement = document.documentElement;
    const second: Mock<() => void> = vi.fn<() => void>(theme('light'));
    capture.mode = 'later';
    void cwThemeTransition(document, theme('dark'));
    void cwThemeTransition(document, second);
    expect(transitions[0].skipped).toHaveBeenCalledTimes(1);
    transitions[1].capture();
    transitions[0].capture();
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(second).toHaveBeenCalledTimes(1);
    transitions[0].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(true);
    transitions[1].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
  });
});
