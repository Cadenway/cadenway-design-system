import { CwAvatar } from '@cadenway/ui/components/avatar';
import { CwButton } from '@cadenway/ui/components/button';
import { CwKbd } from '@cadenway/ui/components/kbd';
import { CwProgress } from '@cadenway/ui/components/progress';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorBugBold,
  phosphorCaretUpDownBold,
  phosphorCheckSquareBold,
  phosphorDotsThreeBold,
  phosphorFunnelSimpleBold,
  phosphorHouseBold,
  phosphorListBulletsBold,
  phosphorLockSimpleBold,
  phosphorMagnifyingGlassBold,
  phosphorMegaphoneBold,
  phosphorPencilSimpleBold,
  phosphorPlusBold,
  phosphorRocketBold,
  phosphorSidebarSimpleBold,
  phosphorSquaresFourBold,
  phosphorStackBold,
  phosphorTrayBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorBugFill,
  phosphorCheckSquareFill,
  phosphorHouseFill,
  phosphorListBulletsFill,
  phosphorStackFill,
  phosphorTrayFill,
} from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwSidebarFooter } from './sidebar-footer/sidebar-footer.component';
import { CwSidebarGroup } from './sidebar-group/sidebar-group.component';
import { CwSidebarHeader } from './sidebar-header/sidebar-header.component';
import { CwSidebarItem } from './sidebar-item/sidebar-item.component';
import { CwSidebarItemBadge } from './sidebar-item-badge/sidebar-item-badge.directive';
import { CwSidebarSpace } from './sidebar-space/sidebar-space.component';
import { CwSidebarSpaceBadge } from './sidebar-space-badge/sidebar-space-badge.directive';
import { CwSidebarToggle } from './sidebar-toggle/sidebar-toggle.directive';
import { CwSidebar } from './sidebar.component';
import type { CwSidebarCollapsible, CwSidebarState } from './sidebar.types';

/**
 * Constant meta
 *
 * @description
 * Sidebar states from the design system sheet in light and dark themes.
 * Content and copy from the sheet's preview and the mockup (`App.dc.html`, « Navigation des
 * espaces »): the spaces, lists, counts and account are the consumer's, the brick knows none.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Sidebar',
  decorators: [
    moduleMetadata({
      imports: [
        CwSidebar,
        CwSidebarHeader,
        CwSidebarGroup,
        CwSidebarItem,
        CwSidebarItemBadge,
        CwSidebarSpace,
        CwSidebarSpaceBadge,
        CwSidebarFooter,
        CwSidebarToggle,
        CwButton,
        CwKbd,
        CwAvatar,
        CwProgress,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideIcons({
          phosphorBugBold,
          phosphorBugFill,
          phosphorCaretUpDownBold,
          phosphorCheckSquareBold,
          phosphorCheckSquareFill,
          phosphorDotsThreeBold,
          phosphorFunnelSimpleBold,
          phosphorHouseBold,
          phosphorHouseFill,
          phosphorListBulletsBold,
          phosphorListBulletsFill,
          phosphorLockSimpleBold,
          phosphorMagnifyingGlassBold,
          phosphorMegaphoneBold,
          phosphorPencilSimpleBold,
          phosphorPlusBold,
          phosphorRocketBold,
          phosphorSidebarSimpleBold,
          phosphorSquaresFourBold,
          phosphorStackBold,
          phosphorStackFill,
          phosphorTrayBold,
          phosphorTrayFill,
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
 * Storybook configuration for sidebar examples.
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
 * Function tokenColor
 *
 * @description
 * Resolves a design token to the `rgb()` color it paints inside a scope, so an icon color can be
 * compared with the token it is meant to show.
 *
 * @param {HTMLElement} scope - Themed container the token is resolved in.
 * @param {string} token - Token name without the leading dashes, such as `jade`.
 *
 * @returns {string} Computed `rgb()` value of the token.
 */
function tokenColor(scope: HTMLElement, token: string): string {
  const probe: HTMLSpanElement = document.createElement('span');
  probe.style.color = `var(--${token})`;
  scope.append(probe);
  const color: string = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/**
 * Function colorOf
 *
 * @description
 * Reads the computed `color` of an element the story expects to exist.
 *
 * @param {Element | null} element - Element to read, typically an `ng-icon`.
 *
 * @returns {string} Computed `rgb()` color of the element.
 *
 * @throws {Error} When the element is missing.
 */
function colorOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).color;
} /* The consumer's controls in the header and the footer: full in the expanded sidebar, icon-only
   in the rail (the consumer owns the state). */
/**
 * Constant HEADER
 *
 * @description
 * Header markup shared by the sidebar examples.
 *
 * @type {string}
 */
const HEADER: string = `
  <cw-sidebar-header>
    @if (sb.rail()) {
      <button cwButton variant="ghost" size="icon" aria-label="Changer d'instance : Cadenway">
        <span class="flex size-7 items-center justify-center rounded-md bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground" aria-hidden="true">C</span>
      </button>
      <button cwButton variant="ghost" size="icon" class="text-muted-foreground" aria-label="Rechercher">
        <ng-icon name="phosphorMagnifyingGlassBold" />
      </button>
    } @else {
      <div class="flex h-9 items-center gap-1">
        <button type="button" class="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset">
          <span class="flex size-7 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground" aria-hidden="true">C</span>
          <span class="flex min-w-0 flex-col"><span class="truncate text-sm leading-4 font-semibold">Cadenway</span><span class="truncate text-xs text-muted-foreground">atelier.exemple.fr</span></span>
          <ng-icon name="phosphorCaretUpDownBold" class="ml-auto [--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
        </button>
        <button cwButton variant="ghost" size="icon-sm" cwSidebarToggle><ng-icon name="phosphorSidebarSimpleBold" /></button>
      </div>
      <button cwButton variant="outline" class="w-full justify-start font-normal text-muted-foreground">
        <ng-icon name="phosphorMagnifyingGlassBold" />Rechercher…
        <span class="ml-auto inline-flex gap-1"><kbd cwKbd>Ctrl</kbd><kbd cwKbd>K</kbd></span>
      </button>
    }
  </cw-sidebar-header>`;

/**
 * Constant NAVIGATION
 *
 * @description
 * Navigation groups and spaces shared by the sidebar examples.
 *
 * @type {string}
 */
const NAVIGATION: string = `
  <cw-sidebar-group>
    <a cwSidebarItem href="#" icon="phosphorHouseBold" (click)="$event.preventDefault()">Accueil</a>
    <a cwSidebarItem href="#" icon="phosphorTrayBold" [count]="3" countLabel="3 non lus" (click)="$event.preventDefault()">Boîte de réception</a>
    <a cwSidebarItem href="#" icon="phosphorCheckSquareBold" [count]="12" countLabel="12 ouvertes" (click)="$event.preventDefault()">Mes tâches</a>
  </cw-sidebar-group>
  <cw-sidebar-group label="Espaces">
    <button cwButton variant="ghost" size="icon-xs" cwSidebarGroupAction class="text-muted-foreground" aria-label="Créer un espace">
      <ng-icon name="phosphorPlusBold" />
    </button>
    <cw-sidebar-space name="Produit" icon="phosphorRocketBold" color="amethyste" [count]="89" [expanded]="true">
      <button cwButton variant="ghost" size="icon-xs" cwSidebarSpaceAction class="text-muted-foreground" aria-label="Modifier l'espace Produit"><ng-icon name="phosphorPencilSimpleBold" /></button>
      <button cwButton variant="ghost" size="icon-xs" cwSidebarSpaceAction class="text-muted-foreground" aria-label="Vue d'ensemble de Produit"><ng-icon name="phosphorSquaresFourBold" /></button>
      <a cwSidebarItem href="#" icon="phosphorListBulletsBold" [count]="18" active (click)="$event.preventDefault()">Sprint 14</a>
      <a cwSidebarItem href="#" icon="phosphorStackBold" [count]="64" (click)="$event.preventDefault()">Backlog</a>
      <a cwSidebarItem href="#" icon="phosphorBugBold" [count]="7" (click)="$event.preventDefault()">Bugs</a>
    </cw-sidebar-space>
    <cw-sidebar-space name="Marketing" icon="phosphorMegaphoneBold" color="cornaline" [count]="32">
      <a cwSidebarItem href="#" icon="phosphorListBulletsBold" [count]="23" (click)="$event.preventDefault()">Lancement v2</a>
      <a cwSidebarItem href="#" icon="phosphorListBulletsBold" [count]="9" (click)="$event.preventDefault()">Contenus</a>
    </cw-sidebar-space>
    <cw-sidebar-space name="Opérations" color="ardoise" [count]="5">
      <a cwSidebarItem href="#" icon="phosphorListBulletsBold" [count]="5" (click)="$event.preventDefault()">Astreinte</a>
    </cw-sidebar-space>
  </cw-sidebar-group>`;

/**
 * Constant FOOTER
 *
 * @description
 * Progress and account markup shared by the sidebar examples.
 *
 * @type {string}
 */
const FOOTER: string = `
  <cw-sidebar-footer>
    @if (sb.rail()) {
      <button cwButton variant="ghost" size="icon" aria-haspopup="menu"><cw-avatar name="Léa Martin" size="sm" /></button>
    } @else {
      <div class="grid gap-1.5 px-1">
        <div class="flex items-center justify-between text-xs"><span class="font-medium">Sprint 14</span><span class="text-muted-foreground tabular-nums">68 %</span></div>
        <cw-progress ariaLabel="Avancement du sprint 14" variant="success" size="sm" [value]="68" />
        <div class="text-xs text-muted-foreground">Fin le 20 nov. · 6 jours</div>
      </div>
      <button type="button" aria-haspopup="menu" class="flex h-11 w-full min-w-0 items-center gap-2.5 rounded-md px-1.5 text-left text-sm transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset">
        <cw-avatar name="Léa Martin" size="sm" />
        <span class="grid min-w-0 flex-1 leading-tight"><span class="truncate font-medium">Léa Martin</span><span class="truncate text-xs text-muted-foreground">Administratrice</span></span>
        <ng-icon name="phosphorDotsThreeBold" class="ml-auto [--ng-icon__color:var(--muted-foreground)]" aria-hidden="true" />
      </button>
    }
  </cw-sidebar-footer>`;

/* The sidebar next to its content, in a 528 px frame (the preview's). The landmark names differ
   per theme: the stories render every copy twice on one page. */
/**
 * Function frame
 *
 * @description
 * Builds a sidebar beside its content in the example frame.
 *
 * @param {CwSidebarState} state - Initial sidebar state.
 * @param {CwSidebarCollapsible} collapsible - Collapse behavior, defaulting to the icon rail.
 * @param {string} options - Extra attributes of the sidebar, such as `overlayBelow="lg"`.
 * @returns {string} Angular template for the framed example.
 */
function frame(
  state: CwSidebarState,
  collapsible: CwSidebarCollapsible = 'icon',
  options: string = '',
): string {
  return `
    <div class="relative flex h-[528px] w-full max-w-xl overflow-hidden rounded-lg border">
      <cw-sidebar #sb="cwSidebar" [state]="'${state}'" collapsible="${collapsible}" ${options}
                  [ariaLabel]="cwTheme === 'light' ? 'Navigation principale' : 'Navigation principale, thème sombre'">
        ${HEADER}
        ${NAVIGATION}
        ${FOOTER}
      </cw-sidebar>
      <div class="min-w-0 flex-1 bg-background p-5">
        <div class="mb-4 flex items-center gap-2">
          @if (sb.collapsed()) {
            <button cwButton variant="ghost" size="icon-sm" class="text-muted-foreground" [cwSidebarToggle]="sb"><ng-icon name="phosphorSidebarSimpleBold" /></button>
          }
          <span class="text-xs text-muted-foreground">Produit › Sprint 14</span>
        </div>
        <h2 class="text-2xl font-semibold tracking-tight">Sprint 14</h2>
        <p class="mt-1 text-sm text-muted-foreground">18 tâches ouvertes · fin le 20 nov.</p>
      </div>
    </div>`;
}

/** Expanded: folding spaces, the current item, counts, sprint progress, account. */
export const Expanded: Story = {
  render: () => ({ template: frame('expanded') }),
};

/**
 * A current item whose Bold icon has no Fill twin (mockup `App.dc.html`, a favorite saved view: the
 * funnel stays Bold): the item keeps its icon instead of drawing a blank one. `activeIcon` names
 * another current icon, `[activeIcon]="null"` keeps the icon on purpose.
 */
export const CurrentWithoutFill: Story = {
  render: () => ({
    template: `
      <div class="relative flex h-40 w-full max-w-xs overflow-hidden rounded-lg border">
        <cw-sidebar collapsible="none" [ariaLabel]="cwTheme === 'light' ? 'Favoris' : 'Favoris, thème sombre'">
          <cw-sidebar-group label="Favoris">
            <a cwSidebarItem href="#bugs" icon="phosphorFunnelSimpleBold" active>Bugs ouverts</a>
            <a cwSidebarItem href="#backlog" icon="phosphorListBulletsBold">Backlog</a>
          </cw-sidebar-group>
        </cw-sidebar>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const current: HTMLElement = within(light(canvasElement)).getByRole('link', {
      name: 'Bugs ouverts',
    });
    await expect(current.querySelector('ng-icon svg')).not.toBeNull();
  },
};

/**
 * A private space with its lock next to the name (`cwSidebarSpaceBadge`, mockup `App.dc.html`,
 * « Espace privé ») and lists in their colors (`color`, mockup `listIcon`): a colored list keeps
 * its hue when current.
 */
export const ColorsAndBadges: Story = {
  render: () => ({
    template: `
      <div class="relative flex h-56 w-full max-w-xs overflow-hidden rounded-lg border">
        <cw-sidebar collapsible="none" [ariaLabel]="cwTheme === 'light' ? 'Espaces' : 'Espaces, thème sombre'">
          <cw-sidebar-group label="Espaces">
            <cw-sidebar-space name="Direction" color="grenat" [count]="12" [expanded]="true">
              <ng-template cwSidebarSpaceBadge><span role="img" aria-label="Espace privé" class="flex text-muted-foreground"><ng-icon name="phosphorLockSimpleBold" class="[--ng-icon__size:0.75rem]" /></span></ng-template>
              <a cwSidebarItem href="#" icon="phosphorListBulletsBold" color="jade" [count]="8" active (click)="$event.preventDefault()">Budget 2025</a>
              <a cwSidebarItem href="#" icon="phosphorStackBold" color="azur" [count]="4" (click)="$event.preventDefault()">Recrutements</a>
            </cw-sidebar-space>
          </cw-sidebar-group>
        </cw-sidebar>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    await expect(
      within(scope).getByRole('button', { name: /Direction Espace privé/ }),
    ).toBeInTheDocument();
    await expect(within(scope).getByRole('link', { name: /Budget 2025/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    for (const [name, token] of [
      [/Budget 2025/, 'jade'],
      [/Recrutements/, 'azur'],
    ] as const) {
      const icon: HTMLElement | null = within(scope)
        .getByRole('link', { name })
        .querySelector('ng-icon');
      await expect(icon).not.toBeNull();
      await expect(colorOf(icon)).toBe(tokenColor(scope, token));
    }
  },
};

/** Long space names and their privacy badge share the row with projected actions. */
export const LongNamesWithActions: Story = {
  render: () => ({
    props: {
      names: [
        'Retours et assistance aux commerçants',
        'DocumentationOpérationnelleDesRetoursMarchands',
      ],
    },
    template: `
      <div class="relative flex h-48 w-full max-w-xs overflow-hidden rounded-lg border">
        <cw-sidebar collapsible="none" [ariaLabel]="cwTheme === 'light' ? 'Espaces et actions' : 'Espaces et actions, thème sombre'">
          <cw-sidebar-group label="Espaces">
            @for (name of names; track name) {
              <cw-sidebar-space [name]="name" icon="phosphorRocketBold" color="amethyste" [count]="243">
                <ng-template cwSidebarSpaceBadge><span role="img" aria-label="Espace privé" class="flex text-muted-foreground"><ng-icon name="phosphorLockSimpleBold" class="[--ng-icon__size:0.75rem]" /></span></ng-template>
                <button cwButton variant="ghost" size="icon-xs" cwSidebarSpaceAction [attr.aria-label]="'Modifier : ' + name"><ng-icon name="phosphorPencilSimpleBold" /></button>
                <a cwButton variant="ghost" size="icon-xs" cwSidebarSpaceAction href="#overview" [attr.aria-label]="'Vue d’ensemble : ' + name" (click)="$event.preventDefault()"><ng-icon name="phosphorSquaresFourBold" /></a>
              </cw-sidebar-space>
            }
            <cw-sidebar-space name="Opérations" color="ardoise" [count]="32" />
          </cw-sidebar-group>
        </cw-sidebar>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    for (const name of [
      'Retours et assistance aux commerçants',
      'DocumentationOpérationnelleDesRetoursMarchands',
    ]) {
      const trigger: HTMLElement = within(scope).getByRole('button', {
        name: name + ' Espace privé 243',
      });
      const label: HTMLElement = within(trigger).getByTitle(name);
      const badge: HTMLElement = within(trigger).getByRole('img', { name: 'Espace privé' });
      const count: HTMLElement = within(trigger).getByText('243');
      const edit: HTMLElement = within(scope).getByRole('button', { name: 'Modifier : ' + name });
      const overview: HTMLElement = within(scope).getByRole('link', {
        name: 'Vue d’ensemble : ' + name,
      });
      const actions: HTMLElement | null = edit.parentElement;
      if (!actions) throw new Error('Sidebar action slot missing');

      trigger.focus();
      await waitFor(() => expect(getComputedStyle(actions).opacity).toBe('1'));
      await waitFor(() => expect(getComputedStyle(count).opacity).toBe('0'));
      await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
        badge.getBoundingClientRect().left,
      );
      await expect(badge.getBoundingClientRect().right).toBeLessThanOrEqual(
        actions.getBoundingClientRect().left,
      );

      await userEvent.tab();
      await expect(edit).toHaveFocus();
      await userEvent.tab();
      await expect(overview).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(edit).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(trigger).toHaveFocus();
    }

    const actionless: HTMLElement = within(scope).getByRole('button', { name: 'Opérations 32' });
    actionless.focus();
    await expect(getComputedStyle(within(actionless).getByText('32')).opacity).toBe('1');
  },
};

/** Collapsed to the icon rail: icons only, a tooltip on hover and focus, the count as a dot. */ export const Collapsed: Story =
  {
    render: () => ({ template: frame('collapsed') }),
    play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
      const scope: HTMLElement = light(canvasElement);
      const inbox: HTMLElement = within(scope).getByRole('link', {
        name: 'Boîte de réception, 3 non lus',
      });
      const home: HTMLElement = within(scope).getByRole('link', { name: 'Accueil' });

      home.focus();
      await userEvent.tab();
      await expect(inbox).toHaveFocus();
      await waitFor(() =>
        expect(within(scope).getByRole('tooltip')).toHaveTextContent('Boîte de réception · 3'),
      );
      await userEvent.tab();
      await waitFor(() => expect(within(scope).queryByText('Boîte de réception · 3')).toBeNull());
    },
  };

/** `collapsible="offcanvas"`, collapsed: the sidebar leaves the screen, the toggle stays. */
export const Offcanvas: Story = {
  render: () => ({ template: frame('collapsed', 'offcanvas') }),
};

/**
 * `overlayBelow="lg"` and `backdrop="container"`, the application shell of the mockup
 * (`App.dc.html`): in a 768 to 1023 px viewport the sidebar starts hidden and, once expanded,
 * floats over the content with a shadow, closed by Escape or a click outside; on a phone its
 * backdrop stays inside the frame. At desktop width it is the expanded sidebar.
 */
export const TabletOverlay: Story = {
  render: () => ({
    template: frame('expanded', 'icon', 'overlayBelow="lg" backdrop="container"'),
  }),
};

/** → and ← open and close a space; Ctrl B folds the sidebar to its rail and back. */
export const Keyboard: Story = {
  render: () => ({ template: frame('expanded') }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string | RegExp }) => HTMLElement;
      queryByRole: (role: string, options: { name: string | RegExp }) => HTMLElement | null;
    } = within(light(canvasElement));
    const marketing: HTMLElement = scope.getByRole('button', { name: /Marketing/ });

    marketing.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(marketing).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(marketing).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{Control>}b{/Control}');
    await waitFor(() =>
      expect(scope.getByRole('link', { name: 'Boîte de réception, 3 non lus' })).toBeVisible(),
    );
    // The lists of the spaces leave the accessibility tree in the rail (`inert`).
    await expect(scope.queryByRole('link', { name: /Sprint 14/ })).toBeNull();

    await userEvent.keyboard('{Control>}b{/Control}');
    await waitFor(() => expect(scope.getByRole('link', { name: /Sprint 14/ })).toBeVisible());
  },
};
