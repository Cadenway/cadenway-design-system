import { inject, provideAppInitializer } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import { provideIcons } from '@ng-icons/core';
import {
  phosphorArchiveBold,
  phosphorArrowBendUpRightBold,
  phosphorLinkSimpleBold,
  phosphorTrashBold,
  phosphorWifiSlashBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwToastItem } from './toast-item/toast-item.component';
import { CwToastService } from './toast.service';
import type { CwToast } from './toast.types';
import { CwToaster } from './toaster/toaster.component';

// The service of the story's application, captured at bootstrap: the props call it from the
// template (a render function runs outside any injection context).
/**
 * Constant toasts
 *
 * @description
 * Holds the story application's service after bootstrap for template callbacks.
 *
 * @type {CwToastService | undefined}
 */
let toasts: CwToastService | undefined;

/**
 * Function service
 *
 * @description
 * Retrieves the service captured during the story application's initialization.
 *
 * @returns {CwToastService} Initialized toast service.
 */
function service(): CwToastService {
  if (!toasts) throw new Error('CwToastService not ready');
  return toasts;
}

/**
 * Constant meta
 *
 * @description
 * Configures toast stories and captures the service at application bootstrap. Static tones and
 * interactive stacks cover the light and dark themes from the design system sheet.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Toast',
  decorators: [
    moduleMetadata({ imports: [CwButton, CwToastItem, CwToaster] }),
    applicationConfig({
      providers: [
        // The icons the examples name, as an application registers them with provideCadenwayIcons().
        provideIcons({
          phosphorArchiveBold,
          phosphorArrowBendUpRightBold,
          phosphorLinkSimpleBold,
          phosphorTrashBold,
          phosphorWifiSlashBold,
        }),
        provideAppInitializer(() => {
          toasts = inject(CwToastService);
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
 * Defines the Storybook object used by the toast examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Locates the light theme section rendered within the story canvas.
 *
 * @param {HTMLElement} canvasElement - Root element of the story canvas.
 * @returns {HTMLElement} Light theme section.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

// The toasts of a region: `role="status"`, and `role="alert"` for an error.
/**
 * Function live
 *
 * @description
 * Collects status and alert notifications within a toaster region.
 *
 * @param {HTMLElement} region - Toaster region to inspect.
 * @returns {HTMLElement[]} Notifications exposed through live roles.
 */
function live(region: HTMLElement): HTMLElement[] {
  const scope: { queryAllByRole: (role: string) => HTMLElement[] } = within(region);
  return [...scope.queryAllByRole('status'), ...scope.queryAllByRole('alert')];
}

/**
 * Function toast
 *
 * @description
 * Creates a static toast record for visual examples.
 *
 * @param {string} id - Identifier of the example toast.
 * @param {CwToast['tone']} tone - Visual tone of the example.
 * @param {string} title - Primary notification text.
 * @param {string} description - Optional text beneath the title.
 * @returns {CwToast} Open toast record without a close button.
 */
function toast(id: string, tone: CwToast['tone'], title: string, description?: string): CwToast {
  return {
    id,
    tone,
    title,
    closable: false,
    state: 'open',
    ...(description ? { description } : {}),
  };
}

/**
 * Function expectIconTones
 *
 * @description
 * Checks the color that reaches each symbol against its semantic token in both rendered themes.
 * Reading the symbol catches a cascade override that the wrapper's class alone would miss.
 *
 * @param {HTMLElement} canvasElement - Root element of the story canvas.
 * @param {number} count - Number of example toasts per theme.
 * @returns {Promise<void>} Completion of the icon checks.
 */
async function expectIconTones(canvasElement: HTMLElement, count: number): Promise<void> {
  const tokens: Record<string, string> = {
    default: '--muted-foreground',
    success: '--jade',
    info: '--primary',
    warning: '--balise',
    error: '--destructive',
    loading: '--primary',
  };
  for (const theme of ['light', 'dark']) {
    const items: NodeListOf<HTMLElement> = canvasElement.querySelectorAll<HTMLElement>(
      `[data-theme="${theme}"] cw-toast-item`,
    );
    await expect(items).toHaveLength(count);
    for (const item of items) {
      const tone: string = item.dataset['tone'] ?? '';
      const token: string | undefined = tokens[tone];
      const icon: Element | null = item.querySelector('ng-icon, svg');
      if (!token || !icon) throw new Error(`Missing icon or token for toast tone ${tone}`);

      const probe: HTMLElement = item.ownerDocument.createElement('span');
      probe.style.color = `var(${token})`;
      item.appendChild(probe);
      const expected: string = getComputedStyle(probe).color;
      probe.remove();
      const painted: string = getComputedStyle(icon).color;
      await expect(painted).toBe(expected);
      await expect(painted).not.toBe(getComputedStyle(item).color);
    }
  }
}

// Both themes side by side, each with its own toaster; the dark one answers F9 so F8 stays light's.
/**
 * Function themes
 *
 * @description
 * Builds the two themed story sections with separate toaster hotkeys.
 *
 * @param {string} content - Markup displayed in the light section.
 * @param {string} toaster - Optional attributes applied to both toasters.
 * @returns {string} Angular template for both themes.
 */
function themes(content: string, toaster: string = ''): string {
  return `
    <div class="grid gap-4 lg:grid-cols-2">
      <div data-theme="light" class="flex min-h-48 min-w-0 flex-col items-start gap-4 rounded-xl bg-background p-6 text-foreground">
        ${content}
        <cw-toaster ${toaster} />
      </div>
      <div data-theme="dark" class="flex min-h-48 min-w-0 flex-col items-start gap-4 rounded-xl bg-background p-6 text-foreground">
        <cw-toaster position="bottom-left" hotkey="F9" ariaLabel="Notifications, dark theme (F9)" ${toaster} />
      </div>
    </div>`;
}

/** The six tones, without and with a description; the error is `role="alert"`. */
export const Tones: Story = {
  render: () => ({
    props: {
      toasts: [
        toast('t1', 'default', 'Link copied'),
        toast('t2', 'success', 'Task archived', 'CAD-466 · Docker installation guide'),
        toast('t3', 'info', 'Sync resumed', 'All changes are saved.'),
        toast('t4', 'warning', 'Unstable connection', 'Changes are queued.'),
        toast('t5', 'error', 'Could not save', 'Connection lost. Retrying in 10 s.'),
        toast('t6', 'loading', 'Importing 48 tasks…', 'Product space · export-trello.json'),
      ],
    },
    template: `
      <ol class="grid w-full max-w-[356px] gap-3">
        @for (item of toasts; track item.id) {
          <li><cw-toast-item [toast]="item" /></li>
        }
      </ol>`,
  }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => expectIconTones(canvasElement, 6),
};

/**
 * The icon a toast names, drawn in its tone's color instead of the tone's icon: the neutral
 * actions (“Task deleted”, “Moved to Archive”, “Link copied”) and an error.
 */
export const CustomIcons: Story = {
  render: () => ({
    props: {
      toasts: [
        {
          ...toast('i1', 'default', 'CAD-466 deleted', 'Kept in the trash for 30 days.'),
          icon: 'phosphorTrashBold',
          action: { label: 'Undo', run: () => undefined },
        },
        {
          ...toast('i2', 'default', 'CAD-466 archived', 'Find it in the Archive.'),
          icon: 'phosphorArchiveBold',
        },
        { ...toast('i3', 'default', 'List link copied'), icon: 'phosphorLinkSimpleBold' },
        {
          ...toast('i4', 'default', 'CAD-466 moved', 'To Sprint 14.'),
          icon: 'phosphorArrowBendUpRightBold',
        },
        {
          ...toast('i5', 'error', 'Offline', 'Changes are queued.'),
          icon: 'phosphorWifiSlashBold',
        },
      ],
    },
    template: `
      <ol class="grid w-full max-w-[356px] gap-3">
        @for (item of toasts; track item.id) {
          <li><cw-toast-item [toast]="item" /></li>
        }
      </ol>`,
  }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => expectIconTones(canvasElement, 5),
};

/** With the action (“Undo”, “Retry”) and the close button. */
export const ActionAndClose: Story = {
  render: () => ({
    props: {
      undo: {
        ...toast('a1', 'success', 'Task moved to Done', 'CAD-466 · Docker installation guide'),
        action: { label: 'Undo', run: () => undefined },
      },
      retry: {
        ...toast('a2', 'error', 'Import interrupted', '2 unreadable lines in the file.'),
        action: { label: 'Retry', run: () => undefined },
        closable: true,
      },
    },
    template: `
      <ol class="grid w-full max-w-[356px] gap-3">
        <li><cw-toast-item [toast]="undo" /></li>
        <li><cw-toast-item [toast]="retry" /></li>
      </ol>`,
  }),
};

/**
 * Folded stack: five toasts, the three newest shown (−8 px and 96 % per rank), “+2”; hovering
 * the region unfolds it (“+2 older”) and pauses the durations.
 */
export const Stack: Story = {
  parameters: { themes: false },
  render: () => {
    return {
      props: {
        fill: () => {
          service().success('Task moved to Done', {
            description: 'CAD-466 · Docker installation guide',
          });
          service().info('Sync resumed');
          service().success('Task archived', { description: 'CAD-470 · Review the filters' });
          service().error('Import interrupted', {
            description: '2 unreadable lines in the file.',
            action: { label: 'Retry', run: () => undefined },
          });
          service().loading('Exporting 120 tasks…', { description: 'Product space · CSV' });
        },
        clear: () => {
          service().dismiss();
        },
      },
      template: themes(`
        <div class="flex gap-2">
          <button cwButton variant="outline" (click)="fill()">Show five toasts</button>
          <button cwButton variant="ghost" (click)="clear()">Close all</button>
        </div>`),
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    await userEvent.click(scope.getByRole('button', { name: 'Show five toasts' }));
    const region: HTMLElement = scope.getByRole('region', { name: 'Notifications (F8)' });
    await waitFor(() => expect(live(region)).toHaveLength(3));
    await expect(region).toHaveTextContent('+2');

    await userEvent.hover(region);
    await waitFor(() => expect(region).toHaveAttribute('data-expanded'));
    await expect(region).toHaveTextContent('+2 older');

    await userEvent.unhover(region);
    await userEvent.click(scope.getByRole('button', { name: 'Close all' }));
    await waitFor(() => expect(live(region)).toHaveLength(0));
  },
};

/** “Undo” runs the undo and closes the toast; “Open” opens the restored task. */
export const UndoAndOpen: Story = {
  parameters: { themes: false },
  render: () => {
    return {
      props: {
        move() {
          service().success('Task moved to Done', {
            description: 'CAD-466 · Docker installation guide',
            undo: () => {
              service().show('Move undone');
            },
          });
        },
        restore() {
          service().success('CAD-482 restored', {
            description: 'Back in its list.',
            action: { label: 'Open', run: () => undefined },
          });
        },
      },
      template: themes(`
        <div class="flex gap-2">
          <button cwButton variant="outline" (click)="move()">Move to Done</button>
          <button cwButton variant="outline" (click)="restore()">Restore CAD-482</button>
        </div>`),
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    await userEvent.click(scope.getByRole('button', { name: 'Move to Done' }));
    const region: HTMLElement = scope.getByRole('region', { name: 'Notifications (F8)' });
    await userEvent.click(await within(region).findByRole('button', { name: 'Undo' }));

    await waitFor(() => expect(region).toHaveTextContent('Move undone'));
    // The undone toast is hidden at once and leaves the page after its exit animation.
    await waitFor(() => expect(region).not.toHaveTextContent('Task moved to Done'));
    await userEvent.click(scope.getByRole('button', { name: 'Restore CAD-482' }));
    await userEvent.click(await within(region).findByRole('button', { name: 'Open' }));
    await waitFor(() => expect(region).not.toHaveTextContent('CAD-482 restored'));
  },
};

/** F8 moves the focus into the region; Tab reaches the action; Escape closes the toast and returns. */
export const Keyboard: Story = {
  parameters: { themes: false },
  render: () => {
    return {
      props: {
        fail: () => {
          service().error('Could not save', {
            description: 'Connection lost. Retrying in 10 s.',
            action: { label: 'Retry', run: () => undefined },
          });
        },
      },
      template: themes(`<button cwButton variant="outline" (click)="fail()">Save</button>`),
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const save: HTMLElement = scope.getByRole('button', { name: 'Save' });
    await userEvent.click(save);
    const region: HTMLElement = scope.getByRole('region', { name: 'Notifications (F8)' });
    await within(region).findByRole('alert');

    await userEvent.keyboard('{F8}');
    await expect(region).toHaveFocus();
    await userEvent.tab();
    await expect(within(region).getByRole('button', { name: 'Retry' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(within(region).queryByRole('alert')).toBeNull());
    await expect(save).toHaveFocus();
  },
};
