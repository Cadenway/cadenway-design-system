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

/** An action menu near the viewport edge keeps every command visible and keyboard reachable. */
export const FullActionMenu: Story = {
  render: () => ({
    props: { actions: Array.from({ length: 14 }, (_, index) => `Action ${String(index + 1)}`) },
    template: `
      <div class="fixed top-1/2 right-8 rounded-lg bg-background dark:right-auto dark:left-8">
        <button cwButton variant="outline" [cwMenuTriggerFor]="menu">Actions</button>
      </div>
      <div class="fixed right-2 bottom-2 rounded-lg bg-background dark:right-auto dark:left-2">
        <button cwButton variant="outline" [cwContextMenuTriggerFor]="menu">Actions de la tâche</button>
      </div>
      <cw-menu #menu>
        <button cwMenuItem>{{ 'Documentation'.repeat(12) }}</button>
        @for (action of actions; track action) { <button cwMenuItem>{{ action }}</button> }
        <cw-menu-separator />
        <button cwMenuItem variant="destructive">Supprimer</button>
      </cw-menu>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const trigger: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Actions',
    });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}{End}');

    const menu: HTMLElement = await within(document.body).findByRole('menu', { name: 'Actions' });
    const last: HTMLElement = within(menu).getByRole('menuitem', { name: 'Supprimer' });
    await waitFor(() => expect(last).toHaveFocus());
    await expect(menu.getBoundingClientRect().height).toBeGreaterThan(320);
    await waitFor(() => expect(menu.scrollHeight).toBe(menu.clientHeight));
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(menu.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);

    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();

    const target: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'Actions de la tâche',
    });
    const anchor: DOMRect = target.getBoundingClientRect();
    await fireEvent.contextMenu(target, { clientX: anchor.right - 1, clientY: anchor.bottom - 1 });
    const context: HTMLElement = await within(document.body).findByRole('menu', {
      name: 'Actions de la tâche',
    });
    await waitFor(() => expect(context.scrollHeight).toBe(context.clientHeight));
    await expect(context.scrollWidth).toBe(context.clientWidth);
    await expect(context.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    await expect(context.getBoundingClientRect().top).toBeLessThan(anchor.top);
    await expect(context.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(context.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);

    await userEvent.keyboard('{End}');
    await expect(within(context).getByRole('menuitem', { name: 'Supprimer' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(target).toHaveFocus();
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
