import {
  CwField,
  CwFieldContent,
  CwFieldDescription,
  CwFieldError,
  CwFieldLabel,
} from '@cadenway/ui/components/field';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwSwitch } from './switch.component';

/**
 * Constant meta
 *
 * @description
 * Switch, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet and the mockup (space notification settings in `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Switch',
  decorators: [
    moduleMetadata({
      imports: [CwSwitch, CwField, CwFieldContent, CwFieldDescription, CwFieldError, CwFieldLabel],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for switch examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Locates the light-theme copy rendered by the shared Storybook preview decorator.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme examples.
 *
 * @returns {HTMLElement} Element containing the light-theme example.
 *
 * @throws {Error} When the expected light-theme scope is missing.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Function paint
 *
 * @description
 * Paints CSS colours on top of each other in a one-pixel canvas and reads the result, so that
 * any computed colour syntax (`rgb`, `oklab`, `color-mix`) and its alpha are resolved.
 *
 * @param {string[]} layers - Computed colours, bottom first.
 * @returns {number[]} Red, green and blue channels, 0 to 255.
 */
function paint(layers: string[]): number[] {
  const canvas: HTMLCanvasElement = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context: CanvasRenderingContext2D | null = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context missing');
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
}

/**
 * Function luminance
 *
 * @description
 * Relative luminance of an sRGB colour (WCAG 2.2).
 *
 * @param {number[]} rgb - Red, green and blue channels, 0 to 255.
 * @returns {number} Relative luminance, 0 to 1.
 */
function luminance(rgb: number[]): number {
  const linear: number[] = rgb.map((channel: number): number => {
    const value: number = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
}

/**
 * Function contrast
 *
 * @description
 * Contrast ratio of two sRGB colours (WCAG 2.2).
 *
 * @param {number[]} a - First colour.
 * @param {number[]} b - Second colour.
 * @returns {number} Contrast ratio, 1 to 21.
 */
function contrast(a: number[], b: number[]): number {
  const high: number = Math.max(luminance(a), luminance(b));
  const low: number = Math.min(luminance(a), luminance(b));
  return (high + 0.05) / (low + 0.05);
}

/**
 * Function backgroundOf
 *
 * @description
 * Reads the computed background colour of an element the story expects to exist.
 *
 * @param {Element | null} element - Surface, track or thumb.
 * @returns {string} Computed `background-color`.
 *
 * @throws {Error} When the element is missing.
 */
function backgroundOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).backgroundColor;
}

/** Off, on, disabled off and on, in error. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <cw-switch ariaLabel="Daily digest" />
        <cw-switch ariaLabel="Email notifications" [checked]="true" />
        <cw-switch ariaLabel="Notifications Slack" disabled />
        <cw-switch ariaLabel="Automation on" [checked]="true" disabled />
        <cw-switch ariaLabel="Sync the calendar" [checked]="true" invalid touched />
      </div>`,
  }),
};

/** `default` 36 × 20 px and `sm` 28 × 16 px, off and on. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-8">
        <div class="flex items-center gap-3">
          <cw-switch ariaLabel="Daily digest (default)" />
          <cw-switch ariaLabel="Email notifications (default)" [checked]="true" />
        </div>
        <div class="flex items-center gap-3">
          <cw-switch size="sm" ariaLabel="Daily digest (small)" />
          <cw-switch size="sm" ariaLabel="Email notifications (small)" [checked]="true" />
        </div>
      </div>`,
  }),
};

/** Settings of a space: label and description on the left, the switch on the right. */
export const Settings: Story = {
  render: () => ({
    template: `
      <div class="w-[28rem] divide-y rounded-lg border px-4">
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Email notifications</label>
            <cw-field-description>Assignments, mentions and due dates.</cw-field-description>
          </cw-field-content>
          <cw-switch [checked]="true" />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Daily digest</label>
          </cw-field-content>
          <cw-switch />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3" invalid>
          <cw-field-content>
            <label cwFieldLabel>Sync the calendar</label>
            <cw-field-error>Connection expired: reconnect your account.</cw-field-error>
          </cw-field-content>
          <cw-switch [checked]="true" />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3" disabled>
          <cw-field-content>
            <label cwFieldLabel>Notifications Slack</label>
            <cw-field-description>Set up a webhook in Integrations first.</cw-field-description>
          </cw-field-content>
          <cw-switch disabled />
        </cw-field>
        <cw-field orientation="horizontal" class="py-3">
          <cw-field-content>
            <label cwFieldLabel>Pause automations</label>
            <cw-field-description>Size sm, in a dense row.</cw-field-description>
          </cw-field-content>
          <cw-switch size="sm" />
        </cw-field>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const sync: HTMLElement = within(light(canvasElement)).getByRole('switch', {
      name: 'Sync the calendar',
    });

    await expect(sync).toHaveAttribute('aria-invalid', 'true');
    await expect(sync).toHaveAccessibleDescription('Connection expired: reconnect your account.');
  },
};

/**
 * Off and on, on every surface a switch sits on, in both themes: the track keeps 3:1 against the
 * surface and the thumb 3:1 against the track (WCAG 1.4.11 non-text contrast).
 */
export const Contrast: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-2">
        @for (surface of ['bg-background', 'bg-card', 'bg-popover', 'bg-canvas', 'bg-muted']; track surface) {
          <div [class]="surface + ' flex items-center gap-3 rounded-lg border p-3'" data-surface>
            <cw-switch ariaLabel="Off" />
            <cw-switch ariaLabel="On" [checked]="true" />
          </div>
        }
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const theme of ['light', 'dark']) {
      const scope: HTMLElement | null = canvasElement.querySelector<HTMLElement>(
        `[data-theme="${theme}"]`,
      );
      if (!scope) throw new Error(`${theme} theme scope missing`);
      for (const surface of Array.from(scope.querySelectorAll<HTMLElement>('[data-surface]'))) {
        const ground: string = backgroundOf(surface);
        for (const track of Array.from(surface.querySelectorAll<HTMLElement>('[role="switch"]'))) {
          const trackColor: number[] = paint([ground, backgroundOf(track)]);
          const thumbColor: number[] = paint([
            ground,
            backgroundOf(track),
            backgroundOf(track.querySelector('span')),
          ]);
          const name: string = `${theme} ${surface.className.split(' ')[0] ?? ''} ${track.getAttribute('aria-label') ?? ''}`;
          const boundary: number = contrast(trackColor, paint([ground]));
          const thumb: number = contrast(thumbColor, trackColor);
          await expect({ name, boundary: boundary >= 3, thumb: thumb >= 3 }).toEqual({
            name,
            boundary: true,
            thumb: true,
          });
        }
      }
    }
  },
};

/** Tab reaches the switch; Space and Enter toggle it. */
export const Keyboard: Story = {
  render: () => ({
    template: `<cw-switch ariaLabel="Email notifications" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const mail: HTMLElement = within(light(canvasElement)).getByRole('switch', {
      name: 'Email notifications',
    });

    await userEvent.tab();
    await expect(mail).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(mail).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(mail).toHaveAttribute('aria-checked', 'false');
  },
};
