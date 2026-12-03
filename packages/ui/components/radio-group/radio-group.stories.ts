import { CwField, CwFieldError, CwFieldLabel } from '@cadenway/ui/components/field';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorClockCounterClockwiseBold,
  phosphorCopyBold,
  phosphorDotsThreeBold,
  phosphorGlobeBold,
  phosphorLockBold,
  phosphorProhibitBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwRadioGroupItem } from './radio-group-item/radio-group-item.component';
import { CwRadioGroup } from './radio-group.component';

/**
 * Constant meta
 *
 * @description
 * Radio Group, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Labels point at the generated id of each option (`#option` then `option.id()`), so the two
 * themes never share an id. Copy from the sheet and the mockup (space creation, list settings,
 * profile in `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/RadioGroup',
  decorators: [
    moduleMetadata({
      imports: [CwRadioGroup, CwRadioGroupItem, CwField, CwFieldError, CwFieldLabel, NgIcon],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorClockCounterClockwiseBold,
          phosphorCopyBold,
          phosphorDotsThreeBold,
          phosphorGlobeBold,
          phosphorLockBold,
          phosphorProhibitBold,
        }),
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for radio group examples.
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
 * Function cornerGap
 *
 * @description
 * Measures how far a card's radio is from a top corner of the card's content box (inside its
 * border and padding), so a play function can pin where the indicator sits.
 *
 * @param {HTMLElement} control - Radio of the card.
 * @param {'left' | 'right'} side - Corner the radio should touch.
 *
 * @returns {{ top: number; side: number }} Distances in pixels from the corner's top and side edges.
 */
function cornerGap(control: HTMLElement, side: 'left' | 'right'): { top: number; side: number } {
  const card: HTMLLabelElement | null = control.closest('label');
  if (!card) throw new Error('Radio outside a card');
  const box: DOMRect = card.getBoundingClientRect();
  const style: CSSStyleDeclaration = getComputedStyle(card);
  const inset: (property: string) => number = (property: string): number =>
    parseFloat(style.getPropertyValue(property));
  const radio: DOMRect = control.getBoundingClientRect();
  const top: number = box.top + inset('border-top-width') + inset('padding-top');
  const edge: number =
    side === 'right'
      ? box.right - inset('border-right-width') - inset('padding-right')
      : box.left + inset('border-left-width') + inset('padding-left');
  return {
    top: Math.abs(radio.top - top),
    side: Math.abs((side === 'right' ? radio.right : radio.left) - edge),
  };
}

/** Vertical with descriptions; the third option disabled. */
export const Vertical: Story = {
  render: () => ({
    template: `
      <fieldset class="w-80">
        <legend class="mb-3 text-sm font-medium">Fréquence des notifications</legend>
        <cw-radio-group value="daily">
          <div class="flex items-start gap-2">
            <cw-radio-group-item #now value="now" class="mt-0.5" />
            <div class="grid gap-0.5">
              <label class="text-sm leading-5 font-medium" [for]="now.id()">Immédiatement</label>
              <p class="text-xs text-muted-foreground">Un e-mail par événement.</p>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <cw-radio-group-item #daily value="daily" class="mt-0.5" />
            <div class="grid gap-0.5">
              <label class="text-sm leading-5 font-medium" [for]="daily.id()">Résumé quotidien</label>
              <p class="text-xs text-muted-foreground">À 8 h, les jours ouvrés.</p>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <cw-radio-group-item #weekly value="weekly" class="mt-0.5" disabled />
            <div class="grid gap-0.5">
              <label class="text-sm leading-5 font-medium opacity-50" [for]="weekly.id()">Résumé hebdomadaire</label>
              <p class="text-xs text-muted-foreground">Réservé aux administrateurs.</p>
            </div>
          </div>
        </cw-radio-group>
      </fieldset>`,
  }),
};

/** Horizontal: two or three short options in a row. */
export const Horizontal: Story = {
  render: () => ({
    template: `
      <fieldset>
        <legend class="mb-3 text-sm font-medium">Vue par défaut</legend>
        <cw-radio-group orientation="horizontal" value="list">
          <div class="flex items-center gap-2">
            <cw-radio-group-item #list value="list" />
            <label class="text-sm leading-none font-medium select-none" [for]="list.id()">Liste</label>
          </div>
          <div class="flex items-center gap-2">
            <cw-radio-group-item #board value="board" />
            <label class="text-sm leading-none font-medium select-none" [for]="board.id()">Tableau</label>
          </div>
          <div class="flex items-center gap-2">
            <cw-radio-group-item #calendar value="calendar" />
            <label class="text-sm leading-none font-medium select-none" [for]="calendar.id()">Calendrier</label>
          </div>
        </cw-radio-group>
      </fieldset>`,
  }),
};

/** Invalid: a required group left without a value; `cw-field` names it and links the message. */
export const Invalid: Story = {
  render: () => ({
    template: `
      <cw-field invalid class="w-80">
        <label cwFieldLabel>Visibilité</label>
        <cw-radio-group orientation="horizontal" required invalid touched>
          <div class="flex items-center gap-2">
            <cw-radio-group-item #everyone value="public" />
            <label class="text-sm leading-none font-medium select-none" [for]="everyone.id()">Public</label>
          </div>
          <div class="flex items-center gap-2">
            <cw-radio-group-item #members value="private" />
            <label class="text-sm leading-none font-medium select-none" [for]="members.id()">Privé</label>
          </div>
        </cw-radio-group>
        <cw-field-error>Choisissez une visibilité.</cw-field-error>
      </cw-field>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const group: HTMLElement = within(light(canvasElement)).getByRole('radiogroup', {
      name: 'Visibilité',
    });

    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group).toHaveAccessibleDescription('Choisissez une visibilité.');
  },
};

/** Choice cards: the whole card names its radio; selected, it turns violet (`bg-primary/5`,
 *  `border-primary/50`). */
export const ChoiceCards: Story = {
  render: () => ({
    template: `
      <cw-radio-group ariaLabel="Visibilité de l'espace" value="private" class="w-96">
        <cw-radio-group-item variant="card" value="public">
          <span class="flex items-center gap-1.5 text-sm leading-5 font-medium">
            <ng-icon name="phosphorGlobeBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />Public
          </span>
          <span class="text-xs text-muted-foreground">Tous les membres de l'instance.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="private">
          <span class="flex items-center gap-1.5 text-sm leading-5 font-medium">
            <ng-icon name="phosphorLockBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />Privé
          </span>
          <span class="text-xs text-muted-foreground">Membres invités uniquement.</span>
        </cw-radio-group-item>
      </cw-radio-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
      getByText(text: string): HTMLElement;
    } = within(light(canvasElement));
    const publicSpace: HTMLElement = scope.getByRole('radio', { name: /Public/ });

    // The default position is unchanged: the radio opens the card, on its start edge.
    await expect(cornerGap(publicSpace, 'left').side).toBeLessThanOrEqual(1);
    await userEvent.click(scope.getByText("Tous les membres de l'instance."));
    await expect(publicSpace).toHaveAttribute('aria-checked', 'true');
  },
};

/**
 * Choice cards with the radio in their top end corner (`indicatorPosition="end"` on the group): the
 * content takes the full width, an icon row stays top left, in line with the radio. With and
 * without icons, and right to left, where the radio moves to the top left corner. English source
 * copy, as the webapp writes it.
 */
export const CardIndicatorEnd: Story = {
  render: () => ({
    template: `
      <cw-radio-group ariaLabel="Cancel reason" indicatorPosition="end" value="duplicate" class="grid w-96 gap-2">
        <cw-radio-group-item variant="card" value="duplicate">
          <ng-icon name="phosphorCopyBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
          <span class="text-sm font-medium">Duplicate</span>
          <span class="text-xs text-muted-foreground">Another task already covers it.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="wont-do">
          <ng-icon name="phosphorProhibitBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
          <span class="text-sm font-medium">Won't do</span>
          <span class="text-xs text-muted-foreground">The team decided not to do it.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="obsolete">
          <ng-icon name="phosphorClockCounterClockwiseBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
          <span class="text-sm font-medium">Obsolete</span>
          <span class="text-xs text-muted-foreground">No longer relevant.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="other" disabled>
          <ng-icon name="phosphorDotsThreeBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
          <span class="text-sm font-medium">Other</span>
          <span class="text-xs text-muted-foreground">Unavailable here.</span>
        </cw-radio-group-item>
      </cw-radio-group>
      <cw-radio-group ariaLabel="Team size" indicatorPosition="end" value="small" class="grid w-96 gap-2">
        <cw-radio-group-item variant="card" value="solo">
          <span class="text-sm leading-5 font-medium">Just me</span>
          <span class="text-xs text-muted-foreground">A personal workspace.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="small">
          <span class="text-sm leading-5 font-medium">2 to 10</span>
          <span class="text-xs text-muted-foreground">A small team.</span>
        </cw-radio-group-item>
      </cw-radio-group>
      <div dir="rtl">
        <cw-radio-group ariaLabel="Visibility, right to left" indicatorPosition="end" value="public" class="grid w-96 gap-2">
          <cw-radio-group-item variant="card" value="public">
            <ng-icon name="phosphorGlobeBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
            <span class="text-sm font-medium">Public</span>
            <span class="text-xs text-muted-foreground">Every member of the instance.</span>
          </cw-radio-group-item>
          <cw-radio-group-item variant="card" value="private">
            <ng-icon name="phosphorLockBold" size="1rem" class="[--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
            <span class="text-sm font-medium">Private</span>
            <span class="text-xs text-muted-foreground">Invited members only.</span>
          </cw-radio-group-item>
        </cw-radio-group>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getAllByRole(role: string): HTMLElement[];
      getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
      getByText(text: string): HTMLElement;
    } = within(light(canvasElement));

    // Every radio, in both themes, sits in the top end corner of its card's content box.
    for (const control of within(canvasElement).getAllByRole('radio')) {
      const gap: { top: number; side: number } = cornerGap(
        control,
        control.closest('[dir="rtl"]') ? 'left' : 'right',
      );
      await expect(gap.top).toBeLessThanOrEqual(1);
      await expect(gap.side).toBeLessThanOrEqual(1);
    }

    const duplicate: HTMLElement = scope.getByRole('radio', { name: /Duplicate/ });
    const wontDo: HTMLElement = scope.getByRole('radio', { name: /Won't do/ });
    const obsolete: HTMLElement = scope.getByRole('radio', { name: /Obsolete/ });

    await userEvent.click(scope.getByText('The team decided not to do it.'));
    await expect(wontDo).toHaveAttribute('aria-checked', 'true');
    await expect(duplicate).toHaveAttribute('aria-checked', 'false');

    wontDo.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(obsolete).toHaveFocus();
    await expect(obsolete).toBeChecked();
    // The disabled card is skipped: the selection wraps around to the first card.
    await userEvent.keyboard('{ArrowDown}');
    await expect(duplicate).toHaveFocus();
    await expect(duplicate).toBeChecked();
  },
};

/**
 * Choice cards without dot (`[indicator]="false"`), the onboarding templates of the mockup
 * (`App.dc.html`): the selected card is shown by its fill and border alone, and the card draws the
 * focus ring and the disabled dimming. English source copy, as the webapp writes it.
 */
export const CardsWithoutIndicator: Story = {
  render: () => ({
    template: `
      <cw-radio-group ariaLabel="Space template" value="dev" class="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
        <cw-radio-group-item variant="card" value="dev" [indicator]="false">
          <span class="text-sm leading-5 font-medium">Software development</span>
          <span class="text-xs text-muted-foreground">Backlog, sprints and bugs.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="marketing" [indicator]="false">
          <span class="text-sm leading-5 font-medium">Marketing</span>
          <span class="text-xs text-muted-foreground">Campaigns and content calendar.</span>
        </cw-radio-group-item>
        <cw-radio-group-item variant="card" value="design" [indicator]="false" disabled>
          <span class="text-sm leading-5 font-medium">Design</span>
          <span class="text-xs text-muted-foreground">Unavailable on this plan.</span>
        </cw-radio-group-item>
      </cw-radio-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
    } = within(light(canvasElement));
    const development: HTMLElement = scope.getByRole('radio', { name: /Software development/ });
    const marketing: HTMLElement = scope.getByRole('radio', { name: /Marketing/ });

    development.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(marketing).toHaveFocus();
    await expect(marketing).toHaveAttribute('aria-checked', 'true');
  },
};

/**
 * Tab enters on the selected option; the arrows select the next one, wrapping around and skipping
 * the disabled option.
 */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <cw-radio-group ariaLabel="Vue par défaut" orientation="horizontal" value="board">
        <cw-radio-group-item value="list" variant="card">Liste</cw-radio-group-item>
        <cw-radio-group-item value="board" variant="card">Tableau</cw-radio-group-item>
        <cw-radio-group-item value="gantt" variant="card" disabled>Gantt</cw-radio-group-item>
        <cw-radio-group-item value="calendar" variant="card">Calendrier</cw-radio-group-item>
      </cw-radio-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );

    await userEvent.tab();
    await expect(scope.getByRole('radio', { name: 'Tableau' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(scope.getByRole('radio', { name: 'Calendrier' })).toHaveFocus();
    await expect(scope.getByRole('radio', { name: 'Calendrier' })).toBeChecked();
    await userEvent.keyboard('{ArrowDown}');
    await expect(scope.getByRole('radio', { name: 'Liste' })).toBeChecked();
    await userEvent.keyboard('{ArrowUp}');
    await expect(scope.getByRole('radio', { name: 'Calendrier' })).toBeChecked();
  },
};

/**
 * Choice cards from a `@for`, the checked card rendered third of four: the group renders (no
 * NG0950) and Tab enters on that card. English source copy, as the webapp writes it.
 */
export const FromLoop: Story = {
  render: () => ({
    props: {
      size: 'medium',
      options: [
        { value: 'solo', label: 'Just me' },
        { value: 'small', label: '2 to 10' },
        { value: 'medium', label: '11 to 50' },
        { value: 'large', label: 'More than 50' },
      ],
    },
    template: `
      <cw-radio-group ariaLabel="Team size" [(value)]="size" class="grid w-96 gap-2">
        @for (option of options; track option.value) {
          <cw-radio-group-item variant="card" [value]="option.value">{{ option.label }}</cw-radio-group-item>
        }
      </cw-radio-group>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const medium: HTMLElement = scope.getByRole('radio', { name: '11 to 50' });

    await expect(medium).toHaveAttribute('aria-checked', 'true');
    await userEvent.tab();
    await expect(medium).toHaveFocus();
  },
};
