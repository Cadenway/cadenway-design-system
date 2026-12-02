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
  '# Export CSV des tâches',
  '',
  'Les équipes exportent leurs tâches pour les **revues de sprint**. Le fichier doit garder les',
  'accents dans *Excel* et __LibreOffice__.',
  '',
  '## Étapes',
  '',
  '1. Choisir les colonnes',
  '2. Lancer l’export',
  '3. Vérifier l’encodage',
  '',
  '### Points ouverts',
  '',
  '- Séparateur `;` pour Excel en français',
  '- ~~Export XLSX~~ reporté au Sprint 15',
  '- Voir la [note de cadrage](https://cadenway.fr/docs/export)',
  '',
  '> Le séparateur doit être un point-virgule pour Excel en français.',
  '',
  '---',
  '',
  '- [x] Forcer l’UTF-8 avec BOM',
  '- [ ] Tester sur LibreOffice',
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
    await expect(
      scope.getByRole('heading', { level: 1, name: 'Export CSV des tâches' }),
    ).toBeVisible();
    await expect(scope.getByRole('checkbox', { name: 'Forcer l’UTF-8 avec BOM' })).toBeChecked();
    await expect(scope.getByRole('link', { name: 'note de cadrage' })).toHaveAttribute(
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
  '## Recette de l’export',
  '',
  '- [x] Forcer l’UTF-8 avec BOM',
  '- [ ] Tester sur LibreOffice',
  '    - [ ] Calc 24',
  '    - [ ] Calc 7',
  '- [ ] Tester sur LibreOffice',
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
      name: 'Tester sur LibreOffice',
    });
    duplicates[1].focus();
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(scope.getAllByRole('checkbox', { name: 'Tester sur LibreOffice' })[1]).toBeChecked(),
    );
    await expect(
      scope.getAllByRole('checkbox', { name: 'Tester sur LibreOffice' })[0],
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
      '- Contexte : export CSV\n- [ ] Relire la spec\n- [x] Corriger l’encodage\n\n1. Préparer la démo\n2. [ ] Envoyer le compte rendu',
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
      name: 'Envoyer le compte rendu',
    });
    await userEvent.click(send);
    await waitFor(() =>
      expect(
        within(scope).getByRole('checkbox', { name: 'Envoyer le compte rendu' }),
      ).toBeChecked(),
    );
  },
};

/** A comment: inline marks, a mention and inline code. */
export const Comment: Story = {
  render: () => ({
    props: {
      source:
        'Correctif prêt sur `fix/csv-utf8` : l’export force désormais l’UTF-8 avec BOM. @[Karim Benali](karim), peux-tu **relire avant vendredi** ?',
    },
    template: `<cw-markdown class="max-w-md" [source]="source" />`,
  }),
};

/** Markup and dangerous links are shown as text, never run. */
export const UnsafeInput: Story = {
  render: () => ({
    props: {
      source: 'Texte <b>gras</b> <img src=x onerror="alert(1)"> et [lien](javascript:alert(1)).',
    },
    template: `<cw-markdown class="max-w-md" [source]="source" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(scope.querySelector('img')).toBeNull();
    await expect(within(scope).queryByRole('link')).toBeNull();
  },
};
