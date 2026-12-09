import { signal, type WritableSignal } from '@angular/core';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwMarkdown } from './markdown.component';
import type { CwMarkdownTaskToggle } from './markdown.types';

/**
 * Constant meta
 *
 * @description
 * Markdown, the read view of rich text in the light and the dark theme. Copy from the mockup
 * (`App.dc.html`: documents, task description, comments).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Markdown',
  decorators: [moduleMetadata({ imports: [CwMarkdown] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for Markdown rendering examples.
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

/**
 * Constant DOCUMENT
 *
 * @description
 * Markdown document shown in the example.
 *
 * @type {string}
 */
const DOCUMENT: string = [
  '# Task CSV export',
  '',
  'Teams export their tasks for **sprint reviews**. The file must keep accents in *Excel*',
  'and __LibreOffice__.',
  '',
  '## Steps',
  '',
  '1. Choose the columns',
  '2. Run the export',
  '3. Check the encoding',
  '',
  '### Open points',
  '',
  '- `;` separator for Excel in French',
  '- ~~XLSX export~~ moved to Sprint 15',
  '- See the [scope note](https://cadenway.fr/docs/export)',
  '',
  '> The separator must be a semicolon for Excel in French.',
  '',
  '---',
  '',
  '- [x] Force UTF-8 with a BOM',
  '- [ ] Test on LibreOffice',
  '',
  '```ts',
  "const header = '\\uFEFF' + columns.join(';');",
  '```',
].join('\n');

/** A document in reading mode: headings, lists, tasks, quote, separator and code block. */
export const Document: Story = {
  render: () => ({
    props: { source: DOCUMENT },
    template: `<cw-markdown class="max-w-2xl" [source]="source" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string; level?: number }) => HTMLElement;
    } = within(light(canvasElement));
    await expect(scope.getByRole('heading', { level: 1, name: 'Task CSV export' })).toBeVisible();
    await expect(scope.getByRole('checkbox', { name: 'Force UTF-8 with a BOM' })).toBeChecked();
    await expect(scope.getByRole('link', { name: 'scope note' })).toHaveAttribute(
      'href',
      'https://cadenway.fr/docs/export',
    );
  },
};

/**
 * Constant TASKS
 *
 * @description
 * A document with nested and duplicate tasks, ticked in reading mode.
 *
 * @type {string}
 */
const TASKS: string = [
  '## Export acceptance',
  '',
  '- [x] Force UTF-8 with a BOM',
  '- [ ] Test on LibreOffice',
  '    - [ ] Calc 24',
  '    - [ ] Calc 7',
  '- [ ] Test on LibreOffice',
].join('\n');

/**
 * Clickable tasks in reading mode: a click or Space emits `taskToggle`, the story saves the
 * emitted source and passes it back.
 */
export const InteractiveTasks: Story = {
  render: () => {
    const source: WritableSignal<string> = signal(TASKS);
    return {
      props: {
        source,
        save: (toggle: CwMarkdownTaskToggle): void => {
          source.set(toggle.source);
        },
      },
      template: `<cw-markdown class="max-w-2xl" interactiveTasks [source]="source()" (taskToggle)="save($event)" />`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole(role: string, options: { name: string }): HTMLElement;
      getAllByRole(role: string, options: { name: string }): HTMLElement[];
    } = within(light(canvasElement));
    const calc: HTMLElement = scope.getByRole('checkbox', { name: 'Calc 24' });
    await expect(calc).toBeEnabled();
    await expect(calc).not.toBeChecked();
    await userEvent.click(calc);
    await waitFor(() => expect(scope.getByRole('checkbox', { name: 'Calc 24' })).toBeChecked());
    const duplicates: HTMLElement[] = scope.getAllByRole('checkbox', {
      name: 'Test on LibreOffice',
    });
    duplicates[1].focus();
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(scope.getAllByRole('checkbox', { name: 'Test on LibreOffice' })[1]).toBeChecked(),
    );
    await expect(
      scope.getAllByRole('checkbox', { name: 'Test on LibreOffice' })[0],
    ).not.toBeChecked();
  },
};

/**
 * A list mixing plain items and tasks, bulleted then numbered: each task keeps its box next to its
 * bullet or number, the plain items none.
 */
export const MixedTaskList: Story = {
  render: () => {
    const source: WritableSignal<string> = signal(
      '- Context: CSV export\n- [ ] Review the spec\n- [x] Fix the encoding\n\n1. Prepare the demo\n2. [ ] Send the minutes',
    );
    return {
      props: {
        source,
        save: (toggle: CwMarkdownTaskToggle): void => {
          source.set(toggle.source);
        },
      },
      template: `<cw-markdown class="max-w-2xl" interactiveTasks [source]="source()" (taskToggle)="save($event)" />`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(within(scope).getAllByRole('checkbox')).toHaveLength(3);
    const send: HTMLElement = within(scope).getByRole('checkbox', {
      name: 'Send the minutes',
    });
    await userEvent.click(send);
    await waitFor(() =>
      expect(within(scope).getByRole('checkbox', { name: 'Send the minutes' })).toBeChecked(),
    );
  },
};

/** A comment: inline marks, a mention and inline code. */
export const Comment: Story = {
  render: () => ({
    props: {
      source:
        'Fix ready on `fix/csv-utf8`: the export now forces UTF-8 with a BOM. @[Karim Benali](karim), can you **review before Friday**?',
    },
    template: `<cw-markdown class="max-w-md" [source]="source" />`,
  }),
};

/** Markup and dangerous links are shown as text, never run. */
export const UnsafeInput: Story = {
  render: () => ({
    props: {
      source: 'Text <b>bold</b> <img src=x onerror="alert(1)"> and [link](javascript:alert(1)).',
    },
    template: `<cw-markdown class="max-w-md" [source]="source" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(scope.querySelector('img')).toBeNull();
    await expect(within(scope).queryByRole('link')).toBeNull();
  },
};
