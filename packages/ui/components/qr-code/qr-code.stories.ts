import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { CwQrCode } from './qr-code.component';

/**
 * Constant meta
 *
 * @description
 * QR code (no sheet in the Design System artifact): the code the two-step verification setup shows
 * in `Compte.dc.html`, in the light and the dark theme. It stays black on white in both.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/QrCode',
  decorators: [moduleMetadata({ imports: [CwQrCode] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for QR code examples and interactions.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Constant OTPAUTH_URI
 *
 * @description
 * Authenticator setup URI built on the mockup's sample key `JBSW Y3DP EHPK 3PXP`.
 *
 * @type {string}
 */
const OTPAUTH_URI: string =
  'otpauth://totp/Cadenway:camille.martin%40atelier-nord.example?secret=JBSWY3DPEHPK3PXP&issuer=Cadenway&algorithm=SHA1&digits=6&period=30';

/**
 * Function theme
 *
 * @description
 * Locates one theme copy rendered by the shared Storybook preview decorator.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme examples.
 * @param {string} name - Accessible name of the theme section (`Thème clair`, `Thème sombre`).
 *
 * @returns {HTMLElement} Element containing that theme's example.
 *
 * @throws {Error} When the theme scope is missing.
 */
function theme(canvasElement: HTMLElement, name: string): HTMLElement {
  const scope: HTMLElement | null = canvasElement.querySelector<HTMLElement>(
    `section[aria-label="${name}"]`,
  );
  if (!scope) throw new Error(`${name} scope missing`);
  return scope;
}

/** Default: a short link at 144 px, the size of the mockup's placeholder, named « Code QR ». */
export const Default: Story = {
  render: () => ({
    template: `<cw-qr-code value="https://cadenway.example" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const code: HTMLElement = within(theme(canvasElement, 'Thème clair')).getByRole('img', {
      name: 'Code QR',
    });
    await expect(code.getAttribute('width')).toBe('144');
  },
};

/** Authenticator setup (`Compte.dc.html`, step 1): the code above the hint and the key to copy. */
export const OtpauthUri: Story = {
  render: () => ({
    props: { uri: OTPAUTH_URI },
    template: `
      <div class="flex w-80 flex-col items-center gap-3">
        <cw-qr-code [value]="uri" ariaLabel="Code QR à scanner avec l’application d’authentification" />
        <p class="text-center text-sm text-muted-foreground">Scannez ce code avec votre application, ou saisissez la clé :</p>
        <div class="flex items-center gap-2 rounded-md bg-muted px-2.5 py-1.5">
          <code class="font-mono text-xs tracking-wider">JBSW Y3DP EHPK 3PXP</code>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const name of ['Thème clair', 'Thème sombre']) {
      await expect(
        within(theme(canvasElement, name)).getByRole('img', {
          name: 'Code QR à scanner avec l’application d’authentification',
        }),
      ).toBeVisible();
    }
  },
};

/** Dark theme: the code paints its own white ground, quiet zone included, and black modules. */
export const OnDarkTheme: Story = {
  render: () => ({
    props: { uri: OTPAUTH_URI },
    template: `<cw-qr-code [value]="uri" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const name of ['Thème sombre', 'Thème clair']) {
      const code: HTMLElement = within(theme(canvasElement, name)).getByRole('img', {
        name: 'Code QR',
      });
      const ground: Element | null = code.querySelector('rect');
      const modules: Element | null = code.querySelector('path');
      await expect(ground && getComputedStyle(ground).fill).toBe('rgb(255, 255, 255)');
      await expect(ground?.getAttribute('width')).toBe(code.getAttribute('viewBox')?.split(' ')[2]);
      await expect(modules && getComputedStyle(modules).fill).toBe('rgb(0, 0, 0)');
    }
  },
};

/** Error correction levels L, M, Q and H for the same URI: a higher level makes a denser code. */
export const ErrorCorrection: Story = {
  render: () => ({
    props: { uri: OTPAUTH_URI },
    template: `
      <div class="flex flex-wrap items-end gap-4">
        <cw-qr-code [value]="uri" errorCorrection="L" [size]="120" ariaLabel="Niveau L" />
        <cw-qr-code [value]="uri" errorCorrection="M" [size]="120" ariaLabel="Niveau M" />
        <cw-qr-code [value]="uri" errorCorrection="Q" [size]="120" ariaLabel="Niveau Q" />
        <cw-qr-code [value]="uri" errorCorrection="H" [size]="120" ariaLabel="Niveau H" />
      </div>`,
  }),
};

/** Sizes and quiet zones: 96, 144 and 200 px with the standard 4-module margin, then 2 modules. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-4">
        <cw-qr-code value="https://cadenway.example" [size]="96" />
        <cw-qr-code value="https://cadenway.example" [size]="144" />
        <cw-qr-code value="https://cadenway.example" [size]="200" />
        <cw-qr-code value="https://cadenway.example" [size]="144" [margin]="2" />
      </div>`,
  }),
};
