import { provideCadenwayIcons } from '@cadenway/icons';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorChartBarBold,
  phosphorCheckSquareBold,
  phosphorFileTextBold,
  phosphorHouseBold,
  phosphorMagnifyingGlassBold,
  phosphorMegaphoneBold,
  phosphorMoonBold,
  phosphorRocketBold,
  phosphorSquaresFourBold,
  phosphorTargetBold,
  phosphorTrayBold,
} from '@ng-icons/phosphor-icons/bold';
import {
  phosphorChartBarFill,
  phosphorCheckSquareFill,
  phosphorFileTextFill,
  phosphorHouseFill,
  phosphorSquaresFourFill,
} from '@ng-icons/phosphor-icons/fill';
import {
  type Meta,
  type StoryObj,
  applicationConfig,
  moduleMetadata,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAppRailFooter } from './app-rail-footer/app-rail-footer.component';
import { CwAppRailGroup } from './app-rail-group/app-rail-group.component';
import { CwAppRailItem } from './app-rail-item/app-rail-item.component';
import { CwAppRailSeparator } from './app-rail-separator/app-rail-separator.component';
import { CwAppRail } from './app-rail.component';

/**
 * Constant meta
 *
 * @description
 * The applications rail of the app shell, in the light and the dark theme. Items, labels and counts
 * are the mockup's (`App.dc.html`); the brick knows none of them.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/AppRail',
  parameters: {
    // The organization switcher and the account button show initials (“AN”, “CM”) and are
    // named by the full name, as in the mockup: axe's experimental Label in Name rule flags that
    // pair. Every other item is an icon, which this rule leaves alone.
    a11y: {
      config: {
        rules: [
          {
            id: 'label-content-name-mismatch',
            selector: 'nav [aria-haspopup="menu"]',
            enabled: false,
          },
        ],
      },
    },
  },
  decorators: [
    moduleMetadata({
      imports: [
        CwAppRail,
        CwAppRailGroup,
        CwAppRailSeparator,
        CwAppRailFooter,
        CwAppRailItem,
        CwAvatar,
        NgIcon,
      ],
    }),
    applicationConfig({
      providers: [
        provideCadenwayIcons(),
        provideIcons({
          phosphorChartBarBold,
          phosphorChartBarFill,
          phosphorCheckSquareBold,
          phosphorCheckSquareFill,
          phosphorFileTextBold,
          phosphorFileTextFill,
          phosphorHouseBold,
          phosphorHouseFill,
          phosphorMagnifyingGlassBold,
          phosphorMegaphoneBold,
          phosphorMoonBold,
          phosphorRocketBold,
          phosphorSquaresFourBold,
          phosphorSquaresFourFill,
          phosphorTargetBold,
          phosphorTrayBold,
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
 * Storybook configuration for the rail examples.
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
 *
 * @returns {HTMLElement} Light theme section.
 *
 * @throws {Error} When the light theme section is missing.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Constant RAIL
 *
 * @description
 * The mockup's rail: organization switcher, applications with the inbox count, two favorite
 * spaces, then search, theme and account at the bottom.
 *
 * @type {string}
 */
const RAIL: string = `
  <nav cwAppRail [ariaLabel]="cwTheme === 'dark' ? 'Applications, dark theme' : 'Applications'">
    <cw-app-rail-group desktopOnly>
      <button cwAppRailItem variant="primary" aria-haspopup="menu"><span cwAppRailItemMedia>AN</span>Atelier Nord</button>
    </cw-app-rail-group>
    <cw-app-rail-separator />
    <cw-app-rail-group>
      <a cwAppRailItem href="#home" icon="phosphorHouseBold" current>Home</a>
      <button cwAppRailItem icon="phosphorTrayBold" activeIcon="phosphorTrayBold" badge="3" badgeLabel="3 unread">Inbox</button>
      <a cwAppRailItem href="#mine" icon="phosphorCheckSquareBold">My tasks</a>
      <a cwAppRailItem href="#spaces" icon="phosphorSquaresFourBold">Spaces</a>
      <a cwAppRailItem href="#dash" icon="phosphorChartBarBold">Dashboards</a>
      <a cwAppRailItem href="#goals" icon="phosphorTargetBold" activeIcon="phosphorTargetBold">Goals</a>
      <a cwAppRailItem href="#docs" icon="phosphorFileTextBold">Documents</a>
    </cw-app-rail-group>
    <cw-app-rail-separator />
    <cw-app-rail-group desktopOnly>
      <a cwAppRailItem href="#product" icon="phosphorRocketBold">Product</a>
      <a cwAppRailItem href="#marketing" icon="phosphorMegaphoneBold">Marketing</a>
    </cw-app-rail-group>
    <cw-app-rail-footer>
      <button cwAppRailItem icon="phosphorMagnifyingGlassBold" tooltip="Search" [shortcut]="['Ctrl', 'K']">Search (Ctrl K)</button>
      <button cwAppRailItem icon="phosphorMoonBold" desktopOnly>Dark theme</button>
      <button cwAppRailItem aria-haspopup="menu"><cw-avatar cwAppRailItemMedia name="Camille Martin" size="sm" presence="online" aria-hidden="true" />Camille Martin, online</button>
    </cw-app-rail-footer>
  </nav>`;

/** The rail at the left of the shell, from 768 px: 56 px wide, its footer pushed to the bottom. */
export const Default: Story = {
  render: () => ({
    template: `<div class="flex h-[34rem] rounded-lg border border-border bg-canvas">${RAIL}</div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const rail: HTMLElement = within(light(canvasElement)).getByRole('navigation', {
      name: 'Applications',
    });
    await expect(within(rail).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(within(rail).getByRole('button', { name: 'Inbox, 3 unread' })).toBeVisible();
  },
};

/** A full-size logo follows the link or button corners, independently of the focus ring and badge. */
export const OrganizationMedia: Story = {
  render: () => ({
    props: {
      logo: `data:image/svg+xml,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><rect width="36" height="36" fill="navy"/><circle cx="18" cy="18" r="8" fill="pink"/></svg>',
      )}`,
    },
    template: `
      <div class="flex items-center gap-3 p-3">
        <button cwAppRailItem badge="2">
          <span cwAppRailItemMedia class="contents"><img [src]="logo" alt="" class="size-full object-contain" /></span>
          Switch organization
        </button>
        <a cwAppRailItem href="#home">
          <img cwAppRailItemMedia [src]="logo" alt="" class="size-full object-contain" />
          Back to the app
        </a>
        <button cwAppRailItem><cw-avatar cwAppRailItemMedia name="Camille Martin" [src]="logo" presence="online" />My account</button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const button: HTMLElement = within(scope).getByRole('button', {
      name: 'Switch organization, 2',
    });
    const link: HTMLElement = within(scope).getByRole('link', { name: 'Back to the app' });
    for (const item of [button, link]) {
      const image: HTMLImageElement | null = item.querySelector('img');
      if (!image) throw new Error('Logo missing');
      await image.decode();
      item.scrollIntoView({ block: 'center' });
      const bounds: DOMRect = item.getBoundingClientRect();
      await expect(image.getBoundingClientRect().width).toBeCloseTo(bounds.width);
      await expect(
        document.elementsFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2),
      ).toContain(image);
      await expect(document.elementsFromPoint(bounds.left, bounds.top)).not.toContain(image);
      await expect(getComputedStyle(item).overflow).toBe('visible');
    }
    await expect(within(button).getByText('2', { exact: true })).toBeVisible();
    const avatar: HTMLElement | null = within(scope)
      .getByRole('button', { name: 'My account' })
      .querySelector('cw-avatar');
    if (!avatar?.parentElement) throw new Error('Avatar missing');
    await expect(getComputedStyle(avatar.parentElement).overflow).toBe('visible');
    button.focus();
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** Keyboard: Tab walks the items in order; the focused item shows its tooltip on the right. */
export const KeyboardTooltip: Story = {
  render: () => ({
    template: `<div class="flex h-[34rem] rounded-lg border border-border bg-canvas">${RAIL}</div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const rail: HTMLElement = within(light(canvasElement)).getByRole('navigation', {
      name: 'Applications',
    });
    within(rail).getByRole('button', { name: 'Atelier Nord' }).focus();
    await userEvent.tab();
    await expect(within(rail).getByRole('link', { name: 'Home' })).toHaveFocus();
    await waitFor(() =>
      expect(within(document.body).getByRole('tooltip')).toHaveTextContent('Home'),
    );
    await userEvent.tab();
    await expect(within(rail).getByRole('button', { name: 'Inbox, 3 unread' })).toHaveFocus();
  },
};

/**
 * Below 768 px the rail is a 56 px tab bar fixed at the bottom of the screen: the applications,
 * search and account share one row; the switcher, the spaces and the theme stay on the desktop.
 */
export const PhoneTabBar: Story = {
  parameters: { themes: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => ({
    template: `<div data-theme="light" class="min-h-[22rem] bg-canvas pb-14 text-foreground">${RAIL}</div>`,
  }),
};

/**
 * `phoneLayout="column"`: the settings screens keep the 56 px column below 768 px, every group,
 * separator and item included (mockup `Compte.dc.html`, `Organisation.dc.html`).
 */
export const PhoneColumn: Story = {
  parameters: { themes: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => ({
    template: `<div data-theme="light" class="flex h-[34rem] bg-canvas text-foreground">${RAIL.replace(
      '<nav cwAppRail',
      '<nav cwAppRail phoneLayout="column"',
    )}</div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const rail: HTMLElement = within(canvasElement).getByRole('navigation', {
      name: 'Applications',
    });
    await expect(within(rail).getByRole('button', { name: 'Dark theme' })).toBeVisible();
    await expect(within(rail).getByRole('link', { name: 'Product' })).toBeVisible();
  },
};

/**
 * The inbox open: its item is current and, without `activeIcon`, draws the tray's Fill twin
 * (`phosphorTrayFill`, now registered by `@cadenway/icons`), as the other applications do.
 */
export const InboxOpen: Story = {
  render: () => ({
    template: `<div class="flex h-[34rem] rounded-lg border border-border bg-canvas">${RAIL.replace(
      '<a cwAppRailItem href="#home" icon="phosphorHouseBold" current>Home</a>',
      '<a cwAppRailItem href="#home" icon="phosphorHouseBold">Home</a>',
    ).replace(
      'icon="phosphorTrayBold" activeIcon="phosphorTrayBold"',
      'icon="phosphorTrayBold" current',
    )}</div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const rail: HTMLElement = within(light(canvasElement)).getByRole('navigation', {
      name: 'Applications',
    });
    const inbox: HTMLElement = within(rail).getByRole('button', {
      name: 'Inbox, 3 unread',
    });
    await expect(inbox).toHaveAttribute('aria-current', 'page');
    // An unregistered name renders an empty `ng-icon`: the Fill twin is drawn.
    await expect(inbox.querySelector('ng-icon svg')).toBeInTheDocument();
  },
};
