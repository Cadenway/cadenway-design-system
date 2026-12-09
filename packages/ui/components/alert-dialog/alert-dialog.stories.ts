import { signal, type WritableSignal } from '@angular/core';
import { CwButton } from '@cadenway/ui/components/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArchiveBold,
  phosphorTrashBold,
  phosphorWarningCircleBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAlertDialogAction } from './alert-dialog-action/alert-dialog-action.directive';
import { CwAlertDialogCancel } from './alert-dialog-cancel/alert-dialog-cancel.directive';
import { CwAlertDialogDescription } from './alert-dialog-description/alert-dialog-description.directive';
import { CwAlertDialogMedia } from './alert-dialog-media/alert-dialog-media.component';
import { CwAlertDialogTitle } from './alert-dialog-title/alert-dialog-title.directive';
import { CwAlertDialogTrigger } from './alert-dialog-trigger/alert-dialog-trigger.directive';
import { CwAlertDialog } from './alert-dialog.component';

/**
 * Constant meta
 *
 * @description
 * Alert Dialog, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. The open dialog renders in a CDK overlay on the page body, outside the theme scopes: the
 * visual states are static renderings of the preview (the dialog in a framed page), the interactive
 * stories open the real dialog in their play function and close it again. Copy from the mockup
 * (`App.dc.html`) and the sheet.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/AlertDialog',
  decorators: [
    moduleMetadata({
      imports: [
        CwAlertDialog,
        CwAlertDialogAction,
        CwAlertDialogCancel,
        CwAlertDialogDescription,
        CwAlertDialogMedia,
        CwAlertDialogTitle,
        CwAlertDialogTrigger,
        CwButton,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({ phosphorArchiveBold, phosphorTrashBold, phosphorWarningCircleBold }),
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for alert dialog examples.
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
 * Function closed
 *
 * @description
 * Waits until the alert dialog is removed.
 *
 * @param {number} [timeout] - Maximum wait in milliseconds; defaults to 1000.
 *
 * @returns {Promise<void>} Completion once the alert dialog is absent.
 */
async function closed(timeout: number = 1000): Promise<void> {
  await waitFor(() => expect(document.body.querySelector('[role="alertdialog"]')).toBeNull(), {
    timeout,
  });
}

// A framed page under the backdrop, from the preview.
/**
 * Function frame
 *
 * @description
 * Renders the static dialog preview frame.
 *
 * @param {string} window - Dialog markup displayed inside the framed preview.
 *
 * @returns {string} Markup for the page and dialog preview.
 */
function frame(window: string): string {
  return `
    <div class="relative isolate h-[200px] w-full max-w-xl overflow-hidden rounded-lg border bg-background">
      <div class="h-full w-36 space-y-2.5 border-r p-3" aria-hidden="true">
        <div class="h-2.5 w-16 rounded-full bg-secondary"></div>
        <div class="h-2 w-24 rounded-full bg-secondary"></div>
      </div>
      <div class="absolute inset-0 bg-black/30 dark:bg-black/60" aria-hidden="true"></div>
      <div class="absolute top-1/2 left-1/2 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-popover p-6 text-popover-foreground shadow-xl">
        ${window}
      </div>
    </div>`;
}

/** `destructive`: the action is a `destructive` button with the trash icon; focus starts on Cancel. */
export const Destructive: Story = {
  render: () => ({
    template: frame(`
      <div class="flex flex-col gap-2">
        <h2 cwAlertDialogTitle>Delete the “Backlog” list?</h2>
        <p cwAlertDialogDescription>Its 64 tasks, their subtasks and their comments will be permanently deleted.</p>
      </div>
      <div class="flex justify-end gap-2">
        <button cwButton variant="outline">Cancel</button>
        <button cwButton variant="destructive"><ng-icon name="phosphorTrashBold" /> Delete list</button>
      </div>`),
  }),
};

/** `default`: a heavy but reversible action, in ink. */
export const Default: Story = {
  render: () => ({
    template: frame(`
      <div class="flex flex-col gap-2">
        <h2 cwAlertDialogTitle>Archive sprint 13?</h2>
        <p cwAlertDialogDescription>Its 4 unfinished tasks will move to sprint 14. The archived sprint stays available.</p>
      </div>
      <div class="flex justify-end gap-2">
        <button cwButton variant="outline">Cancel</button>
        <button cwButton><ng-icon name="phosphorArchiveBold" /> Archive sprint</button>
      </div>`),
  }),
};

/** The action's states: rest, disabled until the name is typed, running (`pending`). */
export const ActionStates: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <button cwButton variant="destructive"><ng-icon name="phosphorTrashBold" /> Delete</button>
        <button cwButton variant="destructive" disabled><ng-icon name="phosphorTrashBold" /> Delete</button>
        <button cwButton variant="destructive" loading><ng-icon name="phosphorTrashBold" /> Deleting…</button>
      </div>`,
  }),
};

/** A long account name wraps inside the confirmation; the field and the actions stay reachable. */
export const LongAccountName: Story = {
  render: () => ({
    props: { name: 'W'.repeat(200) },
    template: `
      <button cwButton variant="outline" [cwAlertDialogTrigger]="remove">Delete account</button>
      <cw-alert-dialog #remove variant="destructive" [confirmText]="name" confirmLabel="Type “{text}” to confirm.">
        <h2 cwAlertDialogTitle>Delete the account of {{ name }}?</h2>
        <p cwAlertDialogDescription>You will leave your organization.</p>
        <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
        <button cwButton variant="destructive" cwAlertDialogAction>Permanently delete the account of {{ name }}</button>
      </cw-alert-dialog>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Delete account',
    });
    await userEvent.click(trigger);
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog');
    const field: HTMLElement = within(dialog).getByRole('textbox');
    const cancel: HTMLElement = within(dialog).getByRole('button', { name: 'Cancel' });
    const action: HTMLElement = within(dialog).getByRole('button', {
      name: /^Permanently delete the account/,
    });
    await waitFor(() => expect(field).toHaveFocus());
    await expect(dialog.scrollWidth).toBe(dialog.clientWidth);
    const bounds: DOMRect = dialog.getBoundingClientRect();
    for (const element of [within(dialog).getByRole('heading'), field, cancel, action]) {
      const rect: DOMRect = element.getBoundingClientRect();
      await expect(rect.left).toBeGreaterThanOrEqual(bounds.left);
      await expect(rect.right).toBeLessThanOrEqual(bounds.right);
    }
    const label: Range = document.createRange();
    label.selectNodeContents(action);
    const text: DOMRect = label.getBoundingClientRect();
    const button: DOMRect = action.getBoundingClientRect();
    await expect(text.left).toBeGreaterThanOrEqual(button.left);
    await expect(text.right).toBeLessThanOrEqual(button.right);
    await expect(text.top).toBeGreaterThanOrEqual(button.top);
    await expect(text.bottom).toBeLessThanOrEqual(button.bottom);
    await expect(action).toHaveAttribute('aria-disabled', 'true');
    await userEvent.paste('W'.repeat(200));
    await expect(action).not.toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    await expect(cancel).toHaveFocus();
    await userEvent.tab();
    await expect(action).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(trigger).toHaveFocus();
  },
};

/** Keyboard: focus on Cancel at opening, Escape cancels and gives the focus back to the trigger. */
export const Keyboard: Story = {
  render: () => ({
    template: `
      <button cwButton variant="outline" [cwAlertDialogTrigger]="remove">Delete list</button>
      <cw-alert-dialog #remove variant="destructive">
        <h2 cwAlertDialogTitle>Delete the “Backlog” list?</h2>
        <p cwAlertDialogDescription>Its 64 tasks, their subtasks and their comments will be permanently deleted.</p>
        <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
        <button cwButton variant="destructive" cwAlertDialogAction><ng-icon name="phosphorTrashBold" /> Delete list</button>
      </cw-alert-dialog>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Delete list',
    });
    await userEvent.click(trigger);
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog', {
      name: 'Delete the “Backlog” list?',
    });
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus(),
    );

    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveFocus();
  },
};

/** `sm`: centered, the `warning-circle` media above the title, the two buttons side by side. */
export const SmallWithMedia: Story = {
  render: () => ({
    template: `
      <button cwButton variant="outline" [cwAlertDialogTrigger]="leave">Remove Samuel Roux</button>
      <cw-alert-dialog #leave variant="destructive" size="sm">
        <cw-alert-dialog-media><ng-icon name="phosphorWarningCircleBold" /></cw-alert-dialog-media>
        <h2 cwAlertDialogTitle>Remove Samuel Roux?</h2>
        <p cwAlertDialogDescription>He loses access to the Product space. His 6 tasks stay assigned.</p>
        <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
        <button cwButton variant="destructive" cwAlertDialogAction>Remove</button>
      </cw-alert-dialog>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.click(
      within(light(canvasElement)).getByRole('button', { name: 'Remove Samuel Roux' }),
    );
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog', {
      name: 'Remove Samuel Roux?',
    });
    await expect(dialog.firstElementChild).toHaveAttribute('data-size', 'sm');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    await closed();
  },
};

/**
 * Typed confirmation (`confirmText`): the action stays disabled until “Marketing” is typed;
 * Enter in the field then confirms. The spaces concerned are listed, eight then “+ n more”.
 */
export const ConfirmText: Story = {
  render: () => ({
    props: {
      lists: [
        'Campaigns',
        'Content',
        'Events',
        'Partnerships',
        'Press',
        'Social media',
        'Trade shows',
        'Website',
        'Newsletters',
        'Videos',
      ],
    },
    template: `
      <button cwButton variant="outline" [cwAlertDialogTrigger]="space">Delete space</button>
      <cw-alert-dialog #space variant="destructive" confirmText="Marketing" [items]="lists">
        <h2 cwAlertDialogTitle>Delete the “Marketing” space?</h2>
        <p cwAlertDialogDescription>Its 10 lists and 32 tasks will be permanently deleted.</p>
        <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
        <button cwButton variant="destructive" cwAlertDialogAction><ng-icon name="phosphorTrashBold" /> Delete space</button>
      </cw-alert-dialog>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.click(
      within(light(canvasElement)).getByRole('button', { name: 'Delete space' }),
    );
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog', {
      name: 'Delete the “Marketing” space?',
    });
    await expect(within(dialog).getByText('+ 2 more')).toBeInTheDocument();
    const field: HTMLElement = within(dialog).getByRole('textbox', {
      name: 'To confirm, type Marketing',
    });
    const action: HTMLElement = within(dialog).getByRole('button', { name: 'Delete space' });
    await waitFor(() => expect(field).toHaveFocus());
    await expect(action).toHaveAttribute('aria-disabled', 'true');

    await userEvent.type(field, 'Market');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(field, 'ing');
    await expect(action).not.toHaveAttribute('aria-disabled');
    await userEvent.keyboard('{Enter}');
    await closed();
  },
};

/** Running action (`pending`): spinner and participle label, Cancel and Escape blocked. */
export const Pending: Story = {
  render: () => {
    const pending: WritableSignal<boolean> = signal(false);
    // The consumer's deletion: pending for a moment, then it closes the dialog itself.
    const remove: (dialog: CwAlertDialog) => void = (dialog: CwAlertDialog): void => {
      pending.set(true);
      setTimeout(() => {
        pending.set(false);
        dialog.close();
      }, 800);
    };
    return {
      props: { pending, remove },
      template: `
        <button cwButton variant="outline" [cwAlertDialogTrigger]="automation">Delete automation</button>
        <cw-alert-dialog #automation variant="destructive" [pending]="pending()" (confirm)="remove(automation)">
          <h2 cwAlertDialogTitle>Delete the automation?</h2>
          <p cwAlertDialogDescription>It will no longer run on new tasks.</p>
          <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
          <button cwButton variant="destructive" cwAlertDialogAction [loading]="pending()">
            <ng-icon name="phosphorTrashBold" /> {{ pending() ? 'Deleting…' : 'Delete' }}
          </button>
        </cw-alert-dialog>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.click(
      within(light(canvasElement)).getByRole('button', { name: 'Delete automation' }),
    );
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(dialog.firstElementChild).toHaveAttribute('aria-busy', 'true'));

    await userEvent.keyboard('{Escape}');
    await expect(within(document.body).getByRole('alertdialog')).toBeInTheDocument();
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await closed(3000);
  },
};

/**
 * Organization deletion (`Organisation.dc.html` lines 703-710): the name sits inside the label
 * (`{text}` in `confirmLabel`) and the focus starts on Cancel (`initialFocus="cancel"`).
 */
export const NameInsideLabel: Story = {
  render: () => ({
    template: `
      <button cwButton variant="outline" [cwAlertDialogTrigger]="organization">Delete organization</button>
      <cw-alert-dialog
        #organization
        variant="destructive"
        confirmText="Atelier Nord"
        confirmLabel="Type “{text}” to confirm"
        initialFocus="cancel"
      >
        <h2 cwAlertDialogTitle>Delete Atelier Nord?</h2>
        <p cwAlertDialogDescription>16 members and 2 guests will lose access to 6 spaces and 1,284 tasks. It can be restored for 30 days, then it is permanently deleted.</p>
        <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
        <button cwButton variant="destructive" cwAlertDialogAction><ng-icon name="phosphorTrashBold" /> Delete organization</button>
      </cw-alert-dialog>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.click(
      within(light(canvasElement)).getByRole('button', { name: 'Delete organization' }),
    );
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog', {
      name: 'Delete Atelier Nord?',
    });
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus(),
    );
    await expect(
      within(dialog).getByRole('textbox', { name: 'Type “Atelier Nord” to confirm' }),
    ).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};

/**
 * Refused action (`closeOnConfirm` false): the consumer's action is refused at once, so the dialog
 * stays open with the action available again; the consumer closes it only on success.
 */
export const RefusedAction: Story = {
  render: () => {
    const pending: WritableSignal<boolean> = signal(false);
    const refused: WritableSignal<boolean> = signal(false);
    const remove: () => void = (): void => {
      pending.set(true);
      pending.set(false);
      refused.set(true);
    };
    return {
      props: { pending, refused, remove },
      template: `
        <button cwButton variant="outline" [cwAlertDialogTrigger]="token">Revoke token</button>
        <cw-alert-dialog #token variant="destructive" [closeOnConfirm]="false" [pending]="pending()" (confirm)="remove()">
          <h2 cwAlertDialogTitle>Revoke the “CI” token?</h2>
          <p cwAlertDialogDescription>The integrations that use it will stop working.</p>
          @if (refused()) {
            <p class="text-sm text-destructive" role="alert">The token could not be revoked.</p>
          }
          <button cwButton variant="outline" cwAlertDialogCancel>Cancel</button>
          <button cwButton variant="destructive" cwAlertDialogAction [loading]="pending()">Revoke</button>
        </cw-alert-dialog>`,
    };
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.click(
      within(light(canvasElement)).getByRole('button', { name: 'Revoke token' }),
    );
    const dialog: HTMLElement = await within(document.body).findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Revoke' }));
    await expect(await within(dialog).findByRole('alert')).toBeInTheDocument();
    await expect(within(document.body).getByRole('alertdialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};
