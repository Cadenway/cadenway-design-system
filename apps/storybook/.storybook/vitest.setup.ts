import { cdp } from 'vitest/browser';

/**
 * Setup of the Storybook test run only (`setupFiles` of `vitest.config.ts`); the Storybook UI
 * never loads it. Gives play functions a way to emulate a touch screen in the headless browser,
 * so `(pointer: coarse)` styles are tested without a device: a story calls
 * `globalThis.cwEmulateTouch?.(true)` and turns it off in a `finally`.
 */
declare global {
  /** Turns Chromium's touch emulation on or off; defined in the Storybook test run only. */
  var cwEmulateTouch: ((enabled: boolean) => Promise<void>) | undefined;
}

globalThis.cwEmulateTouch = async (enabled: boolean): Promise<void> => {
  await cdp().send(
    'Emulation.setTouchEmulationEnabled',
    enabled ? { enabled, maxTouchPoints: 5 } : { enabled },
  );
};
