import { Location } from '@angular/common';
import { Component, PLATFORM_ID, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwPhoneSheets } from '@cadenway/ui/core';
import type { Mock, MockInstance } from 'vitest';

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
 * Component Host
 *
 * @description
 * Hosts menus and records their actions for interaction tests.
 */
@Component({
  imports: [
    CwMenu,
    CwMenuTriggerFor,
    CwMenuItem,
    CwMenuItemCheckbox,
    CwMenuItemRadio,
    CwMenuRadioGroup,
    CwMenuGroup,
    CwMenuLabel,
    CwMenuSeparator,
    CwMenuShortcut,
  ],
  template: `
    <button type="button" aria-label="Task actions" [cwMenuTriggerFor]="actions">…</button>
    <button type="button" [cwMenuTriggerFor]="display">View</button>
    <button type="button" [cwMenuTriggerFor]="organization">Organization</button>
    <button
      #row
      type="button"
      (click)="rowMenu.open({ origin: row, trigger: row, data: 'CAD-482', focus: 'first' })"
    >
      Task
    </button>
    <cw-menu #rowMenu>
      @if (rowMenu.data()) {
        <button cwMenuItem>Open</button>
      }
      <button cwMenuItem>Status</button>
      <button cwMenuItem>Priority</button>
    </cw-menu>

    <cw-menu #organization side="right" sideOffset="12" minWidth="72">
      <button cwMenuItem>Organization settings</button>
    </cw-menu>

    <cw-menu #actions align="end" (closed)="closedCount.set(closedCount() + 1)">
      <cw-menu-label>CAD-482</cw-menu-label>
      <button cwMenuItem (triggered)="log.set([...log(), 'rename'])">
        Rename <cw-menu-shortcut>F2</cw-menu-shortcut>
      </button>
      <button cwMenuItem (triggered)="log.set([...log(), 'duplicate'])">Duplicate</button>
      <button cwMenuItem [cwMenuTriggerFor]="move">Move to…</button>
      <button cwMenuItem disabled (triggered)="log.set([...log(), 'archive'])">Archive</button>
      <cw-menu-separator />
      <button cwMenuItem variant="destructive" (triggered)="log.set([...log(), 'delete'])">
        Delete
      </button>
    </cw-menu>

    <cw-menu #move>
      <button cwMenuItem selected disabled>Sprint 14</button>
      <button cwMenuItem (triggered)="log.set([...log(), 'backlog'])">Backlog</button>
      <button cwMenuItem>Bugs</button>
    </cw-menu>

    <cw-menu #display>
      <cw-menu-group>
        <cw-menu-label inset>Show</cw-menu-label>
        <button cwMenuItemCheckbox [(checked)]="subtasks">Subtasks</button>
      </cw-menu-group>
      <cw-menu-separator />
      <cw-menu-radio-group [(value)]="groupBy">
        <cw-menu-label inset>Group by</cw-menu-label>
        <button cwMenuItemRadio value="status">Status</button>
        <button cwMenuItemRadio value="assignee">Assignee</button>
      </cw-menu-radio-group>
    </cw-menu>
  `,
})
class Host {
  // #region Properties
  /**
   * Property log
   *
   * @description
   * Action names captured by the fixture.
   *
   * @type {WritableSignal<string[]>}
   * @readonly
   */
  public readonly log: WritableSignal<string[]> = signal<string[]>([]);

  /**
   * Property closedCount
   *
   * @description
   * Number of menu close events.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly closedCount: WritableSignal<number> = signal(0);

  /**
   * Property subtasks
   *
   * @description
   * Checked state of the subtask display option.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly subtasks: WritableSignal<boolean> = signal(true);

  /**
   * Property groupBy
   *
   * @description
   * Selected grouping option.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  public readonly groupBy: WritableSignal<string> = signal('status');
  // #endregion
}

/**
 * Component InlineHost
 *
 * @description
 * Hosts an inline menu for keyboard interaction tests.
 */
@Component({
  imports: [CwMenu, CwMenuItem],
  template: `
    <cw-menu inline ariaLabel="Candidate actions">
      <button cwMenuItem (triggered)="count.set(count() + 1)">Open</button>
      <button cwMenuItem>Rename</button>
      <button cwMenuItem>Résumé</button>
    </cw-menu>
  `,
})
class InlineHost {
  // #region Properties
  /**
   * Property count
   *
   * @description
   * Number of inline-menu activations.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly count: WritableSignal<number> = signal(0);
  // #endregion
}

/**
 * Component ValueHost
 *
 * @description
 * Hosts an inline menu whose submenu trigger shows the submenu's current value.
 */
@Component({
  imports: [CwMenu, CwMenuItem, CwMenuItemValue, CwMenuTriggerFor],
  template: `
    <cw-menu inline ariaLabel="Account">
      <button cwMenuItem [cwMenuTriggerFor]="theme">
        Theme <cw-menu-item-value>Dark</cw-menu-item-value>
      </button>
    </cw-menu>
    <cw-menu #theme>
      <button cwMenuItem>Light</button>
      <button cwMenuItem selected>Dark</button>
    </cw-menu>
  `,
})
class ValueHost {}

/**
 * Component TrailingHost
 *
 * @description
 * Hosts an inline menu whose items end with a secondary text, one of them current.
 */
@Component({
  imports: [CwMenu, CwMenuItem],
  template: `
    <cw-menu inline ariaLabel="List">
      <button cwMenuItem>Backlog <span class="ml-auto">Product</span></button>
      <button cwMenuItem selected>Sprint 14 <span class="ml-auto">Product</span></button>
    </cw-menu>
  `,
})
class TrailingHost {}

/**
 * Component LayoutHost
 *
 * @description
 * Hosts an inline menu with a shortcut item and an item that opts into a description.
 */
@Component({
  imports: [CwMenu, CwMenuItem, CwMenuItemRadio, CwMenuRadioGroup, CwMenuShortcut],
  template: `
    <cw-menu inline ariaLabel="Status">
      <button cwMenuItem>Rename <cw-menu-shortcut>F2</cw-menu-shortcut></button>
      <cw-menu-radio-group value="away">
        <button cwMenuItemRadio value="away" description="Notifications stay silent.">Away</button>
      </cw-menu-radio-group>
    </cw-menu>
  `,
})
class LayoutHost {}

/**
 * Component AriaHost
 *
 * @description
 * Hosts items whose callers name or describe them themselves, statically and through bindings,
 * with and without a `description`.
 */
@Component({
  imports: [CwMenu, CwMenuItem],
  template: `
    <span id="external-name">External name</span>
    <span id="external-hint">External help</span>
    <cw-menu inline ariaLabel="Actions">
      <button cwMenuItem aria-label="Rename task">Rename</button>
      <button cwMenuItem aria-label="Duplicate task" description="Copies the subtasks.">
        Duplicate
      </button>
      <button cwMenuItem aria-labelledby="external-name">Archive</button>
      <button cwMenuItem aria-labelledby="external-name" description="Hides the task.">Move</button>
      <button cwMenuItem aria-describedby="external-hint">Copy link</button>
      <button cwMenuItem aria-describedby="external-hint" description="Direct link.">Share</button>
      <button
        cwMenuItem
        [attr.aria-label]="label()"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-describedby]="describedBy()"
        [description]="description()"
      >
        Delete
      </button>
    </cw-menu>
  `,
})
class AriaHost {
  // #region Properties
  /**
   * Property label
   *
   * @description
   * Bound `aria-label` of the last item.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly label: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property labelledBy
   *
   * @description
   * Bound `aria-labelledby` of the last item.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly labelledBy: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property describedBy
   *
   * @description
   * Bound `aria-describedby` of the last item.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly describedBy: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property description
   *
   * @description
   * Bound `description` of the last item.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  public readonly description: WritableSignal<string> = signal('');
  // #endregion
}
/**
 * Component RefitHost
 *
 * @description
 * Hosts an overlay menu whose items are shown and hidden through a bound `hidden` attribute, a
 * bound class and a bound inline style, without being added or removed.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem],
  template: `
    <button type="button" [cwMenuTriggerFor]="lists">Lists</button>
    <cw-menu #lists>
      <button cwMenuItem [hidden]="byFirst()">Backlog</button>
      <button cwMenuItem [hidden]="byAttribute()">Sprint 13</button>
      <button cwMenuItem [class.hidden]="byClass()">Sprint 14</button>
      <button cwMenuItem [style.display]="byStyle() ? 'none' : null">Sprint 15</button>
    </cw-menu>
  `,
})
class RefitHost {
  // #region Properties
  /**
   * Property byFirst
   *
   * @description
   * Whether the first item is hidden through the `hidden` attribute.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byFirst: WritableSignal<boolean> = signal(false);

  /**
   * Property byAttribute
   *
   * @description
   * Whether the second item is hidden through the `hidden` attribute.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byAttribute: WritableSignal<boolean> = signal(false);

  /**
   * Property byClass
   *
   * @description
   * Whether the third item is hidden through a `hidden` class.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byClass: WritableSignal<boolean> = signal(false);

  /**
   * Property byStyle
   *
   * @description
   * Whether the fourth item is hidden through an inline `display: none`.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byStyle: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Component SubmenuRefitHost
 *
 * @description
 * Hosts a menu whose first item opens a submenu and can be hidden through a bound `hidden`.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem],
  template: `
    <button type="button" [cwMenuTriggerFor]="parent">Parent</button>
    <cw-menu #parent>
      <button cwMenuItem [cwMenuTriggerFor]="child" [hidden]="hideTrigger()">Move to…</button>
      <button cwMenuItem [hidden]="hideArchive()">Archive</button>
      <button cwMenuItem>Rename</button>
    </cw-menu>
    <cw-menu #child>
      <button cwMenuItem>Backlog</button>
      <button cwMenuItem>Bugs</button>
    </cw-menu>
  `,
})
class SubmenuRefitHost {
  // #region Properties
  /**
   * Property hideArchive
   *
   * @description
   * Whether the second item is hidden.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly hideArchive: WritableSignal<boolean> = signal(false);

  /**
   * Property hideTrigger
   *
   * @description
   * Whether the submenu's trigger item is hidden.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly hideTrigger: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Component InlineSubmenuHost
 *
 * @description
 * Hosts an inline menu whose first item opens a submenu; the first two items can be hidden.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem],
  template: `
    <cw-menu inline ariaLabel="Online">
      <button cwMenuItem [cwMenuTriggerFor]="child" [hidden]="hideTrigger()">Move to…</button>
      <button cwMenuItem [hidden]="hideArchive()">Archive</button>
      <button cwMenuItem>Rename</button>
    </cw-menu>
    <cw-menu #child>
      <button cwMenuItem>Backlog</button>
      <button cwMenuItem>Bugs</button>
    </cw-menu>
  `,
})
class InlineSubmenuHost {
  // #region Properties
  /**
   * Property hideTrigger
   *
   * @description
   * Whether the submenu's trigger item is hidden.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly hideTrigger: WritableSignal<boolean> = signal(false);

  /**
   * Property hideArchive
   *
   * @description
   * Whether the second item is hidden.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly hideArchive: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Component InlineAncestorHost
 *
 * @description
 * Hosts an inline menu whose first item opens a submenu; a class on the `cw-menu` host or on its
 * parent hides that item through a descendant rule, with no mutation inside the panel.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem],
  template: `
    <div [class.hide-trigger]="byAncestor()">
      <cw-menu inline ariaLabel="Online" [class.hide-trigger]="byHost()">
        <button cwMenuItem data-trigger [cwMenuTriggerFor]="child">Move to…</button>
        <button cwMenuItem>Archive</button>
      </cw-menu>
    </div>
    <cw-menu #child>
      <button cwMenuItem>Backlog</button>
      <button cwMenuItem>Bugs</button>
    </cw-menu>
  `,
})
class InlineAncestorHost {
  // #region Properties
  /**
   * Property byHost
   *
   * @description
   * Whether the `cw-menu` host carries the class that hides the trigger.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byHost: WritableSignal<boolean> = signal(false);

  /**
   * Property byAncestor
   *
   * @description
   * Whether the host's parent carries the class that hides the trigger.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly byAncestor: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Component InlineDetailsHost
 *
 * @description
 * Hosts an inline menu inside a `<details>` element whose first item opens a submenu.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem],
  template: `
    <details [open]="opened()">
      <summary>Menu</summary>
      <cw-menu inline ariaLabel="Online">
        <button cwMenuItem [cwMenuTriggerFor]="child">Move to…</button>
        <button cwMenuItem>Archive</button>
      </cw-menu>
    </details>
    <cw-menu #child>
      <button cwMenuItem>Backlog</button>
      <button cwMenuItem>Bugs</button>
    </cw-menu>
  `,
})
class InlineDetailsHost {
  // #region Properties
  /**
   * Property opened
   *
   * @description
   * Whether the `<details>` element is open.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly opened: WritableSignal<boolean> = signal(true);
  // #endregion
}

/**
 * Component VisibilityHost
 *
 * @description
 * Hosts an overlay menu with an item and a group whose `visibility` is hidden, and an item whose
 * `visibility` can be toggled.
 */
@Component({
  imports: [CwMenu, CwMenuTriggerFor, CwMenuItem, CwMenuGroup],
  template: `
    <button type="button" [cwMenuTriggerFor]="lists">Lists</button>
    <cw-menu #lists>
      <button cwMenuItem>Backlog</button>
      <button cwMenuItem style="visibility: hidden">Sprint 13</button>
      <cw-menu-group style="visibility: hidden">
        <button cwMenuItem>Sprint 14</button>
      </cw-menu-group>
      <button cwMenuItem [style.visibility]="invisible() ? 'hidden' : null">Sprint 15</button>
      <button cwMenuItem>Sprint 16</button>
    </cw-menu>
  `,
})
class VisibilityHost {
  // #region Properties
  /**
   * Property invisible
   *
   * @description
   * Whether the fourth item is `visibility: hidden`.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly invisible: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to an element.
 *
 * @param {Element} target - Element receiving the event.
 * @param {string} value - Keyboard key to dispatch.
 * @param {KeyboardEventInit} init - Additional keyboard event options.
 * @returns {KeyboardEvent} Dispatched keyboard event.
 */
function key(target: Element, value: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key: value,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

/**
 * Function menus
 *
 * @description
 * Finds open menu panels in the document.
 * @returns {HTMLElement[]} Open menu panels.
 */
function menus(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));
}

/**
 * Function menuNamed
 *
 * @description
 * Finds an open menu by accessible name.
 *
 * @param {string} name - Accessible name or visible text to match.
 * @returns {HTMLElement} Matching menu panel.
 */
function menuNamed(name: string): HTMLElement {
  const found: HTMLElement | undefined = menus().find((menu: HTMLElement) => {
    const labelledBy: string | null = menu.getAttribute('aria-labelledby');
    const label: HTMLElement | null = labelledBy ? document.getElementById(labelledBy) : null;
    const accessible: string | undefined =
      menu.getAttribute('aria-label') ??
      label?.getAttribute('aria-label') ??
      label?.textContent.trim();
    return accessible === name;
  });
  if (!found) throw new Error(`No open menu named ${name}`);
  return found;
}

/**
 * Function item
 *
 * @description
 * Finds an item in a menu by visible text.
 *
 * @param {ParentNode} container - Menu containing the item.
 * @param {string} name - Accessible name or visible text to match.
 * @returns {HTMLElement} Matching menu item.
 */
function item(container: ParentNode, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    container.querySelectorAll<HTMLElement>(
      '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
    ),
  ).find((element: HTMLElement) => element.textContent.trim().startsWith(name));
  if (!found) throw new Error(`No menu item named ${name}`);
  return found;
}

/**
 * Function button
 *
 * @description
 * Finds a fixture button by accessible label or text.
 *
 * @param {HTMLElement} host - Fixture containing the button.
 * @param {string} name - Accessible name or visible text to match.
 * @returns {HTMLElement} Matching fixture button.
 */
function button(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('button'),
  ).find(
    (element: HTMLElement) =>
      (element.getAttribute('aria-label') ?? element.textContent.trim()) === name,
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

describe('CwMenu', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('opens from its trigger, named by it, and toggles closed on a second click', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();

    const panel: HTMLElement = menuNamed('Task actions');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.dataset['state']).toBe('open');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);

    trigger.click();
    await fixture.whenStable();
    expect(menus()).toHaveLength(0);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(component.closedCount()).toBe(1);
  });

  it('moves through the items with the arrows in a loop, skipping disabled ones', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    key(trigger, 'ArrowDown');
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Task actions');

    expect(document.activeElement).toBe(item(panel, 'Rename'));
    expect(item(panel, 'Rename').hasAttribute('data-highlighted')).toBe(true);

    key(document.activeElement ?? panel, 'ArrowDown');
    key(document.activeElement ?? panel, 'ArrowDown');
    key(document.activeElement ?? panel, 'ArrowDown');
    await fixture.whenStable();
    expect(item(panel, 'Archive').getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(item(panel, 'Delete'));

    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Rename'));
    key(document.activeElement ?? panel, 'End');
    expect(document.activeElement).toBe(item(panel, 'Delete'));
    key(document.activeElement ?? panel, 'Home');
    expect(document.activeElement).toBe(item(panel, 'Rename'));
  });

  it('opens on the last item with ArrowUp', async () => {
    key(button(host, 'Task actions'), 'ArrowUp');
    await fixture.whenStable();
    expect(document.activeElement).toBe(item(menuNamed('Task actions'), 'Delete'));
  });

  it('focuses the first projected item when opening data adds a command', async () => {
    button(host, 'Task').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(item(menuNamed('Task'), 'Open'));
  });

  it('preserves keyboard navigation performed before the projected items settle', async () => {
    button(host, 'Task').click();
    const panel: HTMLElement = menuNamed('Task');
    key(document.activeElement ?? panel, 'End');
    await fixture.whenStable();
    expect(document.activeElement).toBe(item(panel, 'Priority'));
  });

  it('highlights the next item starting with the typed letter', async () => {
    key(button(host, 'Task actions'), 'ArrowDown');
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Task actions');

    key(document.activeElement ?? panel, 'd');
    expect(document.activeElement).toBe(item(panel, 'Duplicate'));
    key(document.activeElement ?? panel, 'a');
    // “Archive” is disabled: the typeahead skips it.
    expect(document.activeElement).toBe(item(panel, 'Duplicate'));
  });

  it('emits triggered and closes every menu on activation, focus back on the trigger', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    trigger.click();
    await fixture.whenStable();

    item(menuNamed('Task actions'), 'Rename').click();
    await fixture.whenStable();

    expect(component.log()).toEqual(['rename']);
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('ignores a disabled item', async () => {
    button(host, 'Task actions').click();
    await fixture.whenStable();

    item(menuNamed('Task actions'), 'Archive').click();
    await fixture.whenStable();

    expect(component.log()).toEqual([]);
    expect(menus()).toHaveLength(1);
  });

  it('closes on Escape and gives the focus back to the trigger', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    key(trigger, 'ArrowDown');
    await fixture.whenStable();

    const escape: KeyboardEvent = key(document.activeElement ?? document.body, 'Escape');
    await fixture.whenStable();

    expect(escape.defaultPrevented).toBe(true);
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes every menu on Tab', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    key(trigger, 'ArrowDown');
    await fixture.whenStable();
    const moveItem: HTMLElement = item(menuNamed('Task actions'), 'Move');
    moveItem.focus();
    key(moveItem, 'ArrowRight');
    await fixture.whenStable();
    expect(menus()).toHaveLength(2);

    key(document.activeElement ?? document.body, 'Tab');
    await fixture.whenStable();

    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on a click outside', async () => {
    button(host, 'Task actions').click();
    await fixture.whenStable();

    document.body.click();
    await fixture.whenStable();

    expect(menus()).toHaveLength(0);
  });

  it('keeps one menu open at a time', async () => {
    button(host, 'Task actions').click();
    await fixture.whenStable();
    button(host, 'View').click();
    await fixture.whenStable();

    expect(menus()).toHaveLength(1);
    expect(menuNamed('View')).toBeTruthy();
    expect(button(host, 'Task actions').getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a submenu with ArrowRight and closes it with ArrowLeft', async () => {
    key(button(host, 'Task actions'), 'ArrowDown');
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Task actions');
    const moveItem: HTMLElement = item(panel, 'Move');
    expect(moveItem.getAttribute('aria-haspopup')).toBe('menu');

    moveItem.focus();
    key(moveItem, 'ArrowRight');
    await fixture.whenStable();

    const submenu: HTMLElement = menuNamed('Move to…');
    expect(moveItem.getAttribute('aria-expanded')).toBe('true');
    // “Sprint 14” is disabled: the first enabled item takes the focus.
    expect(document.activeElement).toBe(item(submenu, 'Backlog'));
    expect(item(submenu, 'Sprint 14').getAttribute('aria-current')).toBe('true');

    key(document.activeElement ?? submenu, 'ArrowLeft');
    await fixture.whenStable();

    expect(menus()).toHaveLength(1);
    expect(document.activeElement).toBe(moveItem);
  });

  it('activates a submenu item and closes the whole chain', async () => {
    const trigger: HTMLElement = button(host, 'Task actions');
    trigger.click();
    await fixture.whenStable();
    item(menuNamed('Task actions'), 'Move').click();
    await fixture.whenStable();

    item(menuNamed('Move to…'), 'Backlog').click();
    await fixture.whenStable();

    expect(component.log()).toEqual(['backlog']);
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('toggles a checkbox item and keeps the menu open', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const subtasks: HTMLElement = item(menuNamed('View'), 'Subtasks');
    expect(subtasks.getAttribute('aria-checked')).toBe('true');

    subtasks.click();
    await fixture.whenStable();

    expect(component.subtasks()).toBe(false);
    expect(subtasks.getAttribute('aria-checked')).toBe('false');
    expect(menus()).toHaveLength(1);
  });

  it('draws the check of a ticked checkbox item after its label', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const subtasks: HTMLElement = item(menuNamed('View'), 'Subtasks');

    expect(subtasks.lastElementChild?.getAttribute('name')).toBe('phosphorCheckBold');
    expect(subtasks.firstChild?.textContent?.trim()).toBe('Subtasks');

    subtasks.click();
    await fixture.whenStable();

    expect(subtasks.querySelector('ng-icon')).toBeNull();
  });

  it('animates and staggers its items only without a reduced-motion preference', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const tokens: string[] = menuNamed('View').className.split(/\s+/);
    const motion: string[] = tokens.filter(
      (token) => token.includes('animate-menu-item') || token.includes('animation-delay'),
    );

    // Both directions, upwards included, and every delay sit behind `motion-safe`, so reduced
    // motion leaves neither an animation nor a delay that would keep an item hidden.
    expect(motion.some((token) => token.includes('animate-menu-item-up'))).toBe(true);
    expect(motion.filter((token) => token.includes('animation-delay'))).toHaveLength(12);
    expect(motion).toContain('motion-safe:[&>*:nth-child(n+12)]:[animation-delay:465ms]');
    expect(motion.every((token) => token.startsWith('motion-safe:'))).toBe(true);
  });

  it('opens at its side offset with its minimum width', async () => {
    button(host, 'Organization').click();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Organization');
    const pane: HTMLElement | null = panel.closest<HTMLElement>('.cdk-overlay-pane');

    // The largest minimum, 288 px, never exceeds the viewport less its margins.
    expect(panel.classList).toContain('min-w-[min(18rem,calc(100vw-1rem))]');
    expect(panel.classList).not.toContain('min-w-72');
    expect(panel.classList).not.toContain('min-w-[min(8rem,calc(100vw-1rem))]');
    expect(pane?.style.transform).toBe('translateX(12px)');
  });

  it('chooses a radio item through its group and keeps the menu open', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('View');

    item(panel, 'Assignee').click();
    await fixture.whenStable();

    expect(component.groupBy()).toBe('assignee');
    expect(item(panel, 'Assignee').getAttribute('aria-checked')).toBe('true');
    expect(item(panel, 'Status').getAttribute('aria-checked')).toBe('false');
    expect(menus()).toHaveLength(1);
  });

  it('draws the check of the chosen radio item after its label, like a selected item', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('View');
    const chosen: HTMLElement = item(panel, 'Status');

    expect(chosen.lastElementChild?.getAttribute('name')).toBe('phosphorCheckBold');
    expect(chosen.firstChild?.textContent?.trim()).toBe('Status');
    expect(item(panel, 'Assignee').querySelector('ng-icon')).toBeNull();
  });

  it('names its groups by their labels', async () => {
    button(host, 'View').click();
    await fixture.whenStable();
    const groups: Element[] = Array.from(menuNamed('View').querySelectorAll('[role="group"]'));

    const names: (string | undefined)[] = groups.map(
      (group: Element) =>
        document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent,
    );
    expect(names.map((name: string | undefined) => name?.trim())).toEqual(['Show', 'Group by']);
  });
});

describe('CwMenu refit on item visibility', () => {
  const ITEM_HEIGHT: number = 32;
  let fixture: ComponentFixture<RefitHost>;
  let component: RefitHost;
  let panel: HTMLElement;
  let measures: number;
  let narrow: boolean;

  /**
   * Function visibleHeight
   *
   * @description
   * Stands for the layout jsdom does not have: the content height is 32 px per item that is
   * neither `hidden`, nor given the `hidden` class, nor `display: none`. A narrow viewport shows
   * the first item only, as a responsive class such as `max-sm:hidden` would, with no mutation.
   *
   * @returns {number} Height of the shown items in pixels.
   */
  function visibleHeight(): number {
    if (narrow) return ITEM_HEIGHT;
    return (
      ITEM_HEIGHT *
      Array.from(panel.querySelectorAll<HTMLElement>('button')).filter(
        (element: HTMLElement) =>
          !element.hidden &&
          !element.classList.contains('hidden') &&
          element.style.display !== 'none',
      ).length
    );
  }

  /**
   * Function nextFrame
   *
   * @description
   * Waits for the animation frame that follows the mutations already made.
   *
   * @returns {Promise<void>} Resolves once that frame ran.
   */
  async function nextFrame(): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(RefitHost);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;
    button(fixture.nativeElement as HTMLElement, 'Lists').click();
    await fixture.whenStable();
    panel = menuNamed('Lists');
    measures = 0;
    narrow = false;
    Object.defineProperty(panel, 'scrollHeight', {
      configurable: true,
      get: (): number => {
        measures += 1;
        return visibleHeight();
      },
    });
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('measures the minimum height again when items are hidden by attribute, class or style', async () => {
    component.byAttribute.set(true);
    await fixture.whenStable();
    await nextFrame();
    expect(panel.style.minHeight).toBe('96px');

    component.byClass.set(true);
    await fixture.whenStable();
    await nextFrame();
    expect(panel.style.minHeight).toBe('64px');

    component.byStyle.set(true);
    await fixture.whenStable();
    await nextFrame();
    expect(panel.style.minHeight).toBe('32px');

    component.byAttribute.set(false);
    component.byClass.set(false);
    component.byStyle.set(false);
    await fixture.whenStable();
    await nextFrame();
    expect(panel.style.minHeight).toBe('96px');
  });

  it('refits once per frame however many items change', async () => {
    const buttons: HTMLElement[] = Array.from(panel.querySelectorAll<HTMLElement>('button'));
    const second: HTMLElement = buttons[1];
    const third: HTMLElement = buttons[2];
    second.hidden = true;
    await Promise.resolve();
    third.classList.add('hidden');
    await Promise.resolve();
    expect(measures).toBe(0);

    await nextFrame();
    expect(measures).toBe(1);
    expect(panel.style.minHeight).toBe('64px');
  });

  it('ignores attributes that cannot change the layout and its own minimum height', async () => {
    const first: HTMLElement = panel.querySelectorAll<HTMLElement>('button')[0];
    first.setAttribute('title', 'Backlog');
    first.setAttribute('aria-label', 'Backlog');
    first.dataset['custom'] = 'x';
    await nextFrame();
    expect(measures).toBe(0);

    first.hidden = true;
    await nextFrame();
    expect(measures).toBe(1);
    await nextFrame();
    expect(measures).toBe(1);
  });

  it('refits once per frame when the viewport resizes, as a breakpoint can hide items', async () => {
    narrow = true;
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    await vi.waitFor(() => {
      expect(panel.style.minHeight).toBe('32px');
    });
    await nextFrame();
    expect(measures).toBe(1);
  });

  it('stops refitting on a resize once the menu closes', async () => {
    button(fixture.nativeElement as HTMLElement, 'Lists').click();
    await fixture.whenStable();
    narrow = true;
    window.dispatchEvent(new Event('resize'));
    await new Promise<void>((resolve: () => void) => {
      setTimeout(resolve, 60);
    });
    await nextFrame();
    expect(measures).toBe(0);
  });

  it('stops refitting once the menu closes', async () => {
    button(fixture.nativeElement as HTMLElement, 'Lists').click();
    await fixture.whenStable();
    component.byAttribute.set(true);
    await fixture.whenStable();
    await nextFrame();
    expect(measures).toBe(0);
  });
});

describe('CwMenu with hidden items', () => {
  let fixture: ComponentFixture<RefitHost>;
  let component: RefitHost;
  let panel: HTMLElement;
  let style: HTMLStyleElement;

  /**
   * Function frames
   *
   * @description
   * Waits for the refit that follows the mutations already made.
   *
   * @returns {Promise<void>} Resolves once the frames ran.
   */
  async function frames(): Promise<void> {
    await fixture.whenStable();
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
  }

  beforeEach(async () => {
    // The `hidden` utility class comes from Tailwind in an application; the spec stands for it.
    style = document.createElement('style');
    style.textContent = '.hidden { display: none; }';
    document.head.append(style);
    fixture = TestBed.createComponent(RefitHost);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;
    key(button(fixture.nativeElement as HTMLElement, 'Lists'), 'ArrowDown');
    await fixture.whenStable();
    panel = menuNamed('Lists');
  });

  afterEach(() => {
    fixture.destroy();
    style.remove();
  });

  it('skips items hidden by attribute, class or style with the arrows', async () => {
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    component.byAttribute.set(true);
    component.byClass.set(true);
    await frames();

    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));
    component.byStyle.set(true);
    await frames();
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    key(document.activeElement ?? panel, 'ArrowUp');
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
  });

  it('skips hidden items with Home, End and the typeahead', async () => {
    component.byAttribute.set(true);
    component.byStyle.set(true);
    await frames();

    key(document.activeElement ?? panel, 'End');
    expect(document.activeElement).toBe(item(panel, 'Sprint 14'));
    key(document.activeElement ?? panel, 'Home');
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    key(document.activeElement ?? panel, 's');
    expect(document.activeElement).toBe(item(panel, 'Sprint 14'));
  });

  it('moves the focus to the next visible item when the focused item is hidden', async () => {
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 13'));

    component.byAttribute.set(true);
    await frames();
    expect(document.activeElement).toBe(item(panel, 'Sprint 14'));
    expect(item(panel, 'Sprint 14').hasAttribute('data-highlighted')).toBe(true);

    component.byClass.set(true);
    await frames();
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));
  });

  it('moves the focus to the previous visible item when no later one is left', async () => {
    key(document.activeElement ?? panel, 'End');
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));

    component.byStyle.set(true);
    await frames();
    expect(document.activeElement).toBe(item(panel, 'Sprint 14'));
  });

  it('moves the focus to the panel when no item is left to show', async () => {
    component.byAttribute.set(true);
    component.byClass.set(true);
    component.byStyle.set(true);
    item(panel, 'Backlog').hidden = true;
    await frames();

    expect(document.activeElement).toBe(panel);
    expect(menus()).toHaveLength(1);
  });
});

describe('CwMenu submenu whose trigger is hidden', () => {
  let fixture: ComponentFixture<SubmenuRefitHost>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SubmenuRefitHost);
    fixture.autoDetectChanges();
    key(button(fixture.nativeElement as HTMLElement, 'Parent'), 'ArrowDown');
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('closes the open submenu and puts the focus on a visible item of the parent', async () => {
    const parent: HTMLElement = menuNamed('Parent');
    key(item(parent, 'Move'), 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(item(menuNamed('Move to…'), 'Backlog'));

    fixture.componentInstance.hideTrigger.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(menus()).toHaveLength(1);
    });
    expect(document.activeElement).toBe(item(parent, 'Archive'));
  });
});

describe('CwMenu detached from outside', () => {
  it('stops watching the viewport and its content once the overlay is disposed', async () => {
    const fixture: ComponentFixture<RefitHost> = TestBed.createComponent(RefitHost);
    fixture.autoDetectChanges();
    button(fixture.nativeElement as HTMLElement, 'Lists').click();
    await fixture.whenStable();
    expect(menus()).toHaveLength(1);

    // Navigation disposes the overlay (`disposeOnNavigation`) without the menu closing itself.
    const frame: MockInstance<typeof globalThis.requestAnimationFrame> = vi.spyOn(
      window,
      'requestAnimationFrame',
    );
    TestBed.inject(Location).go('/elsewhere');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await fixture.whenStable();
    expect(menus()).toHaveLength(0);

    frame.mockClear();
    window.dispatchEvent(new Event('resize'));
    await new Promise<void>((resolve: () => void) => {
      setTimeout(resolve, 60);
    });
    expect(frame).not.toHaveBeenCalled();
    frame.mockRestore();
    fixture.destroy();
  });
});

describe('CwMenu hidden items beyond the overlay', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
  });

  /**
   * Function frames
   *
   * @description
   * Waits for the settle that follows the mutations already made.
   *
   * @param {ComponentFixture<unknown>} fixture - Fixture whose bindings are settled first.
   * @returns {Promise<void>} Resolves once the frames ran.
   */
  async function frames(fixture: ComponentFixture<unknown>): Promise<void> {
    await fixture.whenStable();
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
  }

  describe('in a phone sheet', () => {
    beforeEach(() => {
      emulatePhone();
      TestBed.configureTestingModule({ providers: [provideCwPhoneSheets()] });
    });

    it('moves the focus off a hidden focused item', async () => {
      const fixture: ComponentFixture<RefitHost> = TestBed.createComponent(RefitHost);
      fixture.autoDetectChanges();
      key(button(fixture.nativeElement as HTMLElement, 'Lists'), 'ArrowDown');
      await fixture.whenStable();
      const panel: HTMLElement = menuNamed('Lists');
      expect(panel.closest('[data-presentation]')?.getAttribute('data-presentation')).toBe('sheet');
      key(document.activeElement ?? panel, 'ArrowDown');
      expect(document.activeElement).toBe(item(panel, 'Sprint 13'));

      fixture.componentInstance.byAttribute.set(true);
      await frames(fixture);

      expect(document.activeElement).toBe(item(panel, 'Sprint 14'));
      fixture.destroy();
    });

    it('closes an open submenu whose trigger is hidden', async () => {
      const fixture: ComponentFixture<SubmenuRefitHost> = TestBed.createComponent(SubmenuRefitHost);
      fixture.autoDetectChanges();
      key(button(fixture.nativeElement as HTMLElement, 'Parent'), 'ArrowDown');
      await fixture.whenStable();
      const parent: HTMLElement = menuNamed('Parent');
      key(item(parent, 'Move'), 'ArrowRight');
      await fixture.whenStable();
      expect(menus()).toHaveLength(2);

      fixture.componentInstance.hideTrigger.set(true);
      await fixture.whenStable();
      await vi.waitFor(() => {
        expect(menus()).toHaveLength(1);
      });
      expect(document.activeElement).toBe(item(parent, 'Archive'));
      fixture.destroy();
    });
  });

  describe('inline', () => {
    let fixture: ComponentFixture<InlineSubmenuHost>;
    let panel: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(InlineSubmenuHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      panel = menuNamed('Online');
    });

    afterEach(() => {
      fixture.destroy();
    });

    it('moves the focus off a hidden focused item', async () => {
      key(panel, 'ArrowDown');
      key(document.activeElement ?? panel, 'ArrowDown');
      expect(document.activeElement).toBe(item(panel, 'Archive'));

      fixture.componentInstance.hideArchive.set(true);
      await frames(fixture);

      expect(document.activeElement).toBe(item(panel, 'Rename'));
    });

    it('closes an open submenu whose trigger is hidden', async () => {
      key(panel, 'ArrowDown');
      key(item(panel, 'Move'), 'ArrowRight');
      await fixture.whenStable();
      expect(menus()).toHaveLength(2);

      fixture.componentInstance.hideTrigger.set(true);
      await fixture.whenStable();
      await vi.waitFor(() => {
        expect(menus()).toHaveLength(1);
      });
      expect(document.activeElement).toBe(item(panel, 'Archive'));
    });

    it('stops watching once destroyed', async () => {
      const frame: MockInstance<typeof globalThis.requestAnimationFrame> = vi.spyOn(
        window,
        'requestAnimationFrame',
      );
      fixture.destroy();
      frame.mockClear();
      window.dispatchEvent(new Event('resize'));
      await new Promise<void>((resolve: () => void) => {
        setTimeout(resolve, 60);
      });
      expect(frame).not.toHaveBeenCalled();
      frame.mockRestore();
    });
  });
});

describe('CwMenu inline whose submenu trigger is hidden from outside the panel', () => {
  let fixture: ComponentFixture<InlineAncestorHost>;
  let panel: HTMLElement;
  let style: HTMLStyleElement;

  beforeEach(async () => {
    // A descendant rule, as an application's stylesheet would write it.
    style = document.createElement('style');
    style.textContent = '.hide-trigger [data-trigger] { display: none; }';
    document.head.append(style);
    fixture = TestBed.createComponent(InlineAncestorHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    panel = menuNamed('Online');
  });

  afterEach(() => {
    fixture.destroy();
    style.remove();
  });

  /**
   * Function openSubmenu
   *
   * @description
   * Opens the submenu of the first item from the keyboard.
   *
   * @returns {Promise<void>} Resolves once the submenu is open.
   */
  async function openSubmenu(): Promise<void> {
    key(panel, 'ArrowDown');
    key(item(panel, 'Move'), 'ArrowRight');
    await fixture.whenStable();
    expect(menus()).toHaveLength(2);
  }

  it('closes the submenu when a class on the menu host hides its trigger', async () => {
    await openSubmenu();

    fixture.componentInstance.byHost.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(menus()).toHaveLength(1);
    });
    expect(document.activeElement).toBe(item(panel, 'Archive'));
  });

  it('closes the submenu when a class on an ancestor hides its trigger', async () => {
    await openSubmenu();

    fixture.componentInstance.byAncestor.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(menus()).toHaveLength(1);
    });
    expect(document.activeElement).toBe(item(panel, 'Archive'));
  });

  it('watches the ancestors only while a submenu is open', async () => {
    const observe: MockInstance<typeof MutationObserver.prototype.observe> = vi.spyOn(
      MutationObserver.prototype,
      'observe',
    );
    const ancestor: HTMLElement = fixture.nativeElement as HTMLElement;
    const watched: () => boolean = (): boolean =>
      observe.mock.calls.some(([target]: [Node, MutationObserverInit?]) => target === ancestor);
    expect(watched()).toBe(false);

    await openSubmenu();
    expect(watched()).toBe(true);
    observe.mockRestore();
  });
});
describe('CwMenu inline inside a details element', () => {
  it('closes the submenu when the details element is closed', async () => {
    // Browsers hide the content of a closed `<details>`; jsdom's computed styles do not.
    const style: HTMLStyleElement = document.createElement('style');
    style.textContent = 'details:not([open]) > :not(summary) { display: none; }';
    document.head.append(style);
    const fixture: ComponentFixture<InlineDetailsHost> = TestBed.createComponent(InlineDetailsHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Online');
    key(panel, 'ArrowDown');
    key(item(panel, 'Move'), 'ArrowRight');
    await fixture.whenStable();
    expect(menus()).toHaveLength(2);
    const submenu: HTMLElement = menuNamed('Move to…');
    expect(submenu.contains(document.activeElement)).toBe(true);

    fixture.componentInstance.opened.set(false);
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(menus()).toHaveLength(1);
    });
    // Every item is hidden with the details content, so nothing is left to take the focus; it is
    // no longer in the closed submenu.
    expect(menus()).toEqual([panel]);
    expect(submenu.contains(document.activeElement)).toBe(false);
    style.remove();
    fixture.destroy();
  });
});

describe('CwMenu with a hidden visibility', () => {
  let fixture: ComponentFixture<VisibilityHost>;
  let panel: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(VisibilityHost);
    fixture.autoDetectChanges();
    key(button(fixture.nativeElement as HTMLElement, 'Lists'), 'ArrowDown');
    await fixture.whenStable();
    panel = menuNamed('Lists');
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('skips an item and a group set to visibility: hidden', () => {
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 16'));
    key(document.activeElement ?? panel, 'ArrowUp');
    key(document.activeElement ?? panel, 'ArrowUp');
    expect(document.activeElement).toBe(item(panel, 'Backlog'));
    key(document.activeElement ?? panel, 'End');
    expect(document.activeElement).toBe(item(panel, 'Sprint 16'));
    key(document.activeElement ?? panel, 'Home');
    key(document.activeElement ?? panel, 's');
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));
  });

  it('moves the focus on when the focused item becomes visibility: hidden', async () => {
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 15'));

    fixture.componentInstance.invisible.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(item(panel, 'Sprint 16'));
    });
  });
});

describe('CwMenu opened with every item hidden', () => {
  it('focuses the panel, not the trigger', async () => {
    const fixture: ComponentFixture<RefitHost> = TestBed.createComponent(RefitHost);
    fixture.autoDetectChanges();
    const component: RefitHost = fixture.componentInstance;
    component.byFirst.set(true);
    component.byAttribute.set(true);
    component.byClass.set(true);
    component.byStyle.set(true);
    await fixture.whenStable();
    const style: HTMLStyleElement = document.createElement('style');
    style.textContent = '.hidden { display: none; }';
    document.head.append(style);

    key(button(fixture.nativeElement as HTMLElement, 'Lists'), 'ArrowDown');
    await fixture.whenStable();

    expect(document.activeElement).toBe(menuNamed('Lists'));
    style.remove();
    fixture.destroy();
  });
});

describe('CwMenu when the focus left the menu', () => {
  it('keeps the focus on the outside control when the active item is hidden', async () => {
    const outside: HTMLButtonElement = document.createElement('button');
    outside.textContent = 'Outside';
    document.body.append(outside);
    const fixture: ComponentFixture<RefitHost> = TestBed.createComponent(RefitHost);
    fixture.autoDetectChanges();
    key(button(fixture.nativeElement as HTMLElement, 'Lists'), 'ArrowDown');
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Lists');
    key(document.activeElement ?? panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Sprint 13'));
    outside.focus();

    fixture.componentInstance.byAttribute.set(true);
    await fixture.whenStable();
    await new Promise<void>((resolve: () => void) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });

    expect(document.activeElement).toBe(outside);
    expect(item(panel, 'Sprint 14').hasAttribute('data-highlighted')).toBe(true);
    outside.remove();
    fixture.destroy();
  });
});

describe('CwMenuItemValue', () => {
  it('keeps the value in the trigger name and the chevron right after it', async () => {
    const fixture: ComponentFixture<ValueHost> = TestBed.createComponent(ValueHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const panel: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="menu"]',
    );
    if (!panel) throw new Error('Inline panel missing');
    const trigger: HTMLElement = item(panel, 'Theme');
    const value: Element | null = trigger.querySelector('cw-menu-item-value');

    expect(trigger.textContent.replace(/\s+/g, ' ').trim()).toBe('Theme Dark');
    // The value ends the item's one-line row, and the chevron directly follows that row.
    expect(value?.nextElementSibling).toBeNull();
    expect(trigger.lastElementChild?.getAttribute('name')).toBe('phosphorCaretRightBold');
    expect(trigger.lastElementChild?.previousElementSibling?.contains(value)).toBe(true);
    fixture.destroy();
  });
});

describe('CwMenuItem trailing text', () => {
  it('draws the check after the trailing text and keeps an empty slot on the other items', async () => {
    const fixture: ComponentFixture<TrailingHost> = TestBed.createComponent(TrailingHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const panel: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="menu"]',
    );
    if (!panel) throw new Error('Inline panel missing');
    const current: HTMLElement = item(panel, 'Sprint 14');
    const other: HTMLElement = item(panel, 'Backlog');

    expect(current.getAttribute('aria-current')).toBe('true');
    expect(current.lastElementChild?.getAttribute('name')).toBe('phosphorCheckBold');
    const trailing: HTMLElement | undefined = Array.from(
      current.querySelectorAll<HTMLElement>('span'),
    ).find((part: HTMLElement) => part.textContent.trim() === 'Product');
    expect(trailing?.nextElementSibling).toBeNull();
    expect(current.lastElementChild?.previousElementSibling?.contains(trailing ?? null)).toBe(true);
    // The slot reserves the check's width so the trailing texts line up; it stays out of the name.
    expect(other.querySelector('ng-icon')).toBeNull();
    expect(other.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
    expect(other.lastElementChild?.textContent).toBe('');
    expect(other.textContent.replace(/\s+/g, ' ').trim()).toBe('Backlog Product');
    fixture.destroy();
  });
});

describe('CwMenuItem layout', () => {
  let fixture: ComponentFixture<LayoutHost>;
  let panel: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(LayoutHost);
    await fixture.whenStable();
    panel = menuNamed('Status');
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('keeps every item on one line', () => {
    const rename: HTMLElement = item(panel, 'Rename');

    expect(rename.classList).toContain('whitespace-nowrap');
    expect(rename.classList).not.toContain('whitespace-normal');
  });

  it('keeps the label and a trailing shortcut on one clipped line inside the item', () => {
    const rename: HTMLElement = item(panel, 'Rename');
    const line: HTMLElement | null | undefined =
      rename.querySelector('cw-menu-shortcut')?.parentElement;

    expect(line).not.toBe(rename);
    expect(rename.contains(line ?? null)).toBe(true);
    expect(line?.textContent.replace(/\s+/gu, ' ').trim()).toBe('Rename F2');
    expect(line?.classList).toContain('not-pointer-coarse:h-5');
    expect(line?.classList).toContain('not-pointer-coarse:overflow-hidden');
  });

  it('describes an item with its description and names it with its label alone', () => {
    const away: HTMLElement = item(panel, 'Away');
    const describedBy: string | null = away.getAttribute('aria-describedby');
    const labelledBy: string | null = away.getAttribute('aria-labelledby');

    expect(describedBy && document.getElementById(describedBy)?.textContent.trim()).toBe(
      'Notifications stay silent.',
    );
    expect(labelledBy && document.getElementById(labelledBy)?.textContent.trim()).toBe('Away');
    expect(item(panel, 'Rename').hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('CwMenuItem caller names and descriptions', () => {
  let fixture: ComponentFixture<AriaHost>;
  let panel: HTMLElement;

  /**
   * Function descriptionOf
   *
   * @description
   * Reads the texts an item's `aria-describedby` points to, in order.
   *
   * @param {HTMLElement} target - Item to read.
   * @returns {string[]} Texts of the referenced elements.
   */
  function descriptionOf(target: HTMLElement): string[] {
    return (target.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter((id: string) => id !== '')
      .map((id: string) => document.getElementById(id)?.textContent.trim() ?? `missing ${id}`);
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(AriaHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    panel = menuNamed('Actions');
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('keeps a static aria-label, with or without a description', () => {
    const rename: HTMLElement = item(panel, 'Rename');
    const duplicate: HTMLElement = item(panel, 'Duplicate');

    expect(rename.getAttribute('aria-label')).toBe('Rename task');
    expect(rename.hasAttribute('aria-labelledby')).toBe(false);
    expect(rename.hasAttribute('aria-describedby')).toBe(false);
    expect(duplicate.getAttribute('aria-label')).toBe('Duplicate task');
    expect(duplicate.hasAttribute('aria-labelledby')).toBe(false);
    expect(descriptionOf(duplicate)).toEqual(['Copies the subtasks.']);
  });

  it('keeps a static aria-labelledby, with or without a description', () => {
    expect(item(panel, 'Archive').getAttribute('aria-labelledby')).toBe('external-name');
    expect(item(panel, 'Move').getAttribute('aria-labelledby')).toBe('external-name');
    expect(descriptionOf(item(panel, 'Move'))).toEqual(['Hides the task.']);
  });

  it('keeps a static aria-describedby and appends the description to it', () => {
    expect(descriptionOf(item(panel, 'Copy link'))).toEqual(['External help']);
    expect(descriptionOf(item(panel, 'Share'))).toEqual(['External help', 'Direct link.']);
  });

  it('follows bound names and descriptions, with or without a description', async () => {
    const remove: HTMLElement = item(panel, 'Delete');
    fixture.componentInstance.label.set('Delete task');
    fixture.componentInstance.describedBy.set('external-hint');
    await fixture.whenStable();

    expect(remove.getAttribute('aria-label')).toBe('Delete task');
    expect(remove.hasAttribute('aria-labelledby')).toBe(false);
    expect(descriptionOf(remove)).toEqual(['External help']);

    fixture.componentInstance.description.set('Cannot be undone.');
    await fixture.whenStable();
    expect(remove.getAttribute('aria-label')).toBe('Delete task');
    expect(remove.hasAttribute('aria-labelledby')).toBe(false);
    expect(descriptionOf(remove)).toEqual(['External help', 'Cannot be undone.']);

    fixture.componentInstance.label.set(null);
    fixture.componentInstance.labelledBy.set('external-name');
    fixture.componentInstance.describedBy.set(null);
    await fixture.whenStable();
    expect(remove.getAttribute('aria-labelledby')).toBe('external-name');
    expect(descriptionOf(remove)).toEqual(['Cannot be undone.']);

    fixture.componentInstance.labelledBy.set(null);
    await fixture.whenStable();
    expect(
      document.getElementById(remove.getAttribute('aria-labelledby') ?? '')?.textContent.trim(),
    ).toBe('Delete');

    fixture.componentInstance.description.set('');
    fixture.componentInstance.describedBy.set('external-hint');
    await fixture.whenStable();
    expect(remove.hasAttribute('aria-labelledby')).toBe(false);
    expect(descriptionOf(remove)).toEqual(['External help']);
  });
});

describe('CwMenuItem in server rendering', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders without MutationObserver and already names and describes its items', async () => {
    // Node has no MutationObserver: the server render must not need one.
    vi.stubGlobal('MutationObserver', undefined);
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture: ComponentFixture<AriaHost> = TestBed.createComponent(AriaHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Actions');
    const duplicate: HTMLElement = item(panel, 'Duplicate');
    const share: HTMLElement = item(panel, 'Share');
    const describedBy: (target: HTMLElement) => string[] = (target: HTMLElement): string[] =>
      (target.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id: string) => document.getElementById(id)?.textContent.trim() ?? `missing ${id}`);

    expect(duplicate.getAttribute('aria-label')).toBe('Duplicate task');
    expect(describedBy(duplicate)).toEqual(['Copies the subtasks.']);
    expect(describedBy(share)).toEqual(['External help', 'Direct link.']);
    fixture.destroy();
  });
});

describe('CwMenu inline', () => {
  it('renders the panel in place, navigable and never closing', async () => {
    const fixture: ComponentFixture<InlineHost> = TestBed.createComponent(InlineHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const panel: HTMLElement | null = host.querySelector<HTMLElement>('[role="menu"]');
    if (!panel) throw new Error('Inline panel missing');

    expect(panel.getAttribute('aria-label')).toBe('Candidate actions');
    expect(panel.tabIndex).toBe(0);
    key(panel, 'ArrowDown');
    expect(document.activeElement).toBe(item(panel, 'Open'));

    item(panel, 'Open').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.count()).toBe(1);
    expect(host.querySelector('[role="menu"]')).toBe(panel);
    fixture.destroy();
  });

  it('finds accented item labels using unaccented typeahead', () => {
    const fixture: ComponentFixture<InlineHost> = TestBed.createComponent(InlineHost);
    fixture.autoDetectChanges();
    const panel: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="menu"]',
    );
    if (!panel) throw new Error('Inline panel missing');

    key(panel, 'ArrowDown');
    key(document.activeElement ?? panel, 'r');
    key(document.activeElement ?? panel, 'e');
    key(document.activeElement ?? panel, 's');
    expect(document.activeElement).toBe(item(panel, 'Résumé'));
    fixture.destroy();
  });
});

/**
 * Function emulatePhone
 *
 * @description
 * Gives the test DOM a `matchMedia` where the phone query matches, which jsdom lacks.
 */
function emulatePhone(): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): Pick<MediaQueryList, 'matches' | 'media'> => ({
      matches: true,
      media: query,
    }),
  });
}

describe('CwMenu on a phone', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('stays next to its trigger without provideCwPhoneSheets', async () => {
    emulatePhone();
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    button(fixture.nativeElement as HTMLElement, 'Task actions').click();
    await fixture.whenStable();

    expect(menuNamed('Task actions').closest('[data-presentation]')).toBeNull();
    fixture.destroy();
  });

  it('opens as a sheet docked above the tab bar with provideCwPhoneSheets', async () => {
    emulatePhone();
    TestBed.configureTestingModule({ providers: [provideCwPhoneSheets()] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    button(fixture.nativeElement as HTMLElement, 'Task actions').click();
    await fixture.whenStable();
    const pane: HTMLElement | null =
      menuNamed('Task actions').closest<HTMLElement>('[data-presentation]');

    expect(pane?.getAttribute('data-presentation')).toBe('sheet');
    expect(pane?.style.width).toBe('calc(100% - 16px)');
    expect(pane?.style.maxHeight).toBe('calc(100dvh - 72px)');
    fixture.destroy();
  });

  it('drops the minimum width in a phone sheet', async () => {
    emulatePhone();
    TestBed.configureTestingModule({ providers: [provideCwPhoneSheets()] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    button(fixture.nativeElement as HTMLElement, 'Organization').click();
    await fixture.whenStable();
    const panel: HTMLElement = menuNamed('Organization');

    expect(panel.closest('[data-presentation]')?.getAttribute('data-presentation')).toBe('sheet');
    // The sheet's reset is a variant, so it wins over the clamped minimum inside the sheet.
    expect(panel.classList).toContain('in-data-[presentation=sheet]:min-w-0');
    expect(panel.className).not.toMatch(/(^|\s)min-w-\d/);
    fixture.destroy();
  });
});

describe('CwMenu destroyed while it opens again', () => {
  it('holds back no release for a menu that its closed handler destroyed', async () => {
    const fixture: ComponentFixture<CwMenu> = TestBed.createComponent(CwMenu);
    fixture.autoDetectChanges();
    const trigger: HTMLButtonElement = document.createElement('button');
    document.body.append(trigger);
    const menu: CwMenu = fixture.componentInstance;
    expect(menu.open({ origin: trigger, trigger })).toBe(true);
    await fixture.whenStable();

    // The consumer drops the menu as soon as it closes, while `open` closes the first session.
    menu.closed.subscribe(() => {
      fixture.destroy();
    });
    const reopened: boolean = menu.open({
      origin: { x: 10, y: 10 },
      trigger,
      event: new PointerEvent('contextmenu', { button: 2, pointerType: 'mouse', pointerId: 1 }),
    });
    expect(reopened).toBe(false);

    const outside: Mock<(event: MouseEvent) => void> = vi.fn<(event: MouseEvent) => void>();
    document.body.addEventListener('auxclick', outside);
    document.body.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        button: 2,
        pointerType: 'mouse',
        pointerId: 1,
      }),
    );
    document.body.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    expect(outside).toHaveBeenCalledTimes(1);
    expect(menus()).toHaveLength(0);

    document.body.removeEventListener('auxclick', outside);
    trigger.remove();
  });
});
