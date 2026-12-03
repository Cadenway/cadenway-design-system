import { signal, type WritableSignal } from '@angular/core';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwField, CwFieldError, CwFieldLabel } from '@cadenway/ui/components/field';
import { CwInput } from '@cadenway/ui/components/input';
import {
  CwInputGroup,
  CwInputGroupAddon,
  CwInputGroupInput,
  CwInputGroupText,
} from '@cadenway/ui/components/input-group';
import { CwStatusIcon } from '@cadenway/ui/components/status-icon';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorSmileyBold } from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAutocompleteGroup } from './autocomplete-group/autocomplete-group.component';
import { CwAutocompleteOption } from './autocomplete-option/autocomplete-option.component';
import { CwAutocompleteTrigger } from './autocomplete-trigger/autocomplete-trigger.directive';
import { CwAutocomplete } from './autocomplete.component';

/**
 * Constant meta
 *
 * @description
 * Autocomplete, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. The panel is a native popover inserted next to its field, so it takes the theme of its
 * scope. Copy from the sheet's preview (quick search of tasks, mentions, sprint name).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Autocomplete',
  decorators: [
    moduleMetadata({
      imports: [
        CwAutocomplete,
        CwAutocompleteGroup,
        CwAutocompleteOption,
        CwAutocompleteTrigger,
        CwInput,
        CwAvatar,
        CwStatusIcon,
        CwField,
        CwFieldLabel,
        CwFieldError,
        CwInputGroup,
        CwInputGroupAddon,
        CwInputGroupInput,
        CwInputGroupText,
        NgIcon,
      ],
    }),
    applicationConfig({ providers: [provideIcons({ phosphorSmileyBold })] }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for autocomplete examples.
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
 * Interface Task
 *
 * @description
 * Task suggestion shown in the examples.
 */
interface Task {
  // #region Properties
  /**
   * Property id
   * @readonly
   *
   * @description
   * Task identifier.
   *
   * @type {string}
   */
  readonly id: string;

  /**
   * Property title
   * @readonly
   *
   * @description
   * Task title.
   *
   * @type {string}
   */
  readonly title: string;

  /**
   * Property status
   * @readonly
   *
   * @description
   * Task status.
   *
   * @type {'progress' | 'todo' | 'done'}
   */
  readonly status: 'progress' | 'todo' | 'done';

  /**
   * Property archived
   * @readonly
   *
   * @description
   * Whether the task is archived.
   *
   * @type {boolean}
   */
  readonly archived: boolean;
  // #endregion
}

/**
 * Constant TASKS
 *
 * @description
 * Task suggestions in the examples.
 *
 * @type {readonly Task[]}
 */
const TASKS: readonly Task[] = [
  { id: 'CAD-482', title: "Corriger l'export CSV des tâches", status: 'progress', archived: false },
  { id: 'CAD-493', title: 'Exporter les sprints au format iCal', status: 'todo', archived: false },
  { id: 'CAD-301', title: 'Export Trello (archivée)', status: 'done', archived: true },
];

/**
 * Constant LISTS
 *
 * @description
 * List suggestions in the examples.
 *
 * @type {{ id: string; name: string; team: string }[]}
 */
const LISTS: { id: string; name: string; team: string }[] = [
  { id: 'exports', name: 'Exports et rapports', team: 'Produit' },
];

/**
 * Constant PEOPLE
 *
 * @description
 * People suggestions in the examples.
 *
 * @type {{ id: string; name: string; team: string }[]}
 */
const PEOPLE: { id: string; name: string; team: string }[] = [
  { id: 'lea', name: 'Léa Martin', team: 'Produit' },
  { id: 'leo', name: 'Léo Garnier', team: 'Marketing' },
  { id: 'ines', name: 'Inès Duval', team: 'Produit' },
];

/**
 * Function matching
 *
 * @description
 * Filters suggestions by their text.
 *
 * @param {readonly T[]} items - Suggestions to filter.
 * @param {(item: T) => string} text - Function extracting searchable text from a suggestion.
 * @param {string} query - Text to match without case differences.
 *
 * @returns {T[]} Suggestions whose extracted text includes the query.
 */
function matching<T>(items: readonly T[], text: (item: T) => string, query: string): T[] {
  const folded: string = query.toLowerCase();
  return items.filter((item) => text(item).toLowerCase().includes(folded));
}

/** Rest, free text kept, disabled, and in error inside a field; closed until something is typed. */
export const States: Story = {
  render: () => ({
    template: `
      <div class="grid w-60 gap-3">
        <input cwInput [cwAutocomplete]="rest" placeholder="Rechercher une tâche…" aria-label="Recherche" />
        <cw-autocomplete #rest />
        <input cwInput [cwAutocomplete]="free" value="Revue du sprint 14" aria-label="Nom du sprint" />
        <cw-autocomplete #free />
        <input cwInput [cwAutocomplete]="off" value="Sprint 15" disabled aria-label="Nom du sprint (désactivé)" />
        <cw-autocomplete #off />
        <cw-field invalid>
          <label cwFieldLabel>Mention</label>
          <input cwInput [cwAutocomplete]="error" trigger="@" value="@zoé" />
          <cw-autocomplete #error />
          <cw-field-error>Aucune personne « zoé » ici.</cw-field-error>
        </cw-field>
      </div>`,
  }),
};

/** The field in the three sizes of Input; the panel keeps one size. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <input cwInput size="sm" class="w-56" [cwAutocomplete]="small" placeholder="Rechercher une tâche…" aria-label="Recherche (sm)" />
        <cw-autocomplete #small />
        <input cwInput class="w-56" [cwAutocomplete]="medium" placeholder="Rechercher une tâche…" aria-label="Recherche (default)" />
        <cw-autocomplete #medium />
        <input cwInput size="lg" class="w-56" [cwAutocomplete]="large" placeholder="Rechercher une tâche…" aria-label="Recherche (lg)" />
        <cw-autocomplete #large />
      </div>`,
  }),
};

/** Quick search: tasks and lists in groups, the typed part in bold, a meta on the right. */
export const Grouped: Story = {
  render: () => {
    const query: WritableSignal<string> = signal('');
    return {
      props: {
        query,
        tasks: () => matching(TASKS, (task) => task.title, query()),
        lists: () => matching(LISTS, (list) => list.name, query()),
      },
      template: `
        <div class="h-72 w-88">
          <input cwInput [cwAutocomplete]="search" placeholder="Rechercher une tâche…" aria-label="Recherche" />
          <cw-autocomplete #search (query)="query.set($event)">
            @if (tasks().length) {
              <cw-autocomplete-group label="Tâches">
                @for (task of tasks(); track task.id) {
                  <cw-autocomplete-option [value]="task.id" [label]="task.title" [disabled]="task.archived">
                    <cw-status-icon [status]="task.status" /> {{ task.title }}
                    <span class="ml-auto pl-2 font-mono text-xs text-muted-foreground">{{ task.id }}</span>
                  </cw-autocomplete-option>
                }
              </cw-autocomplete-group>
            }
            @if (lists().length) {
              <cw-autocomplete-group label="Listes">
                @for (list of lists(); track list.id) {
                  <cw-autocomplete-option [value]="list.id" [label]="list.name">
                    {{ list.name }}
                    <span class="ml-auto pl-2 text-xs text-muted-foreground">{{ list.team }}</span>
                  </cw-autocomplete-option>
                }
              </cw-autocomplete-group>
            }
          </cw-autocomplete>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field: HTMLElement = within(light(canvasElement)).getByRole('combobox', {
      name: 'Recherche',
    });
    await userEvent.click(field);
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('export');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    const listbox: HTMLElement = within(document.body).getByRole('listbox', {
      name: 'Suggestions',
    });
    await expect(within(listbox).getAllByRole('group')).toHaveLength(2);
  },
};

/** Mentions: the panel opens after « @ », and choosing replaces the mention only. */
export const Mention: Story = {
  render: () => {
    const query: WritableSignal<string> = signal('');
    return {
      props: { query, people: () => matching(PEOPLE, (person) => person.name, query()) },
      template: `
        <div class="h-48 w-64">
          <input cwInput [cwAutocomplete]="mentions" trigger="@" aria-label="Commentaire" />
          <cw-autocomplete #mentions ariaLabel="Personnes" (query)="query.set($event)">
            @for (person of people(); track person.id) {
              <cw-autocomplete-option [value]="person.id" [label]="person.name">
                <cw-avatar [name]="person.name" size="xs" /> {{ person.name }}
                <span class="ml-auto pl-2 text-xs text-muted-foreground">{{ person.team }}</span>
              </cw-autocomplete-option>
            }
          </cw-autocomplete>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const field: HTMLElement = within(light(canvasElement)).getByRole('combobox', {
      name: 'Commentaire',
    });
    await userEvent.click(field);
    await userEvent.keyboard('Merci @Lé');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(field).toHaveValue('Merci @Léa Martin '));
    await expect(field).toHaveAttribute('aria-expanded', 'false');
  },
};

/** A server search in progress: the spinner and « Recherche… ». */
export const Loading: Story = {
  render: () => ({
    template: `
      <div class="h-24 w-60">
        <input cwInput [cwAutocomplete]="search" placeholder="Rechercher une tâche…" aria-label="Recherche" />
        <cw-autocomplete #search loading />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await userEvent.type(within(scope).getByRole('combobox', { name: 'Recherche' }), 'rev');
    // The panel is a popover inserted after its field, so it is queried in the story's scope: the
    // CDK live announcer, appended to <body> about 100 ms after the panel opens, says the same
    // « Recherche… » and a query over the whole page would find both.
    // The panel fades in for 300 ms (`animate-menu-in`): it starts at opacity 0.
    await waitFor(() => expect(within(scope).getByText('Recherche…')).toBeVisible());
  },
};

/** No suggestion: the panel says that Enter keeps the text, and it does. */
export const NoSuggestion: Story = {
  render: () => ({
    template: `
      <div class="h-24 w-60">
        <input cwInput [cwAutocomplete]="sprints" aria-label="Nom du sprint" />
        <cw-autocomplete #sprints />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const field: HTMLElement = within(scope).getByRole('combobox', { name: 'Nom du sprint' });
    await userEvent.type(field, 'Revue Q4');
    // In the story's scope, not the page: the live announcer says the same message (see Loading).
    await waitFor(() =>
      expect(
        within(scope).getByText('Aucune suggestion : Entrée garde « Revue Q4 ».'),
      ).toBeVisible(),
    );
    await userEvent.keyboard('{Enter}');
    await expect(field).toHaveValue('Revue Q4');
  },
};

/**
 * Constant PRESETS
 *
 * @description
 * Status message presets of the examples.
 *
 * @type {readonly string[]}
 */
const PRESETS: readonly string[] = ['En réunion', 'En déplacement', 'Malade', 'En congés'];

/** Presets: an empty field opens on focus with every suggestion, aligned to its input group. */
export const OpenOnFocus: Story = {
  render: () => {
    const query: WritableSignal<string> = signal('');
    return {
      props: { query, matches: () => matching(PRESETS, (preset) => preset, query()) },
      template: `
        <div class="h-64 w-80">
          <div #group data-testid="group">
            <cw-input-group>
              <cw-input-group-addon><ng-icon name="phosphorSmileyBold" aria-hidden="true" /></cw-input-group-addon>
              <input
                cwInputGroupInput
                [cwAutocomplete]="presets"
                cwAutocompleteOpenOnFocus
                [cwAutocompleteMinLength]="0"
                [cwAutocompleteOrigin]="group"
                maxlength="80"
                aria-label="Statut"
              />
              <cw-input-group-addon align="inline-end"><cw-input-group-text>0/80</cw-input-group-text></cw-input-group-addon>
            </cw-input-group>
          </div>
          <cw-autocomplete #presets (query)="query.set($event)">
            @for (preset of matches(); track preset) {
              <cw-autocomplete-option [value]="preset">{{ preset }}</cw-autocomplete-option>
            }
          </cw-autocomplete>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const field: HTMLElement = within(scope).getByRole('combobox', { name: 'Statut' });
    await userEvent.click(field);
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await expect(field).not.toHaveAttribute('aria-activedescendant');
    const listbox: HTMLElement = within(scope).getByRole('listbox', { name: 'Suggestions' });
    await expect(within(listbox).getAllByRole('option')).toHaveLength(PRESETS.length);

    // The panel aligns to the input group, icon and counter included, and is at least as wide.
    const group: DOMRect = within(scope).getByTestId('group').getBoundingClientRect();
    const panel: HTMLElement | null = listbox.parentElement;
    await waitFor(() =>
      expect(Math.round(panel?.getBoundingClientRect().left ?? 0)).toBe(Math.round(group.left)),
    );
    await waitFor(() =>
      expect(Math.round(panel?.getBoundingClientRect().width ?? 0)).toBeGreaterThanOrEqual(
        Math.round(group.width),
      ),
    );

    await userEvent.keyboard('{Escape}');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Shift}');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowDown}');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}');
    const first: HTMLElement = within(scope).getByRole('option', { name: 'En réunion' });
    await expect(field).toHaveAttribute('aria-activedescendant', first.id);
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toHaveValue('En réunion'));
    await expect(field).toHaveAttribute('aria-expanded', 'false');
  },
};

/** One panel shared by two fields: focus moving between them during the exit re-anchors it. */
export const SharedPanel: Story = {
  render: () => {
    const query: WritableSignal<string> = signal('');
    return {
      props: { query, matches: () => matching(PRESETS, (preset) => preset, query()) },
      template: `
        <div class="grid h-80 w-60 content-start gap-6">
          <input cwInput [cwAutocomplete]="shared" cwAutocompleteOpenOnFocus aria-label="Statut du matin" />
          <input cwInput [cwAutocomplete]="shared" cwAutocompleteOpenOnFocus aria-label="Statut du soir" />
          <cw-autocomplete #shared (query)="query.set($event)">
            @for (preset of matches(); track preset) {
              <cw-autocomplete-option [value]="preset">{{ preset }}</cw-autocomplete-option>
            }
          </cw-autocomplete>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const morning: HTMLElement = within(scope).getByRole('combobox', { name: 'Statut du matin' });
    const evening: HTMLElement = within(scope).getByRole('combobox', { name: 'Statut du soir' });
    await userEvent.click(morning);
    await expect(morning).toHaveAttribute('aria-expanded', 'true');

    // Tab closes the panel of the first field and focuses the second while it is still fading out.
    await userEvent.tab();
    await expect(evening).toHaveFocus();
    await expect(evening).toHaveAttribute('aria-expanded', 'true');
    await expect(morning).toHaveAttribute('aria-expanded', 'false');
    const listbox: HTMLElement = within(scope).getByRole('listbox', { name: 'Suggestions' });
    await waitFor(() =>
      expect(
        Math.round(listbox.parentElement?.getBoundingClientRect().top ?? 0),
      ).toBeGreaterThanOrEqual(Math.round(evening.getBoundingClientRect().bottom)),
    );

    // A press in the second field is no outside press: with text typed it keeps the panel open.
    await userEvent.keyboard('En');
    await userEvent.click(evening);
    await expect(evening).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(evening).toHaveValue('En réunion'));
    await expect(morning).toHaveValue('');
  },
};

/** The origin changes while the panel fades out: it reopens aligned to the new origin. */
export const OriginChange: Story = {
  render: () => {
    const wide: WritableSignal<boolean> = signal(false);
    return {
      props: { wide, presets: PRESETS },
      template: `
        <div class="h-72 w-80">
          <div #group data-testid="group" class="mb-2 w-80 rounded-md border p-1">
            <div class="w-40">
              <input
                cwInput
                [cwAutocomplete]="statuses"
                cwAutocompleteOpenOnFocus
                [cwAutocompleteOrigin]="wide() ? group : null"
                aria-label="Statut"
              />
            </div>
          </div>
          <button type="button" data-testid="widen" (mousedown)="$event.preventDefault()" (click)="wide.set(true)">Groupe</button>
          <cw-autocomplete #statuses>
            @for (preset of presets; track preset) {
              <cw-autocomplete-option [value]="preset">{{ preset }}</cw-autocomplete-option>
            }
          </cw-autocomplete>
        </div>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const field: HTMLElement = within(scope).getByRole('combobox', { name: 'Statut' });
    await userEvent.click(field);
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    const narrow: number = Math.round(field.getBoundingClientRect().width);
    await expect(narrow).toBeLessThan(
      Math.round(within(scope).getByTestId('group').getBoundingClientRect().width),
    );

    // The press on the button closes the panel and widens the origin without taking the focus;
    // ArrowDown reopens the panel during its 240 ms exit.
    await userEvent.click(within(scope).getByTestId('widen'));
    await expect(field).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    const group: DOMRect = within(scope).getByTestId('group').getBoundingClientRect();
    const listbox: HTMLElement = within(scope).getByRole('listbox', { name: 'Suggestions' });
    await waitFor(() =>
      expect(
        Math.round(listbox.parentElement?.getBoundingClientRect().width ?? 0),
      ).toBeGreaterThanOrEqual(Math.round(group.width)),
    );
  },
};
