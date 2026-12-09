import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CwButton } from '@cadenway/ui/components/button';
import { CwCheckbox } from '@cadenway/ui/components/checkbox';
import { CwInput } from '@cadenway/ui/components/input';
import { CwSwitch } from '@cadenway/ui/components/switch';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwFieldContent } from './field-content/field-content.component';
import { CwFieldDescription } from './field-description/field-description.component';
import { CwFieldError } from './field-error/field-error.component';
import { CwFieldGroup } from './field-group/field-group.component';
import { CwFieldLabel } from './field-label/field-label.directive';
import { CwFieldLegend } from './field-legend/field-legend.directive';
import { CwFieldSeparator } from './field-separator/field-separator.component';
import { CwFieldSet } from './field-set/field-set.directive';
import { CwFieldTitle } from './field-title/field-title.component';
import { CwField } from './field.component';

/**
 * Constant meta
 *
 * @description
 * Field, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet and the mockup (space creation and settings in `App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Field',
  decorators: [
    moduleMetadata({
      imports: [
        CwField,
        CwFieldContent,
        CwFieldDescription,
        CwFieldError,
        CwFieldGroup,
        CwFieldLabel,
        CwFieldLegend,
        CwFieldSeparator,
        CwFieldSet,
        CwFieldTitle,
        CwButton,
        CwCheckbox,
        CwInput,
        CwSwitch,
        ReactiveFormsModule,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for field examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Returns the light-theme story container.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing theme scopes.
 *
 * @returns {HTMLElement} Container for the light theme.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/** A set under its legend: vertical fields, an error, a separator, a horizontal switch. */
export const FieldSet: Story = {
  render: () => ({
    template: `
      <form class="w-96" (submit)="$event.preventDefault()">
        <fieldset cwFieldSet>
          <legend cwFieldLegend>New space</legend>
          <cw-field-description>A space groups a team's lists, boards and sprints.</cw-field-description>
          <cw-field-group>
            <cw-field>
              <label cwFieldLabel>Name</label>
              <input cwInput value="Product" />
            </cw-field>
            <cw-field invalid>
              <label cwFieldLabel>Identifier prefix</label>
              <input cwInput value="CAD" />
              <cw-field-description>2 to 6 capital letters.</cw-field-description>
              <cw-field-error>This prefix is already used by the “Platform” space.</cw-field-error>
            </cw-field>
            <cw-field-separator />
            <cw-field orientation="horizontal">
              <cw-field-content>
                <label cwFieldLabel>Private space</label>
                <cw-field-description>Visible to its members only.</cw-field-description>
              </cw-field-content>
              <cw-switch [checked]="true" />
            </cw-field>
          </cw-field-group>
          <div class="flex justify-end gap-2 pt-1">
            <button cwButton variant="outline">Cancel</button>
            <button cwButton type="submit">Create the space</button>
          </div>
        </fieldset>
      </form>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string }) => HTMLElement;
      getByLabelText: (label: string) => HTMLElement;
    } = within(light(canvasElement));

    await expect(scope.getByRole('group', { name: 'New space' })).toBeInTheDocument();
    await expect(scope.getByLabelText('Identifier prefix')).toHaveAccessibleDescription(
      '2 to 6 capital letters. This prefix is already used by the “Platform” space.',
    );
    await expect(scope.getByRole('switch', { name: 'Private space' })).toHaveAccessibleDescription(
      'Visible to its members only.',
    );
  },
};

/** Horizontal: the box, then its label and description on the first line. */
export const Horizontal: Story = {
  render: () => ({
    template: `
      <cw-field orientation="horizontal" class="w-96">
        <cw-checkbox [checked]="true" />
        <cw-field-content>
          <label cwFieldLabel>Notify the members</label>
          <cw-field-description>An email announces the new space.</cw-field-description>
        </cw-field-content>
      </cw-field>`,
  }),
};

/** Choice cards: the label wraps its checkbox; selected, the card turns `bg-selected`. */
export const ChoiceCards: Story = {
  render: () => ({
    template: `
      <div class="grid w-[28rem] grid-cols-2 gap-3">
        <label cwFieldLabel variant="card">
          <cw-checkbox class="mt-0.5" />
          <cw-field-content>
            <cw-field-title>Board</cw-field-title>
            <span class="text-xs text-muted-foreground">Columns by status.</span>
          </cw-field-content>
        </label>
        <label cwFieldLabel variant="card">
          <cw-checkbox class="mt-0.5" [checked]="true" />
          <cw-field-content>
            <cw-field-title>Calendrier</cw-field-title>
            <span class="text-xs text-muted-foreground">Tasks by due date.</span>
          </cw-field-content>
        </label>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const board: HTMLElement = within(light(canvasElement)).getByRole('checkbox', {
      name: /Board/,
    });

    await userEvent.click(board);
    await expect(board).toHaveAttribute('aria-checked', 'true');
  },
};

/** Disabled: the whole field at 50 %. */
export const Disabled: Story = {
  render: () => ({
    template: `
      <cw-field disabled class="w-96">
        <label cwFieldLabel>Owner</label>
        <input cwInput value="Léa Martin" disabled />
        <cw-field-description>Only an administrator can change the owner.</cw-field-description>
      </cw-field>`,
  }),
};

/** Validation: the error appears once the invalid field is left, and describes the control. */
export const Validation: Story = {
  render: () => ({
    props: {
      prefix: new FormControl('', {
        nonNullable: true,
        validators: [(control) => Validators.required(control)],
      }),
      messages: { required: 'Enter a prefix of 2 to 6 capital letters.' },
    },
    template: `
      <cw-field class="w-96">
        <label cwFieldLabel>Identifier prefix</label>
        <input cwInput [formControl]="prefix" />
        <cw-field-error [errors]="prefix.errors" [messages]="messages" />
      </cw-field>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const prefix: HTMLElement = within(light(canvasElement)).getByLabelText('Identifier prefix');

    await userEvent.click(prefix);
    await userEvent.tab();
    await expect(prefix).toHaveAttribute('aria-invalid', 'true');
    await expect(prefix).toHaveAccessibleDescription('Enter a prefix of 2 to 6 capital letters.');
  },
};

/** A long error wrapping onto several lines: the icon stays on the first line, not centred on the block. */
export const WrappingError: Story = {
  render: () => ({
    template: `
      <cw-field class="w-72" invalid>
        <label cwFieldLabel>Workspace prefix</label>
        <input cwInput value="PLAT" />
        <cw-field-error>This prefix is already used by another space in your organization, so pick a different one before saving.</cw-field-error>
      </cw-field>`,
  }),
};
