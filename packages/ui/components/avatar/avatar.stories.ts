import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwAvatarAdd } from './avatar-add/avatar-add.component';
import { CwAvatarGroup } from './avatar-group/avatar-group.component';
import { CwAvatar } from './avatar.component';

/**
 * Constant meta
 *
 * @description
 * Avatar, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Names and copy from the sheet's preview (comment author, Assignés field).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Avatar',
  decorators: [moduleMetadata({ imports: [CwAvatar, CwAvatarGroup, CwAvatarAdd] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for avatar examples.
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
 * Constant PHOTO
 *
 * @description
 * Neutral portrait used as an example profile photo.
 *
 * @type {string}
 */
const PHOTO: string = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>" +
    "<rect width='64' height='64' fill='hsl(0 0% 70%)'/>" +
    "<path d='M9 64c1.6-12.5 10.5-19.5 23-19.5S53.4 51.5 55 64z' fill='hsl(0 0% 25%)'/>" +
    "<ellipse cx='32' cy='27' rx='10.5' ry='12.2' fill='hsl(0 0% 91%)'/>" +
    '</svg>',
)}`;

/** The four sizes, 20 to 40 px. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-5">
        <cw-avatar name="Léa Martin" size="xs" />
        <cw-avatar name="Léa Martin" size="sm" />
        <cw-avatar name="Léa Martin" />
        <cw-avatar name="Léa Martin" size="lg" />
      </div>`,
  }),
};

/** Photo, initials, fallback icon and the « Non assigné » button. */
export const Content: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `
      <div class="flex items-end gap-5">
        <cw-avatar name="Inès Duval" [src]="photo" />
        <cw-avatar name="Karim Benali" />
        <cw-avatar />
        <button cwAvatarAdd></button>
      </div>`,
  }),
};

/** A photo that fails: back to the initials. */
export const ImageError: Story = {
  render: () => ({
    template: `<cw-avatar name="Karim Benali" src="data:image/png;base64,AAAA" />`,
  }),
};

/** Presence: online, away, offline; always in the hidden text and the title. */
export const Presence: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-5">
        <cw-avatar name="Samuel Roux" presence="online" />
        <cw-avatar name="Léa Martin" presence="away" />
        <cw-avatar name="Karim Benali" />
      </div>`,
  }),
};

/** A deactivated account. */
export const Disabled: Story = {
  render: () => ({
    template: `<cw-avatar name="Samuel Roux" disabled />`,
  }),
  parameters: {
    // The Avatar sheet dims a deactivated account to 50 %. The initials are decorative
    // (aria-hidden): the name and « (désactivé) » reach assistive technologies through the hidden
    // text, so the dimmed initials are exempt from the text contrast rule.
    a11y: {
      config: {
        rules: [{ id: 'color-contrast', selector: '[aria-hidden="true"]', enabled: false }],
      },
    },
  },
};

/** Stacks of every size: three at most, then « +N » naming the hidden people. */
export const Group: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-5">
        <cw-avatar-group size="xs">
          <cw-avatar name="Inès Duval" /><cw-avatar name="Léa Martin" /><cw-avatar name="Karim Benali" /><cw-avatar name="Samuel Roux" />
        </cw-avatar-group>
        <cw-avatar-group>
          <cw-avatar name="Inès Duval" /><cw-avatar name="Léa Martin" /><cw-avatar name="Karim Benali" /><cw-avatar name="Samuel Roux" />
        </cw-avatar-group>
        <cw-avatar-group size="default" [max]="2">
          <cw-avatar name="Inès Duval" /><cw-avatar name="Léa Martin" /><cw-avatar name="Karim Benali" /><cw-avatar name="Samuel Roux" />
        </cw-avatar-group>
        <cw-avatar-group size="lg" [max]="2">
          <cw-avatar name="Inès Duval" /><cw-avatar name="Léa Martin" /><cw-avatar name="Karim Benali" /><cw-avatar name="Samuel Roux" />
        </cw-avatar-group>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const stacks: HTMLElement[] = within(light(canvasElement)).getAllByRole('group', {
      name: 'Assignés',
    });

    await expect(stacks[0]).toHaveTextContent('et Samuel Roux');
    await expect(stacks[2]).toHaveTextContent('et Karim Benali, Samuel Roux');
  },
};

/** The Assignés field: a stack, or « Non assigné » when nobody is assigned. */
export const AssigneesField: Story = {
  render: () => ({
    template: `
      <div class="grid gap-3">
        <div class="flex items-center gap-3">
          <span class="w-20 text-sm text-muted-foreground">Assignés</span>
          <cw-avatar-group>
            <cw-avatar name="Léa Martin" /><cw-avatar name="Karim Benali" />
          </cw-avatar-group>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-20 text-sm text-muted-foreground">Assignés</span>
          <cw-avatar-group><button cwAvatarAdd></button></cw-avatar-group>
        </div>
      </div>`,
  }),
};

/** A comment author: `default` size next to the name and time. */
export const CommentAuthor: Story = {
  render: () => ({
    template: `
      <div class="flex items-start gap-2.5">
        <cw-avatar name="Inès Duval" />
        <div class="grid min-w-0 gap-0.5">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">Inès Duval</span>
            <span class="text-xs text-muted-foreground">il y a 5 min</span>
          </div>
          <p class="text-sm">L'export est relu : il manque la colonne Échéance.</p>
        </div>
      </div>`,
  }),
};

/** Keyboard: Tab reaches « Non assigné », Enter activates it; a plain avatar is not focusable. */
export const Keyboard: Story = {
  render: () => ({
    props: { picks: 0 },
    template: `
      <div class="flex items-center gap-3">
        <cw-avatar name="Inès Duval" />
        <button cwAvatarAdd (click)="picks = picks + 1"></button>
        <span class="text-sm text-muted-foreground" role="status">{{ picks }} ouverture(s)</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );

    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Assigner' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(scope.getByRole('status')).toHaveTextContent('1 ouverture(s)');
  },
};

/**
 * Constant PRESENCE_FILLS
 *
 * @description
 * Dot fill of each presence, as the mockup's user statuses (`App.dc.html`, `USER_STATUSES`), keyed
 * by the accessible text of the avatar that shows it in `PresenceStates`.
 *
 * @type {readonly (readonly [string, string])[]}
 */
const PRESENCE_FILLS: readonly (readonly [string, string])[] = [
  ['Camille Martin (en ligne)', 'bg-jade'],
  ['Hugo Dubois (absent)', 'bg-balise'],
  ['Léa Petit (ne pas déranger)', 'bg-grenat'],
  ['Inès Roux (invisible)', 'bg-ink-muted/50'],
];

/**
 * The four presences of the user menu (mockup `App.dc.html`, « Statut »), side by side: online in
 * jade, away in balise, do not disturb in grenat with its bar, invisible in the dimmed offline
 * gray; at every size, always read in the hidden text.
 */
export const PresenceStates: Story = {
  render: () => ({
    template: `
      <div class="grid gap-3">
        @for (size of ['xs', 'sm', 'default', 'lg']; track size) {
          <div class="flex items-end gap-5">
            <cw-avatar name="Camille Martin" presence="online" [size]="size" />
            <cw-avatar name="Hugo Dubois" presence="away" [size]="size" />
            <cw-avatar name="Léa Petit" presence="dnd" [size]="size" />
            <cw-avatar name="Inès Roux" presence="invisible" [size]="size" />
          </div>
        }
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scopes: NodeListOf<HTMLElement> =
      canvasElement.querySelectorAll<HTMLElement>('section[data-theme]');
    await expect(scopes).toHaveLength(2);
    for (const scope of scopes) {
      for (const [text, fill] of PRESENCE_FILLS) {
        const labels: HTMLElement[] = within(scope).getAllByText(text);
        await expect(labels).toHaveLength(4);
        for (const label of labels) {
          const dot: HTMLElement | null = label.nextElementSibling as HTMLElement | null;
          if (!dot) throw new Error('Presence dot missing');
          await expect(dot).toHaveClass(fill);
          await expect(dot).not.toHaveClass('bg-transparent');
          await expect(getComputedStyle(dot).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
        }
      }
      for (const label of within(scope).getAllByText('Léa Petit (ne pas déranger)')) {
        const dot: HTMLElement | null = label.nextElementSibling as HTMLElement | null;
        const bar: HTMLElement | null = dot?.firstElementChild as HTMLElement | null;
        if (!dot || !bar) throw new Error('Presence bar missing');
        await expect(bar.getBoundingClientRect().width).toBeGreaterThanOrEqual(
          dot.getBoundingClientRect().width / 2,
        );
      }
    }
  },
};

/**
 * The presence dot ringed with the surface the avatar sits on (`ring`): the shell's canvas in the
 * app rail and the popover in the user menu (mockup `App.dc.html`), so it reads as cut out.
 */
export const PresenceRing: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-4">
        <div class="rounded-lg bg-canvas p-3"><cw-avatar name="Camille Martin" presence="online" ring="canvas" /></div>
        <div class="rounded-lg border bg-popover p-3"><cw-avatar name="Camille Martin" presence="dnd" ring="popover" /></div>
        <div class="rounded-lg border bg-card p-3"><cw-avatar name="Camille Martin" presence="away" ring="card" /></div>
      </div>`,
  }),
};
