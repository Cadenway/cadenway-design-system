import { signal, type WritableSignal } from '@angular/core';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwChecklistAdd } from './checklist-add/checklist-add.component';
import { CwChecklist } from './checklist.component';
import type { CwChecklistAddEvent } from './checklist.types';
import { CwChecklistItem } from './checklist-item/checklist-item.component';

/**
 * Constant meta
 *
 * @description
 * Checklist, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy and items from the sheet's preview and the mockup (`App.dc.html`, task panel).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Checklist',
  decorators: [
    moduleMetadata({ imports: [CwChecklist, CwChecklistItem, CwChecklistAdd, CwStatusIcon] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story configuration for checklist examples.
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
 * Constant ITEMS
 *
 * @description
 * Shared checklist item markup with nested and disabled items.
 *
 * @type {string}
 */
const ITEMS: string = `
  <cw-checklist-item itemId="a" label="Accents are kept in Excel" [checked]="true" />
  <cw-checklist-item itemId="b" label="The separator follows the account language" [checked]="true" />
  <cw-checklist-item itemId="c" label="Test 10,000 rows" [due]="due" [assignee]="karim">
    <cw-checklist-item itemId="c1" label="Excel 365" [checked]="true" />
    <cw-checklist-item itemId="c2" label="LibreOffice Calc" />
  </cw-checklist-item>
  <cw-checklist-item itemId="d" label="Document the format in the help" />
  <cw-checklist-item itemId="e" label="Confirm with the Lyon city hall" disabled />`;

/**
 * Constant PROPS
 *
 * @description
 * Shared due date and assignee for the examples.
 *
 * @type {{ due: Date; karim: { name: string } }}
 */
const PROPS: { due: Date; karim: { name: string } } = {
  due: new Date(2026, 10, 18),
  karim: { name: 'Karim Benali' },
};

/** Items: ticked, assigned with a due date and two sub-items, disabled; the add row. */
export const Items: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-checklist class="w-[23.5rem]" title="Acceptance criteria" convertible>
        ${ITEMS}
        <cw-checklist-add />
      </cw-checklist>`,
  }),
};

/** Editing: the label in a field at the same place, the help line in keys. */
export const Editing: Story = {
  render: () => ({
    template: `
      <cw-checklist class="w-[23.5rem]" title="QA">
        <cw-checklist-item itemId="a" label="Update the import guide" [editing]="true" />
        <cw-checklist-item itemId="b" label="Test on Safari" />
      </cw-checklist>`,
  }),
};

/** Completed items hidden: the toggle pressed, the footer counts them. */
export const HideCompleted: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-checklist class="w-[23.5rem]" title="Acceptance criteria" [hideCompleted]="true">
        ${ITEMS}
      </cw-checklist>`,
  }),
};

/** Complete: “2 / 2” in jade, the bar full. */
export const Complete: Story = {
  render: () => ({
    template: `
      <cw-checklist class="w-[23.5rem]" title="Deployment">
        <cw-checklist-item itemId="a" label="Migrate the staging database" [checked]="true" />
        <cw-checklist-item itemId="b" label="Notify support" [checked]="true" />
      </cw-checklist>`,
  }),
};

/** Collapsed: only the header stays, the chevron at 0°. */
export const Collapsed: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-checklist class="w-[23.5rem]" title="Acceptance criteria" [expanded]="false">
        ${ITEMS}
      </cw-checklist>`,
  }),
};

/** Read-only: no handle, menu, edition nor add row. */
export const ReadOnly: Story = {
  render: () => ({
    props: { ...PROPS },
    template: `
      <cw-checklist class="w-[23.5rem]" title="Acceptance criteria" readonly>
        ${ITEMS}
        <cw-checklist-add />
      </cw-checklist>`,
  }),
};

/**
 * Tick and add (`editable` false, the task checklist of `App.dc.html`): the boxes tick and the add
 * row adds, without handle, menu, edition nor nesting.
 */
export const TickAndAdd: Story = {
  render: () => {
    const items: WritableSignal<{ id: string; label: string; done: boolean }[]> = signal([
      { id: 'a', label: 'Accents are kept in Excel', done: true },
      { id: 'b', label: 'Test 10,000 rows', done: false },
    ]);
    return {
      props: {
        items,
        add: (event: CwChecklistAddEvent): void => {
          items.update((list) => [
            ...list,
            { id: `n${String(list.length)}`, label: event.label, done: false },
          ]);
        },
      },
      template: `
        <cw-checklist class="w-[23.5rem]" title="Checklist" [editable]="false" (itemAdd)="add($event)">
          @for (item of items(); track item.id) {
            <cw-checklist-item [itemId]="item.id" [label]="item.label" [checked]="item.done" />
          }
          <cw-checklist-add />
        </cw-checklist>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options?: { name?: string }): HTMLElement;
      queryByRole(role: string, options?: { name?: string | RegExp }): HTMLElement | null;
    } = within(light(canvasElement));
    await expect(scope.queryByRole('button', { name: /^Move/ })).toBeNull();
    await expect(scope.queryByRole('button', { name: /^Actions for/ })).toBeNull();

    const box: HTMLElement = scope.getByRole('checkbox', { name: 'Test 10,000 rows' });
    box.focus();
    await userEvent.keyboard('{F2}');
    await expect(scope.queryByRole('textbox', { name: 'Edit item' })).toBeNull();
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();

    await userEvent.click(scope.getByRole('button', { name: 'Add an item' }));
    await userEvent.keyboard('Notify the affected customers{Enter}');
    await expect(
      scope.getByRole('checkbox', { name: 'Notify the affected customers' }),
    ).not.toBeChecked();
  },
};

/** Subtasks: the consumer's status control, the reference, the title as a link, the assignee. */
export const Subtasks: Story = {
  render: () => ({
    props: { lea: { name: 'Léa Martin' }, karim: { name: 'Karim Benali' } },
    template: `
      <cw-checklist class="w-[23.5rem]" title="Subtasks" variant="subtasks" addLabel="Add a subtask">
        <cw-checklist-item itemId="CAD-483" label="Add the UTF-8 BOM to the export" reference="CAD-483"
          href="#CAD-483" [checked]="true" [assignee]="lea">
          <button cwChecklistItemStatus type="button" aria-label="Status: Done"
            class="flex size-5 shrink-0 items-center justify-center rounded-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-hidden">
            <cw-status-icon status="done" />
          </button>
        </cw-checklist-item>
        <cw-checklist-item itemId="CAD-484" label="Pick the separator from the language" reference="CAD-484"
          href="#CAD-484" [assignee]="karim">
          <button cwChecklistItemStatus type="button" aria-label="Status: In progress"
            class="flex size-5 shrink-0 items-center justify-center rounded-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-hidden">
            <cw-status-icon status="progress" />
          </button>
        </cw-checklist-item>
        <cw-checklist-add placeholder="Add a subtask (Enter)" />
      </cw-checklist>`,
  }),
};

/** Keyboard: Space grabs an item from its handle, ↑ moves it, the move is reported. */
export const Keyboard: Story = {
  render: () => ({
    props: { moved: '' },
    template: `
      <div class="grid w-[23.5rem] gap-2">
        <cw-checklist title="QA" (itemMove)="moved = $event.id + ' → ' + $event.index">
          <cw-checklist-item itemId="safari" label="Test on Safari" />
          <cw-checklist-item itemId="firefox" label="Test on Firefox" />
        </cw-checklist>
        <p class="text-xs text-muted-foreground" role="status">{{ moved }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole(role: string, options?: { name?: string }): HTMLElement } = within(
      light(canvasElement),
    );
    const handle: HTMLElement = scope.getByRole('button', {
      name: 'Move “Test on Firefox”',
    });
    handle.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowUp}');
    await expect(scope.getByRole('status')).toHaveTextContent('firefox → 0');
    await userEvent.keyboard(' ');
  },
};
