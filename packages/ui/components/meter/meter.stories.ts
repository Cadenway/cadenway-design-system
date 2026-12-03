import { CwAvatar } from '@cadenway/ui/components/avatar';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwMeter } from './meter.component';
import { CwMeterLeadingDef } from './meter-leading/meter-leading.directive';
import type { CwMeterFormat, CwMeterZone } from './meter.types';

/**
 * Constant meta
 *
 * @description
 * Meter, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet's "Dans Cadenway" section; the password strength from the mockup
 * (`Inscription.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Meter',
  decorators: [moduleMetadata({ imports: [CwMeter, CwMeterLeadingDef, CwAvatar] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for meter examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Selects the light theme copy for interaction checks.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the themed examples.
 *
 * @returns {HTMLElement} Light theme section used for interaction checks.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Function tokenColor
 *
 * @description
 * Resolves a design token to the `rgb()` color it paints inside a scope, so an icon color can be
 * compared with the token it is meant to show.
 *
 * @param {HTMLElement} scope - Themed container the token is resolved in.
 * @param {string} token - Token name without the leading dashes, such as `jade`.
 *
 * @returns {string} Computed `rgb()` value of the token.
 */
function tokenColor(scope: HTMLElement, token: string): string {
  const probe: HTMLSpanElement = document.createElement('span');
  probe.style.color = `var(--${token})`;
  scope.append(probe);
  const color: string = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/**
 * Function colorOf
 *
 * @description
 * Reads the computed `color` of an element the story expects to exist.
 *
 * @param {Element | null} element - Element to read, typically an `ng-icon`.
 *
 * @returns {string} Computed `rgb()` color of the element.
 *
 * @throws {Error} When the element is missing.
 */
function colorOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).color;
} /**
 * Function decimal
 *
 * @description
 * Formats an amount in French with at most one decimal place.
 *
 * @param {number} value - Amount to format.
 * @returns {string} Localized amount.
 */
const decimal: (value: number) => string = (value: number): string =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(value);
/**
 * Function gigabytes
 *
 * @description
 * Formats current and maximum storage in gigabytes.
 *
 * @param {number} value - Current storage amount.
 * @param {number} max - Maximum storage amount.
 * @returns {string} Formatted storage usage.
 */
const gigabytes: CwMeterFormat = (value: number, max: number): string =>
  `${decimal(value)} Go sur ${decimal(max)} Go`;
/**
 * Function seats
 *
 * @description
 * Formats occupied and available seats.
 *
 * @param {number} value - Number of occupied seats.
 * @param {number} max - Number of available seats.
 * @returns {string} Formatted seat usage.
 */
const seats: CwMeterFormat = (value: number, max: number): string =>
  `${String(value)} sur ${String(max)}`;
/**
 * Function points
 *
 * @description
 * Formats a measured point count.
 *
 * @param {number} value - Number of points.
 * @returns {string} Formatted point count.
 */
const points: CwMeterFormat = (value: number): string => `${String(value)} pts`;

/** The three forms: a continuous bar, whole blocks, series in one track with their legend. */
export const Variants: Story = {
  render: () => ({
    props: {
      gigabytes,
      seats,
      amount: (value: number) => `${decimal(value)} Go`,
      series: [
        { label: 'Pièces jointes', value: 4.1 },
        { label: 'Documents', value: 2.3 },
        { label: 'Autres', value: 0.8 },
      ],
    },
    template: `
      <div class="grid w-full max-w-4xl gap-8 lg:grid-cols-3">
        <cw-meter label="Stockage de l'instance" [value]="6.4" [max]="10" [format]="gigabytes" note="Barre — une valeur dans une plage" />
        <cw-meter label="Sièges" variant="segmented" [segments]="10" [value]="7" [max]="10" [format]="seats" />
        <cw-meter label="Stockage par type" variant="stacked" [value]="7.2" [max]="10" [format]="gigabytes" [formatAmount]="amount" [series]="series" />
      </div>`,
  }),
};

/** The four zones: normal, high from 80 %, critical from 95 %, optimum around the optimum. */
export const Zones: Story = {
  render: () => ({
    props: { points: (value: number, max: number) => `${String(value)} / ${String(max)} pts` },
    template: `
      <div class="grid w-full max-w-4xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <cw-meter label="Appels à l'API" [value]="42" note="4 200 sur 10 000 ce mois-ci" />
        <cw-meter label="Stockage" [value]="82" note="Bientôt plein" />
        <cw-meter label="Membres invités" [value]="97" note="Limite presque atteinte" />
        <cw-meter label="Charge du sprint" [value]="40" [max]="45" [low]="30" [high]="45" [optimum]="40" [format]="points" note="Charge idéale" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const zones: (string | null)[] = Array.from(scope.querySelectorAll('cw-meter')).map((meter) =>
      meter.getAttribute('data-zone'),
    );
    await expect(zones).toEqual(['normal', 'high', 'critical', 'optimum']);
    const highIcon: HTMLElement | null = scope.querySelector('cw-meter[data-zone="high"] ng-icon');
    await expect(highIcon).not.toBeNull();
    await expect(colorOf(highIcon)).toBe(tokenColor(scope, 'balise'));
  },
};

/** A capacity below the scale: the mark, the overrun in grenat and « +7 » in the header. */
export const ThresholdAndOverrun: Story = {
  render: () => ({
    props: { points, amount: (value: number) => (value === 60 ? '60 pts' : String(value)) },
    template: `
      <div class="w-full max-w-md">
        <cw-meter label="Charge du sprint 14" [value]="52" [max]="60" [threshold]="45" [format]="points" [formatAmount]="amount" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(light(canvasElement)).getByRole('meter')).toHaveAttribute(
      'aria-valuetext',
      '52 pts, +7',
    );
  },
};

/** Alert marker (`marker`): a mark at 80 % on each quota, its meaning written once next to the
 *  section title (mockup `Organisation.dc.html`, the plan limits). */
export const Marker: Story = {
  render: () => ({
    template: `
      <div class="flex w-full max-w-md flex-col gap-5 rounded-xl border bg-card p-4">
        <p class="flex items-center gap-1.5 text-xs text-muted-foreground"><span class="h-3.5 w-0.5 bg-foreground" aria-hidden="true"></span>seuil d'alerte à 80 %</p>
        <cw-meter label="Membres" [value]="14" [max]="20" [marker]="16" />
        <cw-meter label="Stockage" [value]="9" [max]="10" [marker]="8" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const members: HTMLElement = within(light(canvasElement)).getByRole('meter', {
      name: 'Membres',
    });
    const mark: HTMLElement | null | undefined =
      members.parentElement?.querySelector<HTMLElement>('[data-marker]');
    await expect(mark?.style.left).toBe('80%');
  },
};

/** The three track heights: 4, 6 and 10 px. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-md grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-4 text-xs text-muted-foreground">
        <span>sm · 4 px</span><cw-meter size="sm" ariaLabel="Exemple sm" [value]="58" />
        <span>défaut · 6 px</span><cw-meter ariaLabel="Exemple défaut" [value]="58" />
        <span>lg · 10 px</span><cw-meter size="lg" ariaLabel="Exemple lg" [value]="58" />
      </div>`,
  }),
};

/** In a table cell: `sm`, fixed width, named by `ariaLabel`, the value written next to it. */
export const InTable: Story = {
  render: () => ({
    props: {
      rows: [
        { name: 'Léa Martin', load: 18 },
        { name: 'Karim Benali', load: 24 },
        { name: 'Inès Duval', load: 8 },
        { name: 'Samuel Roux', load: 19 },
      ],
    },
    template: `
      <table class="w-full max-w-sm text-sm">
        <thead>
          <tr class="border-b text-left text-xs text-muted-foreground">
            <th scope="col" class="pb-1.5 font-medium">Membre</th>
            <th scope="col" class="pb-1.5 font-medium">Charge du sprint</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.name) {
            <tr class="border-b last:border-0">
              <td class="py-1.5">{{ row.name }}</td>
              <td class="py-1.5">
                <div class="flex items-center gap-2">
                  <cw-meter class="w-20" size="sm" [value]="row.load" [max]="20" [ariaLabel]="'Charge de ' + row.name" />
                  <span class="w-12 text-right text-xs tabular-nums" [class.text-destructive]="row.load > 20" [class.text-muted-foreground]="row.load <= 20">{{ row.load }}/20</span>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>`,
  }),
};

/**
 * Constant levels
 *
 * @description
 * Password strength labels ordered by the number of matched rules.
 *
 * @type {readonly ['Trop court', 'Faible', 'Moyen', 'Bon', 'Excellent']}
 */
const levels: readonly ['Trop court', 'Faible', 'Moyen', 'Bon', 'Excellent'] = [
  'Trop court',
  'Faible',
  'Moyen',
  'Bon',
  'Excellent',
] as const;

/**
 * Constant strengthZones
 *
 * @description
 * Explicit zones for password strength, where low scores are undesirable.
 *
 * @type {readonly CwMeterZone[]}
 */
const strengthZones: readonly CwMeterZone[] = ['critical', 'critical', 'high', 'normal', 'optimum'];

/**
 * Function score
 *
 * @description
 * Counts the four password strength rules satisfied by a password.
 *
 * @param {string} password - Password to evaluate against the example rules.
 *
 * @returns {number} Number of satisfied strength rules.
 */
function score(password: string): number {
  return [
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

/**
 * Password strength (mockup `Inscription.dc.html`): `segmented` in four notches, the level written
 * above. A typed password shows at least one notch; the level is the `aria-valuetext`.
 */
export const PasswordStrength: Story = {
  render: () => ({
    props: {
      password: '',
      fixed: [1, 2, 3, 4].map((points) => ({
        points,
        zone: strengthZones[points],
        format: () => levels[points],
      })),
      score,
      level: (password: string) => levels[score(password)],
      notches: (password: string) => (password ? Math.max(score(password), 1) : 0),
      zone: (password: string) => strengthZones[score(password)],
      formatFor: (password: string) => () => levels[score(password)],
    },
    template: `
      <div class="grid w-full max-w-sm gap-6">
        <div class="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-3 text-xs">
          @for (row of fixed; track row.points) {
            <span class="text-muted-foreground">{{ row.format() }}</span>
            <cw-meter variant="segmented" size="sm" [segments]="4" [max]="4" [value]="row.points" [zone]="row.zone" [format]="row.format" ariaLabel="Robustesse du mot de passe" />
          }
        </div>
        <label class="grid gap-2">
          <span class="flex h-4 items-center justify-between gap-3">
            <span class="text-sm leading-none font-medium">Mot de passe</span>
            @if (password) {
              <span class="text-xs font-medium" [class.text-destructive]="score(password) <= 1" [class.text-muted-foreground]="score(password) === 2" [class.text-jade-text]="score(password) >= 3">{{ level(password) }}</span>
            }
          </span>
          <input type="password" autocomplete="new-password" placeholder="12 caractères minimum"
                 class="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
                 [value]="password" (input)="password = $any($event.target).value" />
        </label>
        <cw-meter variant="segmented" size="sm" [segments]="4" [max]="4" [value]="notches(password)" [zone]="zone(password)" [format]="formatFor(password)" ariaLabel="Robustesse du mot de passe" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByLabelText(label: string): HTMLElement;
      getAllByRole(role: string, options?: { name?: string }): HTMLElement[];
    } = within(light(canvasElement));
    const field: HTMLElement = scope.getByLabelText('Mot de passe');
    const meters: HTMLElement[] = scope.getAllByRole('meter', {
      name: 'Robustesse du mot de passe',
    });
    const live: HTMLElement | undefined = meters.at(-1);

    await userEvent.type(field, 'cadenway');
    await expect(live).toHaveAttribute('aria-valuetext', 'Trop court');
    await expect(live).toHaveAttribute('aria-valuenow', '1');
    await userEvent.type(field, 'Durable2026!');
    await expect(live).toHaveAttribute('aria-valuetext', 'Excellent');
    await expect(live).toHaveAttribute('aria-valuenow', '4');
  },
};

/** Loading (skeletons, `aria-busy`) and not measured (« — », « Aucune mesure »). */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-full max-w-sm gap-6">
        <cw-meter label="Chargement" [value]="null" loading />
        <cw-meter label="Non mesuré" [value]="null" note="Aucune donnée pour cette période" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    await expect(scope.getByRole('meter', { name: 'Non mesuré' })).toHaveAttribute(
      'aria-valuetext',
      'Aucune mesure',
    );
  },
};

/**
 * The dashboards' workload of the mockup: an avatar before each name (`ng-template[cwMeterLeading]`), the note
 * beside the name (`notePlacement="header"`), and an overloaded person whose `aria-valuenow` stays
 * at the maximum while the value text reads « 7 / 6 ».
 */
export const Workload: Story = {
  render: () => ({
    props: {
      ratio: ((value: number, max: number): string =>
        `${String(value)} / ${String(max)}`) as CwMeterFormat,
    },
    template: `
      <section class="flex w-80 flex-col gap-4">
        <cw-meter label="Camille Martin" [value]="3" [max]="6" [high]="5" [critical]="6.5" [format]="ratio">
          <ng-template cwMeterLeading><cw-avatar size="xs" name="Camille Martin" aria-hidden="true" /></ng-template>
        </cw-meter>
        <cw-meter label="Inès Roux" [value]="5" [max]="6" [high]="5" [critical]="6.5" [format]="ratio" note="Charge élevée" notePlacement="header">
          <ng-template cwMeterLeading><cw-avatar size="xs" name="Inès Roux" aria-hidden="true" /></ng-template>
        </cw-meter>
        <cw-meter label="Hugo Durand" [value]="7" [max]="6" [high]="5" [critical]="6.5" [format]="ratio" note="Surchargé" notePlacement="header">
          <ng-template cwMeterLeading><cw-avatar size="xs" name="Hugo Durand" aria-hidden="true" /></ng-template>
        </cw-meter>
      </section>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const meter: HTMLElement = within(light(canvasElement)).getByRole('meter', {
      name: 'Hugo Durand',
    });
    await expect(meter).toHaveAttribute('aria-valuenow', '6');
    await expect(meter).toHaveAttribute('aria-valuetext', '7 / 6');
  },
};

/**
 * The timesheet breakdown of the mockup: each person's gauge in that person's data color
 * (`tone`), and a stacked gauge whose parts take data colors (`series[].tone`).
 */
export const Tones: Story = {
  render: () => ({
    template: `
      <section class="flex w-80 flex-col gap-4">
        <cw-meter label="Camille Martin" [value]="38" tone="chart-1" />
        <cw-meter label="Inès Roux" [value]="27" tone="chart-2" />
        <cw-meter label="Hugo Durand" [value]="21" tone="chart-3" />
        <cw-meter
          label="Temps par personne"
          variant="stacked"
          [value]="null"
          [max]="40"
          [series]="[
            { label: 'Camille', value: 15, tone: 'chart-1' },
            { label: 'Inès', value: 11, tone: 'chart-2' },
            { label: 'Hugo', value: 8, tone: 'chart-3' },
          ]"
        />
      </section>`,
  }),
};

/** Long notes wrapping onto several lines: the icon stays on the first line, not centred on the block. */
export const WrappingNotes: Story = {
  render: () => ({
    template: `
      <div class="grid w-64 gap-6">
        <cw-meter label="Storage" [value]="82" note="Almost full: free some space or upgrade your plan before new attachments are refused." />
        <cw-meter label="Invited members" [value]="97" note="The organization is close to its plan limit, so new members cannot be invited until a seat is freed." />
        <cw-meter label="Sprint load" [value]="40" [max]="45" [low]="30" [high]="45" [optimum]="40" note="The load is right for the sprint: the team can commit to every planned task." />
      </div>`,
  }),
};
