import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { CwButton } from '@cadenway/ui/components/button';

import { CwKbdGroup } from './kbd-group/kbd-group.directive';
import { CwKbd } from './kbd.directive';
import { CwShortcut } from './shortcut/shortcut.component';

/**
 * Constant meta
 *
 * @description
 * Kbd, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the mockup (`App.dc.html`) and the sheet.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Kbd',
  decorators: [moduleMetadata({ imports: [CwButton, CwKbd, CwKbdGroup, CwShortcut] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration used for keyboard key and shortcut examples.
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
 * Function dark
 *
 * @description
 * Locates the dark-theme copy rendered by the shared Storybook preview decorator.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme examples.
 *
 * @returns {HTMLElement} Element containing the dark-theme example.
 *
 * @throws {Error} When the expected dark-theme scope is missing.
 */
function dark(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null = canvasElement.querySelector<HTMLElement>('[data-theme="dark"]');
  if (!scope) throw new Error('Dark theme scope missing');
  return scope;
}

/**
 * Function keyIn
 *
 * @description
 * Finds the key drawn inside a button of the buttons story.
 *
 * @param {HTMLElement} button - Button holding one key.
 *
 * @returns {HTMLElement} The first `kbd` of the button.
 *
 * @throws {Error} When the button holds no key.
 */
function keyIn(button: HTMLElement): HTMLElement {
  const key: HTMLElement | null = button.querySelector<HTMLElement>('kbd[cwKbd]');
  if (!key) throw new Error('Key missing');
  return key;
}

/** Single keys: letters, named keys in full, arrows. */
export const Keys: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <kbd cwKbd>C</kbd><kbd cwKbd>?</kbd><kbd cwKbd>Échap</kbd><kbd cwKbd>Entrée</kbd>
        <kbd cwKbd>Tab</kbd><kbd cwKbd>Suppr</kbd><kbd cwKbd>↑</kbd><kbd cwKbd>↓</kbd>
      </div>`,
  }),
};

/** A combination (keys side by side, no « + ») and a sequence (« puis » between the steps). */
export const CombinationAndSequence: Story = {
  render: () => ({
    template: `
      <div class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm">
        <kbd cwKbdGroup><kbd cwKbd>Ctrl</kbd><kbd cwKbd>K</kbd></kbd>
        <span class="text-xs text-muted-foreground">Windows, Linux</span>
        <kbd cwKbdGroup><kbd cwKbd>⌘</kbd><kbd cwKbd>K</kbd></kbd>
        <span class="text-xs text-muted-foreground">macOS</span>
        <kbd cwKbdGroup><kbd cwKbd>Ctrl</kbd><kbd cwKbd>Maj</kbd><kbd cwKbd>P</kbd></kbd>
        <span class="text-xs text-muted-foreground">trois touches</span>
        <cw-shortcut keys="g i" />
        <span class="text-xs text-muted-foreground">séquence</span>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(light(canvasElement)).getByText('G puis I')).toBeInTheDocument();
  },
};

/** The four sizes: `sm` 16 px (palette footer), `default` 18 px, `lg` 20 px, `xl` 24 px (shortcuts
 *  dialog). */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-6">
        <cw-shortcut keys="ctrl+K" size="sm" />
        <cw-shortcut keys="ctrl+K" />
        <cw-shortcut keys="ctrl+K" size="lg" />
        <cw-shortcut keys="ctrl+K" size="xl" />
      </div>`,
  }),
};

/** In a menu item, on the right (`ml-auto`). */
export const InMenu: Story = {
  render: () => ({
    template: `
      <div class="w-60 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md">
        <div class="flex items-center gap-2 rounded-md bg-accent px-2 py-1.5 text-sm">
          Supprimer <cw-shortcut class="ml-auto" keys="delete" />
        </div>
      </div>`,
  }),
};

/** `inverse` inside a tooltip: name of the action, then its shortcut. */
export const InTooltip: Story = {
  render: () => ({
    template: `
      <div class="flex w-max items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background dark:border dark:bg-popover dark:text-popover-foreground dark:[&_kbd]:bg-secondary dark:[&_kbd]:text-muted-foreground">
        Rechercher <cw-shortcut keys="mod+K" variant="inverse" size="sm" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(light(canvasElement)).getByText('Contrôle K')).toBeInTheDocument();
  },
};

/** In a sentence (`align-middle`) and in the shortcuts dialog (`xl`, mockup « Raccourcis
 *  clavier »). */
export const InText: Story = {
  render: () => ({
    template: `
      <div class="grid gap-3">
        <p class="text-sm text-muted-foreground">Appuyez sur <kbd cwKbd>?</kbd> pour afficher tous les raccourcis.</p>
        <dl class="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 text-sm [&>dd]:justify-self-end">
          <dt>Créer une tâche</dt><dd><cw-shortcut keys="c" size="xl" /></dd>
          <dt>Aller à la boîte de réception</dt><dd><cw-shortcut keys="g i" size="xl" /></dd>
          <dt>Fermer le panneau</dt><dd><cw-shortcut keys="esc" size="xl" /></dd>
        </dl>
      </div>`,
  }),
};

/** A key inside each button variant: the solid `default` and `destructive` buttons draw it as the
 *  inverse key by themselves (mockup `App.dc.html`, « Créer la tâche Ctrl Entrée »), the others keep
 *  the flat key. The play function checks the drawn style in both themes. */
export const InButtons: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <button cwButton>Créer la tâche <cw-shortcut keys="ctrl+enter" /></button>
        <button cwButton variant="destructive">Supprimer <cw-shortcut keys="ctrl+delete" /></button>
        <button cwButton variant="outline">Filtrer <cw-shortcut keys="f" /></button>
        <button cwButton variant="secondary">Dupliquer <cw-shortcut keys="mod+d" /></button>
        <button cwButton variant="ghost">Annuler <cw-shortcut keys="esc" /></button>
        <button cwButton>Rechercher <kbd cwKbd variant="inverse">K</kbd></button>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    for (const scope of [light(canvasElement), dark(canvasElement)]) {
      const buttons: HTMLElement[] = Array.from(scope.querySelectorAll<HTMLElement>('button'));
      for (const solid of [buttons[0], buttons[1], buttons[5]]) {
        const key: HTMLElement = keyIn(solid);
        await expect(key).toHaveClass('group-data-[variant=default]/button:bg-background/15');
        await expect(getComputedStyle(key).borderTopWidth).toBe('0px');
        await expect(getComputedStyle(key).borderBottomWidth).toBe('0px');
        await expect(getComputedStyle(key).borderTopLeftRadius).toBe('4px');
        await expect(getComputedStyle(key).color).toBe(getComputedStyle(solid).color);
        await expect(getComputedStyle(key).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
        await expect(getComputedStyle(key).backgroundColor).not.toBe(
          getComputedStyle(solid).backgroundColor,
        );
      }
      for (const flat of [buttons[2], buttons[3], buttons[4]]) {
        const key: HTMLElement = keyIn(flat);
        await expect(getComputedStyle(key).borderTopWidth).toBe('1px');
        await expect(getComputedStyle(key).borderBottomWidth).toBe('2px');
      }
    }
  },
};
