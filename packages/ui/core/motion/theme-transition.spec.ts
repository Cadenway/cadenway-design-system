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
 * @param {ViewTransitionUpdateCallback} update - Update callback given to `startViewTransition`.
 *
 * @returns {FakeTransition} The transition and the functions that drive it.
 */
function fakeTransition(update: ViewTransitionUpdateCallback): FakeTransition {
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
      void Promise.resolve(update()).then(
        () => {
          updated();
        },
        (error: unknown) => {
          updated(error as Error);
        },
      );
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
 * Function toggle
 *
 * @description
 * Returns a relative change, as `theme.update((dark) => !dark)` is: it flips `data-theme` from
 * its current value (light without the attribute) and records its name when it runs.
 *
 * @param {string[]} calls - Names of the changes in the order they ran.
 * @param {string} name - Name recorded for this change.
 *
 * @returns {() => void} Change to pass to `cwThemeTransition`.
 */
function toggle(calls: string[], name: string): () => void {
  return (): void => {
    const root: HTMLElement = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    calls.push(name);
  };
}

/**
 * Function named
 *
 * @description
 * Returns an absolute change that sets `data-theme` to its name and records that name.
 *
 * @param {string[]} calls - Names of the changes in the order they ran.
 * @param {string} name - Theme set and name recorded.
 * @param {() => void} then - Runs after the change, to request another theme from inside it.
 *
 * @returns {() => void} Change to pass to `cwThemeTransition`.
 */
function named(
  calls: string[],
  name: string,
  then: () => void = (): void => undefined,
): () => void {
  return (): void => {
    document.documentElement.setAttribute('data-theme', name);
    calls.push(name);
    then();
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
  let start: Mock<(update: ViewTransitionUpdateCallback) => ViewTransition>;
  let animate: Mock<
    (keyframes: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => Animation
  >;
  let change: Mock<() => void>;

  beforeEach(() => {
    start = vi.fn((update: ViewTransitionUpdateCallback): ViewTransition => {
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
  it('applies a reduced-motion toggle made while a transition is in flight after it', async () => {
    const root: HTMLElement = document.documentElement;
    const calls: string[] = [];
    capture.mode = 'later';
    const first: Promise<void> = cwThemeTransition(document, toggle(calls, 'first'));
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(true);
    await cwThemeTransition(document, toggle(calls, 'second'), { reducedMotion: true });
    await first;
    expect(calls).toEqual(['first', 'second']);
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(transitions[0].skipped).toHaveBeenCalledTimes(1);
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
    transitions[0].capture();
    transitions[0].finish();
    await flush();
    expect(calls).toEqual(['first', 'second']);
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('applies two rapid animated toggles in call order, once each', async () => {
    const root: HTMLElement = document.documentElement;
    const calls: string[] = [];
    capture.mode = 'later';
    const first: Promise<void> = cwThemeTransition(document, toggle(calls, 'first'));
    const second: Promise<void> = cwThemeTransition(document, toggle(calls, 'second'));
    await first;
    expect(calls).toEqual(['first']);
    expect(transitions[0].skipped).toHaveBeenCalledTimes(1);
    transitions[1].capture();
    transitions[0].capture();
    await second;
    expect(calls).toEqual(['first', 'second']);
    expect(root.getAttribute('data-theme')).toBe('light');
    transitions[0].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(true);
    transitions[1].finish();
    await flush();
    expect(root.hasAttribute('data-cw-theme-transition')).toBe(false);
  });

  it('settles the promise of a flushed change with its own error', async () => {
    capture.mode = 'later';
    const failing: Promise<void> = cwThemeTransition(document, () => {
      throw new Error('first');
    });
    await expect(cwThemeTransition(document, change, { reducedMotion: true })).resolves.toBe(
      undefined,
    );
    await expect(failing).rejects.toThrow('first');
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('rejects a call made from inside a change, which still completes', async () => {
    const calls: string[] = [];
    let nested: Promise<void> = Promise.resolve();
    await cwThemeTransition(
      document,
      named(calls, 'a', () => {
        nested = cwThemeTransition(document, named(calls, 'b'), { reducedMotion: true });
      }),
      { reducedMotion: true },
    );
    await expect(nested).rejects.toThrow('cannot be called from inside a theme change');
    expect(calls).toEqual(['a']);
    expect(document.documentElement.getAttribute('data-theme')).toBe('a');
  });

  it('queues a call awaited from the asynchronous part of a change, without deadlock', async () => {
    const calls: string[] = [];
    await cwThemeTransition(
      document,
      async (): Promise<void> => {
        named(calls, 'a')();
        await Promise.resolve();
        await cwThemeTransition(document, named(calls, 'b'), { reducedMotion: true });
        calls.push('after b');
      },
      { reducedMotion: true },
    );
    expect(calls).toEqual(['a', 'b', 'after b']);
    await cwThemeTransition(document, named(calls, 'c'), { reducedMotion: true });
    expect(document.documentElement.getAttribute('data-theme')).toBe('c');
  });

  it('rejects a call made from inside an update callback without starting a reveal', async () => {
    const calls: string[] = [];
    let nested: Promise<void> = Promise.resolve();
    capture.mode = 'later';
    const outer: Promise<void> = cwThemeTransition(
      document,
      named(calls, 'a', () => {
        nested = cwThemeTransition(document, named(calls, 'b'));
      }),
    );
    transitions[0].capture();
    await outer;
    await expect(nested).rejects.toThrow('cannot be called from inside a theme change');
    expect(transitions).toHaveLength(1);
    expect(calls).toEqual(['a']);
  });

  it('captures the new view only once an asynchronous change resolves', async () => {
    let rendered: () => void = (): void => undefined;
    const updated: Mock<() => void> = vi.fn<() => void>();
    const settled: Mock<() => void> = vi.fn<() => void>();
    capture.mode = 'later';
    const done: Promise<void> = cwThemeTransition(
      document,
      () =>
        new Promise<void>((resolve) => {
          rendered = resolve;
        }),
    );
    void done.then(settled);
    transitions[0].capture();
    void transitions[0].transition.updateCallbackDone.then(updated);
    await flush();
    expect(updated).not.toHaveBeenCalled();
    expect(settled).not.toHaveBeenCalled();
    rendered();
    await done;
    await flush();
    expect(updated).toHaveBeenCalledTimes(1);
    expect(settled).toHaveBeenCalledTimes(1);
  });

  it('starts a call made while an asynchronous change is pending, in call order', async () => {
    const calls: string[] = [];
    let rendered: () => void = (): void => undefined;
    const settled: Mock<() => void> = vi.fn<() => void>();
    const first: Promise<void> = cwThemeTransition(
      document,
      () =>
        new Promise<void>((resolve) => {
          named(calls, 'a')();
          rendered = resolve;
        }),
      { reducedMotion: true },
    );
    void first.then(settled);
    await flush();
    await cwThemeTransition(document, named(calls, 'b'), { reducedMotion: true });
    expect(calls).toEqual(['a', 'b']);
    expect(document.documentElement.getAttribute('data-theme')).toBe('b');
    expect(settled).not.toHaveBeenCalled();
    rendered();
    await first;
    expect(settled).toHaveBeenCalledTimes(1);
  });

  it('starts the next change once an animated asynchronous change has applied its effect', async () => {
    const calls: string[] = [];
    let rendered: () => void = (): void => undefined;
    capture.mode = 'later';
    const first: Promise<void> = cwThemeTransition(
      document,
      () =>
        new Promise<void>((resolve) => {
          named(calls, 'a')();
          rendered = resolve;
        }),
    );
    const second: Promise<void> = cwThemeTransition(document, named(calls, 'b'));
    expect(calls).toEqual(['a']);
    transitions[1].capture();
    await second;
    expect(calls).toEqual(['a', 'b']);
    rendered();
    await first;
    expect(document.documentElement.getAttribute('data-theme')).toBe('b');
  });

  it('waits for an asynchronous change without View Transitions and rejects with its error', async () => {
    Reflect.deleteProperty(document, 'startViewTransition');
    let rendered: () => void = (): void => undefined;
    const settled: Mock<() => void> = vi.fn<() => void>();
    const done: Promise<void> = cwThemeTransition(
      document,
      () =>
        new Promise<void>((resolve) => {
          rendered = resolve;
        }),
    );
    void done.then(settled);
    await flush();
    expect(settled).not.toHaveBeenCalled();
    rendered();
    await done;
    expect(settled).toHaveBeenCalledTimes(1);
    await expect(
      cwThemeTransition(document, () => Promise.reject(new Error('async'))),
    ).rejects.toThrow('async');
  });
});
