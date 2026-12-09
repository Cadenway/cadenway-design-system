import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwTableBody } from './table-body/table-body.directive';
import { CwTableCaption } from './table-caption/table-caption.directive';
import { CwTableCell } from './table-cell/table-cell.directive';
import { CwTableContainer } from './table-container/table-container.component';
import { CwTableEmpty } from './table-empty/table-empty.directive';
import { CwTableFooter } from './table-footer/table-footer.directive';
import { CwTableHead } from './table-head/table-head.directive';
import { CwTableHeader } from './table-header/table-header.directive';
import { CwTableRow } from './table-row/table-row.directive';
import { CwTable } from './table.directive';

/**
 * Constant meta
 *
 * @description
 * Table, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the sheet's preview (time spent on a task, storage by space).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Table',
  decorators: [
    moduleMetadata({
      imports: [
        CwTable,
        CwTableBody,
        CwTableCaption,
        CwTableCell,
        CwTableContainer,
        CwTableEmpty,
        CwTableFooter,
        CwTableHead,
        CwTableHeader,
        CwTableRow,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for table examples and interactions.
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
 * Constant entries
 *
 * @description
 * Example time entries used in the default table story.
 *
 * @type {{ person: string; date: string; note: string; time: string }[]}
 */
const entries: { person: string; date: string; note: string; time: string }[] = [
  { person: 'Léa Martin', date: 'Mon, Nov 9', note: 'Bug analysis', time: '1 h 30' },
  { person: 'Karim Benali', date: 'Tue, Nov 10', note: 'Encoding fix', time: '2 h 15' },
  { person: 'Léa Martin', date: 'Thu, Nov 12', note: 'Review', time: '0 h 45' },
];

/**
 * Constant spaces
 *
 * @description
 * Example space, task and storage figures used in the compact table story.
 *
 * @type {{ name: string; tasks: string; files: string; share: string }[]}
 */
const spaces: { name: string; tasks: string; files: string; share: string }[] = [
  { name: 'Product', tasks: '248', files: '1.2 GB', share: '48%' },
  { name: 'Infra', tasks: '96', files: '840 MB', share: '33%' },
  { name: 'Support', tasks: '412', files: '310 MB', share: '12%' },
  { name: 'Archives', tasks: '1,027', files: '180 MB', share: '7%' },
];

/** Default size (40 px rows) with a footer for the total and a caption. */
export const Default: Story = {
  render: () => ({
    props: { entries },
    template: `
      <cw-table-container class="max-w-xl">
        <table cwTable>
          <caption cwTableCaption>Time spent on CAD-482, week 46.</caption>
          <thead cwTableHeader>
            <tr cwTableRow>
              <th cwTableHead>Person</th>
              <th cwTableHead>Date</th>
              <th cwTableHead>Note</th>
              <th cwTableHead align="end">Duration</th>
            </tr>
          </thead>
          <tbody cwTableBody>
            @for (entry of entries; track $index) {
              <tr cwTableRow>
                <td cwTableCell>{{ entry.person }}</td>
                <td cwTableCell class="whitespace-nowrap">{{ entry.date }}</td>
                <td cwTableCell>{{ entry.note }}</td>
                <td cwTableCell align="end">{{ entry.time }}</td>
              </tr>
            }
          </tbody>
          <tfoot cwTableFooter>
            <tr cwTableRow>
              <td cwTableCell colspan="3">Total</td>
              <td cwTableCell align="end">4 h 30</td>
            </tr>
          </tfoot>
        </table>
      </cw-table-container>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const table: HTMLElement = within(light(canvasElement)).getByRole('table', {
      name: 'Time spent on CAD-482, week 46.',
    });
    await expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
  },
};

/** Compact (`sm`, 32 px rows): dense figures, right-aligned in tabular digits. */
export const Compact: Story = {
  render: () => ({
    props: { spaces },
    template: `
      <cw-table-container class="max-w-md">
        <table cwTable size="sm" aria-label="Storage by space">
          <thead cwTableHeader>
            <tr cwTableRow>
              <th cwTableHead>Space</th>
              <th cwTableHead align="end">Tasks</th>
              <th cwTableHead align="end">Attachments</th>
              <th cwTableHead align="end">Share</th>
            </tr>
          </thead>
          <tbody cwTableBody>
            @for (space of spaces; track space.name) {
              <tr cwTableRow>
                <td cwTableCell>{{ space.name }}</td>
                <td cwTableCell align="end">{{ space.tasks }}</td>
                <td cwTableCell align="end">{{ space.files }}</td>
                <td cwTableCell align="end">{{ space.share }}</td>
              </tr>
            }
          </tbody>
        </table>
      </cw-table-container>`,
  }),
};

/** Empty: one row spanning the columns. */
export const Empty: Story = {
  render: () => ({
    template: `
      <cw-table-container class="max-w-md">
        <table cwTable aria-label="Time spent, week 47">
          <thead cwTableHeader>
            <tr cwTableRow>
              <th cwTableHead>Person</th>
              <th cwTableHead>Date</th>
              <th cwTableHead align="end">Duration</th>
            </tr>
          </thead>
          <tbody cwTableBody>
            <tr cwTableRow><td cwTableEmpty colspan="3">No time logged this week.</td></tr>
          </tbody>
        </table>
      </cw-table-container>`,
  }),
};

/** Loading: three skeleton rows at the geometry of the cells, `aria-busy` on the table. */
export const Loading: Story = {
  render: () => ({
    props: { rows: [0, 1, 2] },
    template: `
      <cw-table-container class="max-w-xl">
        <table cwTable aria-label="Time spent" aria-busy="true">
          <thead cwTableHeader>
            <tr cwTableRow>
              <th cwTableHead>Person</th>
              <th cwTableHead>Date</th>
              <th cwTableHead>Note</th>
              <th cwTableHead align="end">Duration</th>
            </tr>
          </thead>
          <tbody cwTableBody>
            @for (row of rows; track row) {
              <tr cwTableRow>
                <td cwTableCell><span class="block h-3.5 w-[60%] animate-pulse rounded-md bg-secondary motion-reduce:animate-none" aria-hidden="true"></span></td>
                <td cwTableCell><span class="block h-3.5 w-[70%] animate-pulse rounded-md bg-secondary motion-reduce:animate-none" aria-hidden="true"></span></td>
                <td cwTableCell><span class="block h-3.5 w-[50%] animate-pulse rounded-md bg-secondary motion-reduce:animate-none" aria-hidden="true"></span></td>
                <td cwTableCell align="end"><span class="ml-auto block h-3.5 w-10 animate-pulse rounded-md bg-secondary motion-reduce:animate-none" aria-hidden="true"></span></td>
              </tr>
            }
          </tbody>
        </table>
      </cw-table-container>`,
  }),
};

/** A table wider than its frame: the frame scrolls and takes the focus for ← and →. */
export const Overflow: Story = {
  render: () => ({
    props: { spaces },
    template: `
      <cw-table-container class="max-w-60">
        <table cwTable size="sm" aria-label="Storage by space, detail">
          <thead cwTableHeader>
            <tr cwTableRow>
              <th cwTableHead>Space</th>
              <th cwTableHead align="end">Tasks</th>
              <th cwTableHead align="end">Attachments</th>
              <th cwTableHead align="end">Share</th>
            </tr>
          </thead>
          <tbody cwTableBody>
            @for (space of spaces; track space.name) {
              <tr cwTableRow>
                <td cwTableCell class="whitespace-nowrap">{{ space.name }}</td>
                <td cwTableCell align="end" class="whitespace-nowrap">{{ space.tasks }}</td>
                <td cwTableCell align="end" class="whitespace-nowrap">{{ space.files }}</td>
                <td cwTableCell align="end" class="whitespace-nowrap">{{ space.share }}</td>
              </tr>
            }
          </tbody>
        </table>
      </cw-table-container>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const frame: Element | null = light(canvasElement).querySelector('cw-table-container');
    await userEvent.tab();
    await expect(frame).toHaveFocus();
  },
};
