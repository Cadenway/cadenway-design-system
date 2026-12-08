import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import { CwContextMenuTriggerFor } from '@cadenway/ui/components/context-menu';
import { provideCwPhoneSheets } from '@cadenway/ui/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorArchiveBold,
  phosphorArrowRightBold,
  phosphorCircleHalfBold,
  phosphorCopyBold,
  phosphorDesktopBold,
  phosphorDotsThreeBold,
  phosphorFolderSimpleBold,
  phosphorGearBold,
  phosphorKeyboardBold,
  phosphorListBulletsBold,
  phosphorMoonBold,
  phosphorPencilSimpleBold,
  phosphorSignOutBold,
  phosphorSlidersHorizontalBold,
  phosphorSunBold,
  phosphorTrashBold,
  phosphorUserBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { CwMenuGroup } from './menu-group/menu-group.component';
import { CwMenuItemCheckbox } from './menu-item-checkbox/menu-item-checkbox.component';
import { CwMenuItemRadio } from './menu-item-radio/menu-item-radio.component';
import { CwMenuItemValue } from './menu-item-value/menu-item-value.component';
import { CwMenuItem } from './menu-item/menu-item.component';
import { CwMenuLabel } from './menu-label/menu-label.component';
import { CwMenuRadioGroup } from './menu-radio-group/menu-radio-group.component';
import { CwMenuSeparator } from './menu-separator/menu-separator.component';
import { CwMenuShortcut } from './menu-shortcut/menu-shortcut.component';
import { CwMenuTriggerFor } from './menu-trigger-for/menu-trigger-for.directive';
import { CwMenu } from './menu.component';

/**
 * Constant meta
 *
 * @description
 * Menu examples in light and dark themes from the design system sheet. The
 * visual states render `inline` panels, as the sheet's preview does; the open, keyboard and
 * submenu paths open the real overlay, attached to the body. Copy from the mockup (`App.dc.html`).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Menu',
  decorators: [
    moduleMetadata({
      imports: [
        CwMenu,
        CwMenuTriggerFor,
        CwContextMenuTriggerFor,
        CwMenuItem,
        CwMenuItemCheckbox,
        CwMenuItemRadio,
        CwMenuItemValue,
        CwMenuRadioGroup,
        CwMenuGroup,
        CwMenuLabel,
        CwMenuSeparator,
        CwMenuShortcut,
        CwButton,
        CwAvatar,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorArchiveBold,
          phosphorArrowRightBold,
          phosphorCircleHalfBold,
          phosphorCopyBold,
          phosphorDesktopBold,
          phosphorDotsThreeBold,
          phosphorFolderSimpleBold,
          phosphorGearBold,
          phosphorKeyboardBold,
          phosphorListBulletsBold,
          phosphorMoonBold,
          phosphorPencilSimpleBold,
          phosphorSignOutBold,
          phosphorSlidersHorizontalBold,
          phosphorSunBold,
          phosphorTrashBold,
          phosphorUserBold,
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
 * Storybook configuration for menu examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Finds the light theme section of the story canvas.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @returns {HTMLElement} Light theme section.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Function settled
 *
 * @description
 * Waits for the entrance animations of a panel and its items, whose transforms would skew a
 * measured rectangle. A paused animation never finishes, so only running ones are awaited: a
 * story failing earlier in the run must not leave the next ones waiting until their timeout.
 *
 * @param {HTMLElement} panel - Open menu panel.
 * @returns {Promise<void>} Resolves once every running animation has finished.
 */
async function settled(panel: HTMLElement): Promise<void> {
  await Promise.allSettled(
    panel
      .getAnimations({ subtree: true })
      .filter((animation: Animation) => animation.playState === 'running')
      .map((animation: Animation) => animation.finished),
  );
}

/**
 * Function openByKeyboard
 *
 * @description
 * Opens the menu of a trigger with ↓, as a keyboard user does, and returns its settled panel.
 *
 * @param {HTMLElement} trigger - Menu trigger in the light theme.
 * @param {string} name - Accessible name of the panel.
 * @returns {Promise<HTMLElement>} Open panel once its entrance has finished.
 */
async function openByKeyboard(trigger: HTMLElement, name: string): Promise<HTMLElement> {
  trigger.focus();
  await userEvent.keyboard('{ArrowDown}');
  const panel: HTMLElement = await within(document.body).findByRole('menu', { name });
  await settled(panel);
  return panel;
}

/**
 * Constant SPRINTS
 *
 * @description
 * Forty destinations, taller than the 900 px test viewport, for the room-cap stories.
 *
 * @type {readonly string[]}
 */
const SPRINTS: readonly string[] = Array.from(
  { length: 40 },
  (_, index: number) => `Sprint ${String(index + 1)}`,
);

/* The task actions of the mockup's `…` button, with their submenus (closed in the static view). */
/**
 * Constant ACTIONS
 *
 * @description
 * Task action menu markup used by the stories.
 *
 * @type {string}
 */
const ACTIONS: string = `
  <cw-menu-label><span class="font-mono">CAD-482</span></cw-menu-label>
  <button cwMenuItem aria-keyshortcuts="Enter"><ng-icon name="phosphorArrowRightBold" /> Ouvrir <cw-menu-shortcut>Entrée</cw-menu-shortcut></button>
  <button cwMenuItem aria-keyshortcuts="F2"><ng-icon name="phosphorPencilSimpleBold" /> Renommer <cw-menu-shortcut>F2</cw-menu-shortcut></button>
  <button cwMenuItem aria-keyshortcuts="Control+D"><ng-icon name="phosphorCopyBold" /> Dupliquer <cw-menu-shortcut>Ctrl D</cw-menu-shortcut></button>
  <cw-menu-separator />
  <button cwMenuItem [cwMenuTriggerFor]="move"><ng-icon name="phosphorFolderSimpleBold" /> Déplacer vers…</button>
  <button cwMenuItem [cwMenuTriggerFor]="status"><ng-icon name="phosphorCircleHalfBold" /> Changer le statut</button>
  <button cwMenuItem disabled><ng-icon name="phosphorArchiveBold" /> Archiver</button>
  <cw-menu-separator />
  <button cwMenuItem variant="destructive" aria-keyshortcuts="Delete"><ng-icon name="phosphorTrashBold" /> Supprimer <cw-menu-shortcut>Suppr</cw-menu-shortcut></button>`;

/**
 * Constant MOVE
 *
 * @description
 * Move-to submenu markup used by the stories.
 *
 * @type {string}
 */
const MOVE: string = `
  <cw-menu-label>Produit</cw-menu-label>
  <button cwMenuItem selected disabled><ng-icon name="phosphorListBulletsBold" /> Sprint 14</button>
  <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Backlog</button>
  <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Bugs</button>
  <cw-menu-separator />
  <cw-menu-label>Marketing</cw-menu-label>
  <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Lancement v2</button>`;

/**
 * Constant STATUS
 *
 * @description
 * Status submenu markup used by the stories.
 *
 * @type {string}
 */
const STATUS: string = `
  <button cwMenuItem>À faire</button>
  <button cwMenuItem>En cours</button>
  <button cwMenuItem>Terminé</button>`;

/** Actions: object label, icons and shortcuts, submenus, disabled, destructive last; next to it
 *  the "Déplacer vers" submenu with the current list checked on the right. */
export const Actions: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-1">
        <cw-menu inline ariaLabel="Actions de la tâche">${ACTIONS}</cw-menu>
        <cw-menu inline ariaLabel="Déplacer vers">${MOVE}</cw-menu>
      </div>
      <cw-menu #move>${MOVE}</cw-menu>
      <cw-menu #status>${STATUS}</cw-menu>`,
  }),
};

/** Options: checkbox items and a radio group, each choice carrying its check on the right after
 *  its label; ticking keeps the menu open. */
export const Options: Story = {
  render: () => ({
    props: { subtasks: true, labels: true, done: false, groupBy: 'statut' },
    template: `
      <cw-menu inline ariaLabel="Affichage">
        <cw-menu-group>
          <cw-menu-label>Afficher</cw-menu-label>
          <button cwMenuItemCheckbox [(checked)]="subtasks">Sous-tâches</button>
          <button cwMenuItemCheckbox [(checked)]="labels">Étiquettes</button>
          <button cwMenuItemCheckbox [(checked)]="done">Tâches terminées</button>
        </cw-menu-group>
        <cw-menu-separator />
        <cw-menu-radio-group [(value)]="groupBy">
          <cw-menu-label>Grouper par</cw-menu-label>
          <button cwMenuItemRadio value="statut">Statut</button>
          <button cwMenuItemRadio value="assigne">Assigné</button>
          <button cwMenuItemRadio value="priorite">Priorité</button>
          <button cwMenuItemRadio value="sprint" disabled>Sprint</button>
        </cw-menu-radio-group>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', { name: 'Affichage' });
    const done: HTMLElement = within(menu).getByRole('menuitemcheckbox', {
      name: 'Tâches terminées',
    });
    await userEvent.click(done);
    await expect(done).toHaveAttribute('aria-checked', 'true');
    const assignee: HTMLElement = within(menu).getByRole('menuitemradio', { name: 'Assigné' });
    await userEvent.click(assignee);
    await expect(assignee).toHaveAttribute('aria-checked', 'true');
    await expect(within(menu).getByRole('menuitemradio', { name: 'Statut' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  },
};

/** Current item with trailing text: each list shows its space on the right (`ml-auto`); the
 *  current list keeps its space aligned with the other rows and its check after it, at the edge. */
export const CurrentTrailing: Story = {
  render: () => ({
    template: `
      <cw-menu inline ariaLabel="Liste" minWidth="56">
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> <span class="truncate">Backlog</span> <span class="ml-auto pl-3 text-xs text-muted-foreground">Produit</span></button>
        <button cwMenuItem selected><ng-icon name="phosphorListBulletsBold" /> <span class="truncate">Sprint 14</span> <span class="ml-auto pl-3 text-xs text-muted-foreground">Produit</span></button>
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> <span class="truncate">Lancement v2</span> <span class="ml-auto pl-3 text-xs text-muted-foreground">Marketing</span></button>
        <button cwMenuItem aria-keyshortcuts="F2"><ng-icon name="phosphorPencilSimpleBold" /> Renommer <cw-menu-shortcut>F2</cw-menu-shortcut></button>
        <button cwMenuItem [cwMenuTriggerFor]="themes"><ng-icon name="phosphorMoonBold" /> Thème <cw-menu-item-value>Sombre</cw-menu-item-value></button>
      </cw-menu>
      <cw-menu #themes>
        <button cwMenuItem>Clair</button>
        <button cwMenuItem selected>Sombre</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', { name: 'Liste' });
    const rows: HTMLElement[] = within(menu).getAllByRole('menuitem');
    const trailing: number[] = rows.map((row: HTMLElement) =>
      Math.round(
        within(row)
          .getByText(/^(Produit|Marketing|F2|Sombre)$/)
          .getBoundingClientRect().right,
      ),
    );
    await expect(new Set(trailing).size).toBe(1);
    const current: HTMLElement = within(menu).getByRole('menuitem', { name: /Sprint 14/ });
    const check: Element | null = current.querySelector('ng-icon[name="phosphorCheckBold"]');
    if (!check) throw new Error('Check of the current item missing');
    await expect(Math.round(check.getBoundingClientRect().left)).toBeGreaterThan(trailing[0] ?? 0);
  },
};

/** Minimum width: `minWidth="56"` keeps a menu of short items at 224 px (mockup `App.dc.html`,
 *  the sort menu); the width still follows longer content up to `max-w-sm`. */
export const MinWidth: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-2">
        <cw-menu inline ariaLabel="Trier" minWidth="56">
          <button cwMenuItem selected>Statut</button>
          <button cwMenuItem>Priorité</button>
          <button cwMenuItem>Échéance</button>
        </cw-menu>
        <cw-menu inline ariaLabel="Trier, sans largeur minimale">
          <button cwMenuItem selected>Statut</button>
          <button cwMenuItem>Priorité</button>
          <button cwMenuItem>Échéance</button>
        </cw-menu>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', { name: 'Trier' });
    await expect(Math.round(menu.getBoundingClientRect().width)).toBe(224);
  },
};

/** Account: a grouped menu whose sign-out action enters at the capped stagger delay. */
export const Account: Story = {
  render: () => ({
    props: { theme: 'Clair' },
    template: `
      <cw-menu inline ariaLabel="Compte">
        <div class="flex items-center gap-2 px-2 py-1.5">
          <cw-avatar name="Léa Martin" />
          <div class="grid min-w-0 leading-tight">
            <span class="truncate text-sm font-medium">Léa Martin</span>
            <span class="truncate text-xs text-muted-foreground">lea.martin@atelier.fr</span>
          </div>
        </div>
        <button cwMenuItem>Définir un message de statut</button>
        <cw-menu-separator />
        <button cwMenuItem>Statut</button>
        <cw-menu-separator />
        <button cwMenuItem><ng-icon name="phosphorUserBold" /> Profil</button>
        <button cwMenuItem aria-keyshortcuts="Control+,"><ng-icon name="phosphorGearBold" /> Réglages <cw-menu-shortcut>Ctrl ,</cw-menu-shortcut></button>
        <button cwMenuItem>Notifications</button>
        <button cwMenuItem aria-keyshortcuts="?"><ng-icon name="phosphorKeyboardBold" /> Raccourcis clavier <cw-menu-shortcut>?</cw-menu-shortcut></button>
        <cw-menu-separator />
        <button cwMenuItem [cwMenuTriggerFor]="themes">
          <ng-icon name="phosphorMoonBold" /> Thème <cw-menu-item-value>{{ theme }}</cw-menu-item-value>
        </button>
        <cw-menu-separator />
        <button cwMenuItem><ng-icon name="phosphorSignOutBold" /> Se déconnecter</button>
      </cw-menu>
      <cw-menu #themes>
        <cw-menu-radio-group [(value)]="theme">
          <button cwMenuItemRadio value="Clair"><ng-icon name="phosphorSunBold" /> Clair</button>
          <button cwMenuItemRadio value="Sombre"><ng-icon name="phosphorMoonBold" /> Sombre</button>
          <button cwMenuItemRadio value="Système"><ng-icon name="phosphorDesktopBold" /> Système</button>
        </cw-menu-radio-group>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', { name: 'Compte' });
    const signOut: HTMLElement = within(menu).getByRole('menuitem', { name: 'Se déconnecter' });
    const motionReduced: boolean = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style: CSSStyleDeclaration = getComputedStyle(signOut);

    await expect(style.animationName).toBe(motionReduced ? 'none' : 'menu-item');
    await expect(style.animationDelay).toBe(motionReduced ? '0s' : '0.465s');
  },
};

/** The application's reduced-motion choice (`data-reduced-motion` on the root, no system setting):
 *  the staggered items show at once, so the twelfth item is visible as soon as the keyboard can
 *  reach it. */
export const ReducedMotionAttribute: Story = {
  render: () => ({
    props: { sprints: Array.from({ length: 12 }, (_: unknown, index: number) => index + 1) },
    template: `
      <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="sprintMenu">Déplacer vers</button>
      <cw-menu #sprintMenu>
        @for (sprint of sprints; track sprint) {
          <button cwMenuItem>Sprint {{ sprint }}</button>
        }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root: HTMLElement = document.documentElement;
    root.setAttribute('data-reduced-motion', '');
    try {
      const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
        name: 'Déplacer vers',
      });
      await userEvent.click(trigger);
      const menu: HTMLElement = await within(document.body).findByRole('menu');
      const last: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 12' });
      // The twelfth item's entrance ends within a millisecond of the opening, where full motion
      // waits 465 ms. Its timing is read rather than a number of frames, which a loaded machine
      // does not render on time.
      const entrance: Animation[] = last.getAnimations();
      for (const animation of entrance) {
        await expect(animation.effect?.getComputedTiming().endTime).toBeLessThan(1);
      }
      await Promise.all(entrance.map(async (animation: Animation) => animation.finished));

      await expect(getComputedStyle(last).opacity).toBe('1');
      await expect(getComputedStyle(last).animationDelay).toBe('0s');
      await userEvent.keyboard('{End}');
      await expect(last).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await expect(trigger).toHaveFocus();
    } finally {
      root.removeAttribute('data-reduced-motion');
    }
  },
};

/** The `…` button of a task row (`align="end"`): a click opens the menu, an action closes it and
 *  gives the focus back to the button. */
export const Dropdown: Story = {
  render: () => ({
    props: { last: '' },
    template: `
      <div class="flex w-72 items-center justify-between gap-2">
        <span class="text-sm" role="status">{{ last || 'Aucune action' }}</span>
        <button cwButton variant="ghost" size="icon-sm" aria-label="Actions de la tâche" [cwMenuTriggerFor]="actions">
          <ng-icon name="phosphorDotsThreeBold" />
        </button>
      </div>
      <cw-menu #actions align="end">
        <button cwMenuItem (triggered)="last = 'Renommer'"><ng-icon name="phosphorPencilSimpleBold" /> Renommer <cw-menu-shortcut>F2</cw-menu-shortcut></button>
        <button cwMenuItem (triggered)="last = 'Dupliquer'"><ng-icon name="phosphorCopyBold" /> Dupliquer</button>
        <cw-menu-separator />
        <button cwMenuItem variant="destructive" (triggered)="last = 'Supprimer'"><ng-icon name="phosphorTrashBold" /> Supprimer</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options?: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const trigger: HTMLElement = scope.getByRole('button', { name: 'Actions de la tâche' });

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Actions de la tâche',
    });
    await userEvent.click(within(menu).getByRole('menuitem', { name: /Dupliquer/ }));

    await expect(scope.getByRole('status')).toHaveTextContent('Dupliquer');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveFocus();
  },
};

/** Keyboard: Enter opens on the first item, the arrows move, Space ticks without closing, Escape
 *  closes and gives the focus back. */
export const Keyboard: Story = {
  render: () => ({
    props: { subtasks: false },
    template: `
      <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="display">
        <ng-icon name="phosphorSlidersHorizontalBold" /> Affichage
      </button>
      <cw-menu #display>
        <cw-menu-group>
          <cw-menu-label>Afficher</cw-menu-label>
          <button cwMenuItemCheckbox [(checked)]="subtasks">Sous-tâches</button>
          <button cwMenuItemCheckbox>Étiquettes</button>
        </cw-menu-group>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Affichage',
    });
    trigger.focus();

    await userEvent.keyboard('{Enter}');
    const menu: HTMLElement = await within(document.body).findByRole('menu', { name: 'Affichage' });
    const subtasks: HTMLElement = within(menu).getByRole('menuitemcheckbox', {
      name: 'Sous-tâches',
    });
    await waitFor(() => expect(subtasks).toHaveFocus());

    await userEvent.keyboard(' ');
    await expect(subtasks).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await expect(within(menu).getByRole('menuitemcheckbox', { name: 'Étiquettes' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

/** A long list of destinations scrolls within the menu, including when opened as a submenu. */
export const LongMenus: Story = {
  render: () => ({
    props: { sprints: Array.from({ length: 20 }, (_, index) => `Sprint ${String(index + 1)}`) },
    template: `
      <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="lists">Listes</button>
      <cw-menu #lists scrollable>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
        <button cwMenuItem [cwMenuTriggerFor]="move">Déplacer vers…</button>
      </cw-menu>
      <cw-menu #move scrollable>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');

    for (const name of ['Listes', 'Déplacer vers…']) {
      const menu: HTMLElement = await within(document.body).findByRole('menu', { name });
      await expect(menu.getBoundingClientRect().height).toBeLessThanOrEqual(320);
      await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
      const items: HTMLElement[] = within(menu).getAllByRole('menuitem');
      await userEvent.keyboard('{End}');
      await waitFor(() => expect(items[items.length - 1]).toHaveFocus());
      await expect(menu.scrollTop).toBeGreaterThan(0);
      await userEvent.keyboard('{Home}');
      await expect(items[0]).toHaveFocus();
      await expect(menu.scrollTop).toBe(0);
      if (name === 'Listes') await userEvent.keyboard('{End}{ArrowRight}');
    }

    await userEvent.keyboard('{Escape}{Escape}');
    await expect(trigger).toHaveFocus();
  },
};

/** A submenu follows its list item as the parent scrolls and closes when the item leaves view. */
export const ScrollingSubmenu: Story = {
  render: () => ({
    props: { lists: Array.from({ length: 20 }, (_, index) => `Sprint ${String(index + 1)}`) },
    template: `
      <button cwButton variant="outline" [cwMenuTriggerFor]="listsMenu">Listes</button>
      <cw-menu #listsMenu scrollable>
        <button cwMenuItem>Backlog</button>
        <button cwMenuItem [cwMenuTriggerFor]="move">Déplacer vers…</button>
        @for (list of lists; track list) { <button cwMenuItem>{{ list }}</button> }
      </cw-menu>
      <cw-menu #move>
        <button cwMenuItem>Documentation</button>
        <button cwMenuItem>refonte-de-la-documentation-et-des-exemples-d-integration</button>
        <button cwMenuItem>{{ 'Documentation'.repeat(12) }}</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    const root: HTMLElement = await within(document.body).findByRole('menu', { name: 'Listes' });
    const submenu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Déplacer vers…',
    });
    const anchor: HTMLElement = within(root).getByRole('menuitem', { name: 'Déplacer vers…' });
    await Promise.allSettled(
      [...root.getAnimations({ subtree: true }), ...submenu.getAnimations({ subtree: true })].map(
        (animation) => animation.finished,
      ),
    );
    await waitFor(() =>
      expect(submenu.getBoundingClientRect().top).toBeCloseTo(
        anchor.getBoundingClientRect().top - 5,
        0,
      ),
    );
    const before: number = submenu.getBoundingClientRect().top;
    root.scrollTop = 16;
    await waitFor(() => expect(submenu.getBoundingClientRect().top).toBeCloseTo(before - 16, 0));
    await expect(submenu.scrollWidth).toBe(submenu.clientWidth);
    root.scrollTop = root.scrollHeight;
    await waitFor(() => expect(anchor).toHaveAttribute('aria-expanded', 'false'));
    await expect(root).toHaveFocus();
    await expect(root.scrollTop).toBeGreaterThan(64);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};

/** A long menu near the top of the viewport opens below its trigger, takes the room left down to
 *  the 8 px margin and scrolls; the keyboard still reaches its last item. */
export const LongNearTop: Story = {
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <div class="fixed top-2 left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const menu: HTMLElement = await openByKeyboard(trigger, 'Listes');
    const anchor: DOMRect = trigger.getBoundingClientRect();
    const rect: DOMRect = menu.getBoundingClientRect();

    await expect(menu).toHaveAttribute('data-side', 'bottom');
    await expect(rect.top).toBeGreaterThanOrEqual(anchor.bottom);
    await expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight - 8 + 0.5);
    await expect(rect.bottom).toBeGreaterThan(window.innerHeight - 8 - 2);
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);

    await userEvent.keyboard('{End}');
    const last: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 40' });
    await waitFor(() => expect(last).toHaveFocus());
    await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(rect.bottom);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};

/** A long menu near the bottom of the viewport opens on the side with room, above its trigger,
 *  capped at the room left up to the 8 px margin, and scrolls. */
export const LongNearBottom: Story = {
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <div class="fixed bottom-2 left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const menu: HTMLElement = await openByKeyboard(trigger, 'Listes');
    const anchor: DOMRect = trigger.getBoundingClientRect();
    const rect: DOMRect = menu.getBoundingClientRect();

    await expect(menu).toHaveAttribute('data-side', 'top');
    await expect(rect.bottom).toBeLessThanOrEqual(anchor.top);
    await expect(rect.top).toBeGreaterThanOrEqual(8 - 0.5);
    await expect(rect.top).toBeLessThan(8 + 2);
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};

/** A 200 px high window leaves 72 px on either side of a centred trigger: a long menu keeps its
 *  96 px minimum and scrolls, while a two-item menu keeps its own, shorter height. */
export const ShortViewport: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <div class="fixed top-[84px] left-8 flex gap-2 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
        <button cwButton variant="outline" [cwMenuTriggerFor]="sort">Trier</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>
      <cw-menu #sort>
        <button cwMenuItem>Statut</button>
        <button cwMenuItem>Priorité</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(window.innerHeight).toBe(200);
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const lists: HTMLElement = scope.getByRole('button', { name: 'Listes' });
    const long: HTMLElement = await openByKeyboard(lists, 'Listes');
    await expect(Math.round(long.getBoundingClientRect().height)).toBe(96);
    await expect(long.getBoundingClientRect().top).toBeGreaterThanOrEqual(8 - 0.5);
    await expect(long.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);
    await expect(long.scrollHeight).toBeGreaterThan(long.clientHeight);
    await userEvent.keyboard('{End}');
    await waitFor(() =>
      expect(within(long).getByRole('menuitem', { name: 'Sprint 40' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();

    const sort: HTMLElement = scope.getByRole('button', { name: 'Trier' });
    const short: HTMLElement = await openByKeyboard(sort, 'Trier');
    await expect(short.getBoundingClientRect().height).toBeLessThan(96);
    await expect(short.scrollHeight).toBe(short.clientHeight);
    await userEvent.keyboard('{Escape}');
    await expect(sort).toHaveFocus();
  },
};

/** A window too short for the 96 px minimum slides the open menu back inside the margin, over its
 *  trigger. When the trigger moves and the window reports a resize, the menu repositions on the
 *  same side and drops the slide it no longer needs, back below its trigger. */
export const ShortViewportMoved: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <div class="fixed top-[70px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(window.innerHeight).toBe(200);
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const wrapper: HTMLElement | null = lists.parentElement;
    if (!wrapper) throw new Error('Trigger wrapper missing');
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    await expect(menu).toHaveAttribute('data-side', 'bottom');
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);
    // Corrected: the 96 px panel overlaps its trigger to stay inside the window.
    await expect(menu.getBoundingClientRect().top).toBeLessThan(
      lists.getBoundingClientRect().bottom,
    );

    wrapper.style.top = '8px';
    window.dispatchEvent(new Event('resize'));
    // The pane follows the trigger up (the resize is audited, so wait for it), and the slide no
    // longer needed is gone: the menu sits just below its trigger, not over it.
    await waitFor(async () => {
      await expect(menu.getBoundingClientRect().top).toBeLessThan(
        lists.getBoundingClientRect().bottom + 8,
      );
    });
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      lists.getBoundingClientRect().bottom,
    );
    await expect(menu).toHaveAttribute('data-side', 'bottom');
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
  },
};

/** A menu opened with little room grows when a scroll gives it more: its trigger, 110 px from the
 *  top of a 200 px window, opens a 102 px menu above it; moved to the top, with the room below, the
 *  menu follows it there at the full height of that room, not the first one's. */
export const RoomGrowsAfterOpen: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <div class="fixed top-[110px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(window.innerHeight).toBe(200);
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const wrapper: HTMLElement | null = lists.parentElement;
    if (!wrapper) throw new Error('Trigger wrapper missing');
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    await expect(menu).toHaveAttribute('data-side', 'top');
    const first: number = menu.getBoundingClientRect().height;
    await expect(first).toBeLessThan(110);

    // A scroll, not a resize: the overlay repositions on the scroll alone.
    wrapper.style.top = '8px';
    document.dispatchEvent(new Event('scroll'));
    await waitFor(async () => {
      await expect(menu).toHaveAttribute('data-side', 'bottom');
    });
    const room: number = 200 - 8 - lists.getBoundingClientRect().bottom;
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      lists.getBoundingClientRect().bottom,
    );
    await expect(menu.getBoundingClientRect().height).toBeGreaterThan(first);
    await expect(menu.getBoundingClientRect().height).toBeGreaterThan(room - 8);
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
  },
};

/** Dark theme: the capped panel keeps the dark overlay surface, its border and its scroll. */
export const LongDark: Story = {
  parameters: { themes: false },
  render: () => ({
    props: { sprints: SPRINTS },
    template: `
      <section data-theme="dark" aria-label="Thème sombre" class="rounded-xl bg-background p-6 text-foreground">
        <button cwButton variant="outline" size="sm" [cwMenuTriggerFor]="lists">Listes</button>
      </section>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const root: HTMLElement = document.documentElement;
    const previous: string | null = root.getAttribute('data-theme');
    // The panel renders at the body level: the document carries the theme, as in the webapp.
    root.setAttribute('data-theme', 'dark');
    try {
      const trigger: HTMLElement = within(canvasElement).getByRole('button', { name: 'Listes' });
      const menu: HTMLElement = await openByKeyboard(trigger, 'Listes');
      // `surface-overlay` in the dark theme, #1e1e23 (cw-tokens-and-theme).
      await expect(getComputedStyle(menu).backgroundColor).toBe('rgb(30, 30, 35)');
      // Capped below its trigger, never pushed over it.
      await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        trigger.getBoundingClientRect().bottom,
      );
      await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        window.innerHeight - 8 + 0.5,
      );
      await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
      await userEvent.keyboard('{Escape}');
      await expect(trigger).toHaveFocus();
    } finally {
      if (previous === null) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', previous);
    }
  },
};

/** An action menu taller than the room on both sides of a mid-height trigger opens on the side
 *  with more room and scrolls; a context menu that fits opens at its natural height. */
export const ActionMenuRoom: Story = {
  render: () => ({
    props: { actions: Array.from({ length: 30 }, (_, index) => `Action ${String(index + 1)}`) },
    template: `
      <div class="fixed top-[calc(50%-4rem)] right-8 rounded-lg bg-background dark:right-auto dark:left-8">
        <button cwButton variant="outline" [cwMenuTriggerFor]="menu">Actions</button>
      </div>
      <div class="fixed right-2 bottom-2 rounded-lg bg-background dark:right-auto dark:left-2">
        <button cwButton variant="outline" [cwContextMenuTriggerFor]="context">Actions de la tâche</button>
      </div>
      <cw-menu #menu>
        <button cwMenuItem>{{ 'Documentation'.repeat(12) }}</button>
        @for (action of actions; track action) { <button cwMenuItem>{{ action }}</button> }
        <cw-menu-separator />
        <button cwMenuItem variant="destructive">Supprimer</button>
      </cw-menu>
      <cw-menu #context>
        @for (action of actions.slice(0, 8); track action) { <button cwMenuItem>{{ action }}</button> }
        <cw-menu-separator />
        <button cwMenuItem variant="destructive">Supprimer</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Actions',
    });
    const menu: HTMLElement = await openByKeyboard(trigger, 'Actions');
    const anchor: DOMRect = trigger.getBoundingClientRect();
    const rect: DOMRect = menu.getBoundingClientRect();
    // The trigger sits above the middle: more room below.
    await expect(menu).toHaveAttribute('data-side', 'bottom');
    await expect(rect.top).toBeGreaterThanOrEqual(anchor.bottom);
    await expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight - 8 + 0.5);
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
    await expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{End}');
    await waitFor(() =>
      expect(within(menu).getByRole('menuitem', { name: 'Supprimer' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();

    const target: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Actions de la tâche',
    });
    const point: DOMRect = target.getBoundingClientRect();
    await fireEvent.contextMenu(target, { clientX: point.right - 1, clientY: point.bottom - 1 });
    const context: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Actions de la tâche',
    });
    await settled(context);
    await waitFor(() => expect(context.scrollHeight).toBe(context.clientHeight));
    await expect(context.scrollWidth).toBe(context.clientWidth);
    await expect(context.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    await expect(context.getBoundingClientRect().top).toBeLessThan(point.top);
    await expect(context.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(context.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{End}');
    await expect(within(context).getByRole('menuitem', { name: 'Supprimer' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(target).toHaveFocus();
  },
};

/** One line per item: a label longer than the panel is cut (with an ellipsis when the item holds
 *  only text and icons, before a trailing shortcut otherwise) and shows its full text as a title on
 *  hover; `description` is the explicit multi-line opt-in, announced as the item's
 *  description and kept out of its name. */
export const LongLabels: Story = {
  render: () => ({
    template: `
      <cw-menu inline ariaLabel="Déplacer vers">
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Backlog</button>
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> refonte-de-la-documentation-et-des-exemples-d-integration-continue <cw-menu-shortcut>Produit</cw-menu-shortcut></button>
        <button cwMenuItem><ng-icon name="phosphorArchiveBold" /> Archives de la refonte de la documentation et des exemples d’intégration</button>
        <cw-menu-radio-group value="away">
          <button cwMenuItemRadio value="away" description="Les notifications restent silencieuses jusqu’à votre retour, même pour les mentions.">Absent</button>
        </cw-menu-radio-group>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', {
      name: 'Déplacer vers',
    });
    const short: HTMLElement = within(menu).getByRole('menuitem', { name: 'Backlog' });
    const long: HTMLElement = within(menu).getByRole('menuitem', { name: /^refonte/ });
    await expect(long.getBoundingClientRect().height).toBe(short.getBoundingClientRect().height);
    await expect(long.scrollWidth).toBe(long.clientWidth);
    const shortcut: HTMLElement = within(long).getByText('Produit'); // Leading icons stay muted (sheet, "États"), like the shortcut, while the label is foreground.
    const icon: Element | null = short.querySelector('ng-icon');
    if (!icon) throw new Error('Leading icon missing');
    await expect(getComputedStyle(icon).color).toBe(getComputedStyle(shortcut).color);
    await expect(getComputedStyle(icon).color).not.toBe(getComputedStyle(short).color);
    await expect(shortcut.getBoundingClientRect().right).toBeLessThanOrEqual(
      long.getBoundingClientRect().right,
    );
    await expect(long).not.toHaveAttribute('title');
    await userEvent.hover(long);
    await expect(long).toHaveAttribute(
      'title',
      'refonte-de-la-documentation-et-des-exemples-d-integration-continue',
    );
    await userEvent.hover(short);
    await expect(short).not.toHaveAttribute('title');

    const archive: HTMLElement = within(menu).getByRole('menuitem', { name: /^Archives/ });
    const archiveLine: HTMLElement = within(archive).getByText(/^Archives/);
    await expect(archive.getBoundingClientRect().height).toBe(short.getBoundingClientRect().height);
    await expect(getComputedStyle(archiveLine).textOverflow).toBe('ellipsis');
    await expect(archiveLine.scrollWidth).toBeGreaterThan(archiveLine.clientWidth);
    await userEvent.hover(archive);
    await expect(archive).toHaveAttribute(
      'title',
      'Archives de la refonte de la documentation et des exemples d’intégration',
    );

    const away: HTMLElement = within(menu).getByRole('menuitemradio', { name: 'Absent' });
    await expect(away).toHaveAccessibleDescription(
      'Les notifications restent silencieuses jusqu’à votre retour, même pour les mentions.',
    );
    await expect(away.getBoundingClientRect().height).toBeGreaterThan(
      short.getBoundingClientRect().height * 1.5,
    );
  },
};

/** The host replaces the items of an open menu (a filtered or loaded list): in a 200 px window,
 *  a two-item menu that grows to forty items keeps the 96 px minimum and scrolls, and shrunk to one
 *  item it fits that item instead of keeping an empty 96 px panel. */
export const ContentChangesWhileOpen: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { sprints: SPRINTS.slice(0, 2), all: SPRINTS },
    template: `
      <div class="fixed top-[84px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]"
           (cwstorycount)="sprints = all.slice(0, $any($event).detail)">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint) { <button cwMenuItem>{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(window.innerHeight).toBe(200);
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const wrapper: HTMLElement | null = lists.parentElement;
    if (!wrapper) throw new Error('Trigger wrapper missing');
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    await expect(menu.getBoundingClientRect().height).toBeLessThan(96);
    await expect(menu.scrollHeight).toBe(menu.clientHeight);

    // The story's host replaces the list while the menu stays open.
    wrapper.dispatchEvent(new CustomEvent('cwstorycount', { detail: 40 }));
    await waitFor(() => expect(within(menu).getAllByRole('menuitem')).toHaveLength(40));
    await waitFor(() => expect(Math.round(menu.getBoundingClientRect().height)).toBe(96));
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(8 - 0.5);
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);

    wrapper.dispatchEvent(new CustomEvent('cwstorycount', { detail: 1 }));
    await waitFor(() => expect(within(menu).getAllByRole('menuitem')).toHaveLength(1));
    const only: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 1' });
    await waitFor(() =>
      expect(
        menu.getBoundingClientRect().bottom - only.getBoundingClientRect().bottom,
      ).toBeLessThan(12),
    );
    await expect(menu.getBoundingClientRect().height).toBeLessThan(96);
    await expect(menu.scrollHeight).toBe(menu.clientHeight);
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
  },
};

/** The host shows and hides the items of an open menu without adding or removing any (a `hidden`
 *  attribute, then a `hidden` class): in a 200 px window, a forty-item menu keeps the 96 px
 *  minimum and scrolls, shrinks to fit its only visible item once the others are hidden, and
 *  grows back to 96 px when they are shown again. */
export const ItemVisibilityWhileOpen: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { sprints: SPRINTS, byAttribute: false, byClass: false },
    template: `
      <div class="fixed top-[84px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]"
           (cwstoryattribute)="byAttribute = $any($event).detail"
           (cwstoryclass)="byClass = $any($event).detail">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        @for (sprint of sprints; track sprint; let first = $first) {
          <button cwMenuItem [hidden]="byAttribute && !first" [class.hidden]="byClass && !first">{{ sprint }}</button>
        }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(window.innerHeight).toBe(200);
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const wrapper: HTMLElement | null = lists.parentElement;
    if (!wrapper) throw new Error('Trigger wrapper missing');
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    await waitFor(() => expect(Math.round(menu.getBoundingClientRect().height)).toBe(96));
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);

    // Hidden through the attribute: the panel fits the one item left instead of keeping 96 px.
    wrapper.dispatchEvent(new CustomEvent('cwstoryattribute', { detail: true }));
    await waitFor(() => expect(within(menu).getAllByRole('menuitem')).toHaveLength(1));
    const only: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 1' });
    await waitFor(() =>
      expect(
        menu.getBoundingClientRect().bottom - only.getBoundingClientRect().bottom,
      ).toBeLessThan(12),
    );
    await expect(menu.getBoundingClientRect().height).toBeLessThan(96);
    await expect(menu.scrollHeight).toBe(menu.clientHeight);

    wrapper.dispatchEvent(new CustomEvent('cwstoryattribute', { detail: false }));
    await waitFor(() => expect(Math.round(menu.getBoundingClientRect().height)).toBe(96));
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(8 - 0.5);
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);

    // Hidden through a class: the same refit.
    wrapper.dispatchEvent(new CustomEvent('cwstoryclass', { detail: true }));
    await waitFor(() =>
      expect(
        menu.getBoundingClientRect().bottom - only.getBoundingClientRect().bottom,
      ).toBeLessThan(12),
    );
    await expect(menu.getBoundingClientRect().height).toBeLessThan(96);
    await expect(menu.scrollHeight).toBe(menu.clientHeight);
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
  },
};
/** A breakpoint shows and hides items of an open menu with no change to the DOM (`max-sm:hidden`):
 *  in a 200 px window, a forty-item menu keeps the 96 px minimum and scrolls; below the `sm`
 *  breakpoint only its first item shows and the panel fits it, and above it the panel grows back
 *  to 96 px. The test run resizes its headless viewport (`cwSetViewport`); in the Storybook UI,
 *  use the viewport toolbar. */
export const BreakpointWhileOpen: Story = {
  parameters: {
    viewport: {
      options: {
        short: { name: 'Fenêtre basse', styles: { width: '1200px', height: '200px' } },
      },
    },
  },
  globals: { viewport: { value: 'short', isRotated: false } },
  render: () => ({
    props: { first: SPRINTS[0], others: SPRINTS.slice(1) },
    template: `
      <div class="fixed top-[84px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        <button cwMenuItem>{{ first }}</button>
        @for (sprint of others; track sprint) { <button cwMenuItem class="max-sm:hidden">{{ sprint }}</button> }
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const setViewport: ((width: number, height: number) => Promise<void>) | undefined = (
      globalThis as { cwSetViewport?: (width: number, height: number) => Promise<void> }
    ).cwSetViewport;
    await expect(window.innerHeight).toBe(200);
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    await waitFor(() => expect(Math.round(menu.getBoundingClientRect().height)).toBe(96));
    await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
    if (!setViewport) return;

    try {
      await setViewport(600, 200);
      await waitFor(() => expect(window.innerWidth).toBe(600));
      const only: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 1' });
      await waitFor(() => expect(within(menu).getAllByRole('menuitem')).toHaveLength(1));
      await waitFor(() =>
        expect(
          menu.getBoundingClientRect().bottom - only.getBoundingClientRect().bottom,
        ).toBeLessThan(12),
      );
      await expect(menu.getBoundingClientRect().height).toBeLessThan(96);
      await expect(menu.scrollHeight).toBe(menu.clientHeight);

      await setViewport(1200, 200);
      await waitFor(() => expect(window.innerWidth).toBe(1200));
      await waitFor(() => expect(Math.round(menu.getBoundingClientRect().height)).toBe(96));
      await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
      await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(8 - 0.5);
      await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(200 - 8 + 0.5);
    } finally {
      await setViewport(1200, 200);
    }
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
  },
};
/** An item hidden while the menu is open (a `hidden` attribute, a `hidden` class, or a breakpoint
 *  through `max-sm:hidden`) is never a keyboard target: the arrows and the typeahead skip it, and
 *  hiding the focused item moves the focus to the next visible one instead of losing it. The test
 *  run resizes its headless viewport (`cwSetViewport`) for the breakpoint; in the Storybook UI,
 *  use the viewport toolbar. */
export const HiddenItemsWhileOpen: Story = {
  parameters: {
    viewport: {
      options: {
        wide: { name: 'Bureau', styles: { width: '1200px', height: '500px' } },
      },
    },
  },
  globals: { viewport: { value: 'wide', isRotated: false } },
  render: () => ({
    props: { byAttribute: false, byClass: false },
    template: `
      <div class="fixed top-[84px] left-8 rounded-lg bg-background dark:left-[calc(50%+2rem)]"
           (cwstoryattribute)="byAttribute = $any($event).detail"
           (cwstoryclass)="byClass = $any($event).detail">
        <button cwButton variant="outline" [cwMenuTriggerFor]="lists">Listes</button>
      </div>
      <cw-menu #lists>
        <button cwMenuItem>Backlog</button>
        <button cwMenuItem [hidden]="byAttribute">Sprint 13</button>
        <button cwMenuItem [class.hidden]="byClass">Sprint 14</button>
        <button cwMenuItem class="max-sm:hidden">Sprint 15</button>
        <button cwMenuItem>Sprint 16</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const setViewport: ((width: number, height: number) => Promise<void>) | undefined = (
      globalThis as { cwSetViewport?: (width: number, height: number) => Promise<void> }
    ).cwSetViewport;
    const lists: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Listes',
    });
    const wrapper: HTMLElement | null = lists.parentElement;
    if (!wrapper) throw new Error('Trigger wrapper missing');
    const menu: HTMLElement = await openByKeyboard(lists, 'Listes');
    const backlog: HTMLElement = within(menu).getByRole('menuitem', { name: 'Backlog' });
    const sprint13: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 13' });
    const sprint14: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 14' });
    const sprint15: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 15' });
    const sprint16: HTMLElement = within(menu).getByRole('menuitem', { name: 'Sprint 16' });
    await expect(backlog).toHaveFocus();

    // The focused item is hidden by its attribute: the focus goes to the next visible item.
    await userEvent.keyboard('{ArrowDown}');
    await expect(sprint13).toHaveFocus();
    wrapper.dispatchEvent(new CustomEvent('cwstoryattribute', { detail: true }));
    await waitFor(() => expect(sprint14).toHaveFocus());

    // Hidden by its class: the same.
    wrapper.dispatchEvent(new CustomEvent('cwstoryclass', { detail: true }));
    await waitFor(() => expect(sprint15).toHaveFocus());

    // The arrows and the typeahead never land on the two hidden items.
    await userEvent.keyboard('{ArrowUp}');
    await expect(backlog).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(sprint15).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(backlog).toHaveFocus();
    await userEvent.keyboard('s');
    await expect(sprint15).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(lists).toHaveFocus();
    if (!setViewport) return;

    // Hidden by a breakpoint, with no change to the DOM: the focus moves on and the key skips it.
    try {
      await userEvent.keyboard('{ArrowDown}');
      await expect(backlog).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(sprint15).toHaveFocus();
      await setViewport(600, 500);
      await waitFor(() => expect(sprint16).toHaveFocus());
      await userEvent.keyboard('{ArrowUp}');
      await expect(backlog).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(sprint16).toHaveFocus();
    } finally {
      await setViewport(1200, 500);
    }
  },
};
/** A cut item first shows its full label as its title; once the consumer binds a title of its own,
 *  hovering or focusing the item again keeps the consumer's title. */
export const ConsumerTitle: Story = {
  render: () => ({
    props: { hint: null as string | null },
    template: `
      <div class="flex flex-col items-start gap-4">
        <button cwButton variant="outline" size="sm" (click)="hint = 'Liste archivée le 12 mars'">Ajouter une infobulle</button>
        <cw-menu inline ariaLabel="Archives">
          <button cwMenuItem>Backlog</button>
          <button cwMenuItem [attr.title]="hint">Archives de la refonte de la documentation et des exemples d’intégration</button>
        </cw-menu>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const menu: HTMLElement = within(scope).getByRole('menu', { name: 'Archives' });
    const archive: HTMLElement = within(menu).getByRole('menuitem', { name: /^Archives/ });
    const backlog: HTMLElement = within(menu).getByRole('menuitem', { name: 'Backlog' });
    await userEvent.hover(archive);
    await expect(archive).toHaveAttribute(
      'title',
      'Archives de la refonte de la documentation et des exemples d’intégration',
    );

    await userEvent.click(within(scope).getByRole('button', { name: 'Ajouter une infobulle' }));
    await waitFor(() => expect(archive).toHaveAttribute('title', 'Liste archivée le 12 mars'));
    await userEvent.hover(backlog);
    await userEvent.hover(archive);
    await expect(archive).toHaveAttribute('title', 'Liste archivée le 12 mars');
    archive.focus();
    await expect(archive).toHaveFocus();
    await expect(archive).toHaveAttribute('title', 'Liste archivée le 12 mars');
  },
};

/** On a touch screen no hover shows the `title` of a cut label: at phone width and under a coarse
 *  pointer, long options that only differ at their end wrap, so each can be read whole, a label in
 *  its own `truncate` element too. The test run emulates touch (`cwEmulateTouch`); in the
 *  Storybook UI, use the browser's device mode. */
export const TouchLongLabels: Story = {
  parameters: {
    viewport: {
      options: {
        phone: { name: 'Téléphone', styles: { width: '375px', height: '667px' } },
      },
    },
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => ({
    template: `
      <cw-menu inline ariaLabel="Déplacer vers">
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Backlog</button>
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Refonte de la documentation des exemples d’intégration, équipe produit</button>
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> Refonte de la documentation des exemples d’intégration, équipe marketing</button>
        <button cwMenuItem><ng-icon name="phosphorListBulletsBold" /> <span class="truncate">Refonte de la documentation des exemples d’intégration, équipe support</span></button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const emulateTouch: ((enabled: boolean) => Promise<void>) | undefined = (
      globalThis as { cwEmulateTouch?: (enabled: boolean) => Promise<void> }
    ).cwEmulateTouch;
    if (!emulateTouch && !window.matchMedia('(pointer: coarse)').matches) return;
    await emulateTouch?.(true);
    try {
      await waitFor(() => expect(window.matchMedia('(pointer: coarse)').matches).toBe(true));
      const menu: HTMLElement = within(light(canvasElement)).getByRole('menu', {
        name: 'Déplacer vers',
      });
      const short: HTMLElement = within(menu).getByRole('menuitem', { name: 'Backlog' });
      for (const team of ['produit', 'marketing', 'support']) {
        const option: HTMLElement = within(menu).getByRole('menuitem', {
          name: `Refonte de la documentation des exemples d’intégration, équipe ${team}`,
        });
        const label: HTMLElement = within(option).getByText(/^Refonte/);
        await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
        await expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight + 1);
        await expect(option.getBoundingClientRect().height).toBeGreaterThan(
          short.getBoundingClientRect().height * 1.5,
        );
        await expect(option.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
      }
    } finally {
      await emulateTouch?.(false);
    }
  },
};
/** Submenu: → opens "Déplacer vers…" on its first enabled item, ← closes it back to its item. */
export const Submenu: Story = {
  render: () => ({
    template: `
      <button cwButton variant="ghost" size="icon-sm" aria-label="Actions de la tâche" [cwMenuTriggerFor]="actions">
        <ng-icon name="phosphorDotsThreeBold" />
      </button>
      <cw-menu #actions>${ACTIONS}</cw-menu>
      <cw-menu #move>${MOVE}</cw-menu>
      <cw-menu #status>${STATUS}</cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Actions de la tâche',
    });
    trigger.focus();

    await userEvent.keyboard('{ArrowDown}');
    const menu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Actions de la tâche',
    });
    const move: HTMLElement = within(menu).getByRole('menuitem', { name: 'Déplacer vers…' });
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(move).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    const submenu: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Déplacer vers…',
    });
    await expect(move).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(within(submenu).getByRole('menuitem', { name: 'Backlog' })).toHaveFocus(),
    );

    await userEvent.keyboard('{ArrowLeft}');
    await expect(move).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};

/**
 * Phone sheet: with `provideCwPhoneSheets`, below 768 px the menu docks above the tab bar, full
 * width between 8 px gutters (mockup `App.dc.html`, the rail's menus). Choose a phone viewport in the
 * toolbar; on a large screen the menu stays next to its trigger.
 */
export const PhoneSheet: Story = {
  decorators: [applicationConfig({ providers: [provideCwPhoneSheets()] })],
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => ({
    template: `
      <button cwButton variant="outline" [cwMenuTriggerFor]="account">Compte</button>
      <cw-menu #account>
        <button cwMenuItem><ng-icon name="phosphorPencilSimpleBold" /> Renommer</button>
        <button cwMenuItem><ng-icon name="phosphorCopyBold" /> Dupliquer</button>
        <cw-menu-separator />
        <button cwMenuItem variant="destructive"><ng-icon name="phosphorTrashBold" /> Supprimer</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Compte',
    });
    await userEvent.click(trigger);
    const menu: HTMLElement = await within(document.body).findByRole('menu', { name: 'Compte' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(menu).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
