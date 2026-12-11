import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { EventPhase } from '@angular/core/primitives/event-dispatch';
import type { Mock } from 'vitest';

import { CwTab } from './tab/tab.component';
import { CwTabPanel } from './tab-panel/tab-panel.component';
import { CwTabs } from './tabs.component';
import { CwTabsList } from './tabs-list/tabs-list.component';
import { provideCwTabs } from './tabs.providers';
import type { CwTabsActivation } from './tabs.types';

/**
 * Function byRole
 *
 * @description
 * Finds an element by role and accessible name.
 *
 * @param {ParentNode} scope - Root containing candidate elements.
 * @param {string} role - Role to match.
 * @param {string} name - Accessible name to match.
 *
 * @returns {HTMLElement} Matching element.
 */
function byRole(scope: ParentNode, role: string, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    scope.querySelectorAll<HTMLElement>(`[role="${role}"]`),
  ).find((element) => accessibleName(element) === name);
  if (!found) throw new Error(`No ${role} named ${name}`);
  return found;
}

/**
 * Function link
 *
 * @description
 * Finds an anchor by accessible name.
 *
 * @param {ParentNode} scope - Root containing links.
 * @param {string} name - Accessible name to match.
 *
 * @returns {HTMLAnchorElement} Matching anchor.
 */
function link(scope: ParentNode, name: string): HTMLAnchorElement {
  const found: HTMLAnchorElement | undefined = Array.from(
    scope.querySelectorAll<HTMLAnchorElement>('a'),
  ).find((element) => accessibleName(element) === name);
  if (!found) throw new Error(`No link named ${name}`);
  return found;
}

/* Enough of the accessible name computation for these fixtures: `aria-label`, then
   `aria-labelledby`, then the text content. */
/**
 * Function accessibleName
 *
 * @description
 * Computes the fixture accessible name from labels or text.
 *
 * @param {HTMLElement} element - Fixture element whose name is computed.
 *
 * @returns {string} Name derived from labels or text.
 */
function accessibleName(element: HTMLElement): string {
  const label: string | null = element.getAttribute('aria-label');
  if (label) return label;
  const labelledBy: string | null = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    return accessibleName(element.ownerDocument.getElementById(labelledBy) ?? element);
  }
  return element.textContent.replace(/\s+/g, ' ').trim();
}

// The CDK key manager types read the legacy `keyCode` too; `ɵnavigateList` reads `key`.
/**
 * Constant KEY_CODES
 *
 * @description
 * Key codes used by the CDK keyboard manager.
 *
 * @type {Record<string, number>}
 */
const KEY_CODES: Record<string, number> = {
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
};

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event with the CDK key code.
 *
 * @param {HTMLElement} target - Element receiving the keyboard event.
 * @param {string} key - Keyboard key to dispatch.
 *
 * @returns {KeyboardEvent} Dispatched keyboard event.
 */
function press(target: HTMLElement, key: string): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode: KEY_CODES[key],
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

/**
 * Function replay
 *
 * @description
 * Dispatches a key press patched as Angular event replay patches a replayed event
 * (`patchEventInstance`): its phase reads `EventPhase.REPLAY` and its `preventDefault` throws.
 *
 * @param {HTMLElement} target - Element receiving the replayed key press.
 * @param {string} key - Key to replay.
 */
function replay(target: HTMLElement, key: string): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode: KEY_CODES[key],
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
  Object.defineProperty(event, 'preventDefault', {
    value: (): void => {
      throw new Error('`preventDefault` called during event replay.');
    },
  });
  target.dispatchEvent(event);
}

/**
 * Function queued
 *
 * @description
 * Delivers a key press as incremental hydration hands it over once its `@defer` block hydrated:
 * the browser dispatched it on the dehydrated markup, then the listener receives that same event
 * after the dispatch ended. Its phase reads `Event.NONE` (0), not `EventPhase.REPLAY`, and its
 * `preventDefault` does not throw (`hydrateAndInvokeBlockListeners`, `invokeListeners`).
 *
 * @param {HTMLElement} target - Element the key press was pressed on.
 * @param {string} key - Key pressed.
 */
function queued(target: HTMLElement, key: string): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode: KEY_CODES[key],
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

/**
 * Function queuedClick
 *
 * @description
 * Delivers a click as incremental hydration hands it over once its `@defer` block hydrated: after
 * its browser dispatch ended, so its phase reads `Event.NONE` (0).
 *
 * @param {HTMLElement} target - Element that was clicked.
 */
function queuedClick(target: HTMLElement): void {
  const event: MouseEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

/**
 * Class SectionsHost
 *
 * @description
 * Hosts button tabs and their panels.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab, CwTabPanel],
  template: `
    <cw-tabs variant="bar" [activation]="activation()" [(value)]="section">
      <cw-tabs-list ariaLabel="Task sections">
        <button cwTab value="details">Details</button>
        <button cwTab value="subtasks" [count]="5">Subtasks</button>
        <button cwTab value="time" disabled>Time spent</button>
        <button cwTab value="activity">Activity</button>
      </cw-tabs-list>
      <cw-tab-panel value="details">Task description</cw-tab-panel>
      <cw-tab-panel value="subtasks">Subtask list</cw-tab-panel>
      <cw-tab-panel value="time">Time</cw-tab-panel>
      <cw-tab-panel value="activity">History</cw-tab-panel>
    </cw-tabs>
  `,
})
class SectionsHost {
  // #region Properties
  /**
   * Property section
   * @readonly
   *
   * @description
   * Selected task section.
   *
   * @type {WritableSignal<string>}
   */
  public readonly section: WritableSignal<string> = signal('details');

  /**
   * Property activation
   * @readonly
   *
   * @description
   * Keyboard activation mode.
   *
   * @type {WritableSignal<CwTabsActivation>}
   */
  public readonly activation: WritableSignal<CwTabsActivation> =
    signal<CwTabsActivation>('automatic');
  // #endregion
}

/**
 * Class DefaultsHost
 *
 * @description
 * Hosts default and vertical tab sets.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab],
  template: `
    <cw-tabs [(value)]="period">
      <cw-tabs-list ariaLabel="Period">
        <button cwTab value="day">Day</button>
        <button cwTab value="week">Week</button>
        <button cwTab value="month">Month</button>
      </cw-tabs-list>
    </cw-tabs>
    <cw-tabs variant="bar" orientation="vertical">
      <cw-tabs-list ariaLabel="Settings">
        <button cwTab value="profile" disabled>Profile</button>
        <button cwTab value="notifications">Notifications</button>
        <button cwTab value="security">Security</button>
      </cw-tabs-list>
    </cw-tabs>
  `,
})
class DefaultsHost {
  // #region Properties
  /**
   * Property period
   * @readonly
   *
   * @description
   * Selected period.
   *
   * @type {WritableSignal<string>}
   */
  public readonly period: WritableSignal<string> = signal('');
  // #endregion
}

/**
 * Class LinksHost
 *
 * @description
 * Hosts routed tabs and a disabled link.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab],
  template: `
    <cw-tabs variant="bar" [(value)]="view">
      <cw-tabs-list ariaLabel="Views">
        <a cwTab value="list" href="#list" [active]="route() === 'list'">List</a>
        <a cwTab value="board" href="#board" [active]="route() === 'board'">Board</a>
        <a cwTab value="gantt" href="#gantt" disabled (click)="followed.set(true)">Gantt</a>
      </cw-tabs-list>
    </cw-tabs>
  `,
})
class LinksHost {
  // #region Properties
  /**
   * Property view
   * @readonly
   *
   * @description
   * Selected tab value.
   *
   * @type {WritableSignal<string>}
   */
  public readonly view: WritableSignal<string> = signal('');

  /**
   * Property route
   * @readonly
   *
   * @description
   * Active route used to control link state.
   *
   * @type {WritableSignal<string>}
   */
  public readonly route: WritableSignal<string> = signal('board');

  /**
   * Property followed
   * @readonly
   *
   * @description
   * Whether the disabled link was activated.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly followed: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Class ProvidedHost
 *
 * @description
 * Hosts tab sets with injected defaults and an explicit override.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab],
  providers: [provideCwTabs({ variant: 'bar', size: 'sm' })],
  template: `
    <cw-tabs>
      <cw-tabs-list ariaLabel="Views">
        <button cwTab value="list">List</button>
      </cw-tabs-list>
    </cw-tabs>
    <cw-tabs variant="segmented">
      <cw-tabs-list ariaLabel="View">
        <button cwTab value="list">List</button>
      </cw-tabs-list>
    </cw-tabs>
  `,
})
class ProvidedHost {}

/**
 * Class CreatedHost
 *
 * @description
 * Hosts tabs and panels rendered from a list that can grow with an already active entry, as the
 * saved views of a list do.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab, CwTabPanel],
  template: `
    <cw-tabs variant="bar" [(value)]="view">
      <cw-tabs-list ariaLabel="Saved views">
        <button cwTab value="list">List</button>
        @for (saved of views(); track saved) {
          <button cwTab [value]="saved">{{ saved }}</button>
        }
      </cw-tabs-list>
      <cw-tab-panel value="list">All tasks</cw-tab-panel>
      @for (saved of views(); track saved) {
        <cw-tab-panel [value]="saved">Tasks of {{ saved }}</cw-tab-panel>
      }
    </cw-tabs>
  `,
})
class CreatedHost {
  // #region Properties
  /**
   * Property view
   * @readonly
   *
   * @description
   * Active tab value.
   *
   * @type {WritableSignal<string>}
   */
  public readonly view: WritableSignal<string> = signal('list');

  /**
   * Property views
   * @readonly
   *
   * @description
   * Values of the tabs rendered from the list.
   *
   * @type {WritableSignal<readonly string[]>}
   */
  public readonly views: WritableSignal<readonly string[]> = signal<readonly string[]>([]);
  // #endregion
}

describe('CwTabs', () => {
  describe('with buttons and panels', () => {
    let fixture: ComponentFixture<SectionsHost>;
    let host: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(SectionsHost);
      host = fixture.nativeElement as HTMLElement;
      await fixture.whenStable();
    });

    it('wires the tab list, the tabs and the panels', () => {
      const list: HTMLElement = byRole(host, 'tablist', 'Task sections');
      expect(list.getAttribute('aria-orientation')).toBe('horizontal');
      const details: HTMLElement = byRole(list, 'tab', 'Details');
      expect(details.getAttribute('type')).toBe('button');
      expect(details.getAttribute('aria-selected')).toBe('true');
      expect(details.getAttribute('data-state')).toBe('active');
      expect(byRole(list, 'tab', 'Activity').getAttribute('aria-selected')).toBe('false');

      const panel: HTMLElement = byRole(host, 'tabpanel', 'Details');
      expect(details.getAttribute('aria-controls')).toBe(panel.id);
      expect(panel.getAttribute('tabindex')).toBe('0');
      expect(panel.hidden).toBe(false);
      expect(byRole(host, 'tabpanel', 'Activity').hidden).toBe(true);
    });

    it('reads the counter with the label', () => {
      expect(byRole(host, 'tab', 'Subtasks, 5')).toBeTruthy();
    });

    it('keeps one Tab stop, on the active tab', () => {
      const tabs: HTMLElement[] = Array.from(host.querySelectorAll<HTMLElement>('[role="tab"]'));
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
    });

    it('activates a tab on click and updates the model', async () => {
      byRole(host, 'tab', 'Activity').click();
      await fixture.whenStable();
      expect(fixture.componentInstance.section()).toBe('activity');
      expect(byRole(host, 'tab', 'Activity').getAttribute('aria-selected')).toBe('true');
      expect(byRole(host, 'tabpanel', 'Activity').hidden).toBe(false);
      expect(byRole(host, 'tabpanel', 'Details').hidden).toBe(true);
    });

    it('follows the model', async () => {
      fixture.componentInstance.section.set('subtasks');
      await fixture.whenStable();
      expect(byRole(host, 'tab', 'Subtasks, 5').getAttribute('aria-selected')).toBe('true');
    });

    it('disables a tab natively', () => {
      const time: HTMLButtonElement = byRole(host, 'tab', 'Time spent') as HTMLButtonElement;
      expect(time.disabled).toBe(true);
    });

    it('moves and activates with the arrows, skipping disabled tabs and wrapping', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();

      expect(press(details, 'ArrowRight').defaultPrevented).toBe(true);
      await fixture.whenStable();
      const subtasks: HTMLElement = byRole(host, 'tab', 'Subtasks, 5');
      expect(document.activeElement).toBe(subtasks);
      expect(fixture.componentInstance.section()).toBe('subtasks');

      press(subtasks, 'ArrowRight');
      await fixture.whenStable();
      const activity: HTMLElement = byRole(host, 'tab', 'Activity');
      expect(document.activeElement).toBe(activity);
      expect(fixture.componentInstance.section()).toBe('activity');

      press(activity, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(details);
      expect(fixture.componentInstance.section()).toBe('details');

      press(details, 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(activity);
    });

    it('selects the next tab on a key replayed after hydration, without cancelling it', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      const event: KeyboardEvent = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        keyCode: KEY_CODES['ArrowRight'],
        bubbles: true,
        cancelable: true,
      });
      // What Angular event replay does to a replayed event (`patchEventInstance`).
      const cancel: Mock<() => void> = vi.fn((): void => {
        throw new Error('`preventDefault` called during event replay.');
      });
      Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
      Object.defineProperty(event, 'preventDefault', { value: cancel });

      details.dispatchEvent(event);
      await fixture.whenStable();

      expect(cancel).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(byRole(host, 'tab', 'Subtasks, 5'));
      expect(fixture.componentInstance.section()).toBe('subtasks');
    });

    it('applies replayed keys from the tab they were pressed on after the focus moved to another tab', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      byRole(host, 'tab', 'Activity').focus();

      replay(details, 'ArrowRight');
      await fixture.whenStable();
      expect(fixture.componentInstance.section()).toBe('subtasks');

      // A second key pressed on the same tab before hydration continues from where the first went.
      replay(details, 'ArrowRight');
      await fixture.whenStable();
      expect(fixture.componentInstance.section()).toBe('activity');
    });

    it('applies two keys queued by incremental hydration on the same tab one after the other', async () => {
      // Both keys are pressed on the prerendered tab, then replayed back to back after hydration.
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();

      queued(details, 'ArrowRight');
      queued(details, 'ArrowRight');
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('activity');
      expect(document.activeElement).toBe(byRole(host, 'tab', 'Activity'));
    });

    it('gives the focus back to the tab of a queued click after a queued key moved it', async () => {
      // Right, then a click on the same tab: the key moves the focus on, the click brings it back.
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();

      queued(details, 'ArrowRight');
      queuedClick(details);
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('details');
      expect(document.activeElement).toBe(details);
      expect(details.tabIndex).toBe(0);
      expect(byRole(host, 'tab', 'Subtasks, 5').tabIndex).toBe(-1);
    });

    it('hands the focus to the panel a queued click shows when it hides the focused panel', async () => {
      // A click on a tab before hydration, then the focus moved into the panel shown at the time.
      const subtasks: HTMLElement = byRole(host, 'tab', 'Subtasks, 5');
      byRole(host, 'tab', 'Details').focus();
      byRole(host, 'tabpanel', 'Details').focus();

      queuedClick(subtasks);
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('subtasks');
      expect(document.activeElement).toBe(byRole(host, 'tabpanel', 'Subtasks, 5'));
    });

    it('leaves the focus on another control when a queued click replays', async () => {
      const activity: HTMLElement = byRole(host, 'tab', 'Activity');
      byRole(host, 'tab', 'Details').focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queuedClick(activity);
        await fixture.whenStable();

        expect(fixture.componentInstance.section()).toBe('activity');
        expect(document.activeElement).toBe(outside);
      } finally {
        outside.remove();
      }
    });

    it('starts a queued key from its tab again after a queued click on that tab', async () => {
      // Right, a click on the same tab, Right: the click ends the chain of the first key.
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();

      queued(details, 'ArrowRight');
      queuedClick(details);
      queued(details, 'ArrowRight');
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('subtasks');
    });

    it('selects with a queued key but leaves the focus on the control the user moved to', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queued(details, 'ArrowRight');
        queued(details, 'ArrowRight');
        await fixture.whenStable();

        expect(fixture.componentInstance.section()).toBe('activity');
        expect(document.activeElement).toBe(outside);
        expect(byRole(host, 'tab', 'Activity').tabIndex).toBe(0);
      } finally {
        outside.remove();
      }
    });

    it('hands the focus to the panel a queued key shows when it hides the focused panel', async () => {
      byRole(host, 'tab', 'Details').focus();
      byRole(host, 'tabpanel', 'Details').focus();

      queued(byRole(host, 'tab', 'Details'), 'ArrowRight');
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('subtasks');
      expect(document.activeElement).toBe(byRole(host, 'tabpanel', 'Subtasks, 5'));
    });

    it('hands the focus to the last panel shown when queued keys chain from the focused panel', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      byRole(host, 'tabpanel', 'Details').focus();

      queued(details, 'ArrowRight');
      queued(details, 'ArrowRight');
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('activity');
      expect(document.activeElement).toBe(byRole(host, 'tabpanel', 'Activity'));
    });

    it('applies a key queued by incremental hydration from its tab after the focus moved', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      byRole(host, 'tab', 'Activity').focus();

      queued(details, 'ArrowRight');
      await fixture.whenStable();

      expect(fixture.componentInstance.section()).toBe('subtasks');
    });

    it('reaches the ends with Home and End', async () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      press(details, 'End');
      await fixture.whenStable();
      const activity: HTMLElement = byRole(host, 'tab', 'Activity');
      expect(document.activeElement).toBe(activity);
      press(activity, 'Home');
      await fixture.whenStable();
      expect(document.activeElement).toBe(details);
    });

    it('ignores the vertical arrows in a horizontal list', () => {
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      expect(press(details, 'ArrowDown').defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(details);
    });

    it('only moves the focus with manual activation', async () => {
      fixture.componentInstance.activation.set('manual');
      await fixture.whenStable();
      const details: HTMLElement = byRole(host, 'tab', 'Details');
      details.focus();
      press(details, 'ArrowRight');
      await fixture.whenStable();
      const subtasks: HTMLElement = byRole(host, 'tab', 'Subtasks, 5');
      expect(document.activeElement).toBe(subtasks);
      expect(fixture.componentInstance.section()).toBe('details');

      // Enter and Space click the focused button natively.
      subtasks.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.section()).toBe('subtasks');
    });
  });

  describe('defaults', () => {
    let fixture: ComponentFixture<DefaultsHost>;
    let host: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(DefaultsHost);
      host = fixture.nativeElement as HTMLElement;
      await fixture.whenStable();
    });

    it('activates the first enabled tab when the value is empty', () => {
      expect(byRole(host, 'tab', 'Day').getAttribute('aria-selected')).toBe('true');
      expect(byRole(host, 'tab', 'Notifications').getAttribute('aria-selected')).toBe('true');
      expect(byRole(host, 'tab', 'Profile').getAttribute('aria-selected')).toBe('false');
      expect(fixture.componentInstance.period()).toBe('');
    });

    it('is segmented by default', () => {
      const root: Element | null = byRole(host, 'tablist', 'Period').closest('cw-tabs');
      expect(root?.getAttribute('data-variant')).toBe('segmented');
      expect(root?.getAttribute('data-size')).toBe('default');
    });

    it('moves with up and down in a vertical bar list', async () => {
      const list: HTMLElement = byRole(host, 'tablist', 'Settings');
      expect(list.getAttribute('aria-orientation')).toBe('vertical');
      expect(list.getAttribute('data-orientation')).toBe('vertical');
      const notifications: HTMLElement = byRole(list, 'tab', 'Notifications');
      notifications.focus();
      expect(press(notifications, 'ArrowRight').defaultPrevented).toBe(false);
      press(notifications, 'ArrowDown');
      await fixture.whenStable();
      const security: HTMLElement = byRole(list, 'tab', 'Security');
      expect(document.activeElement).toBe(security);
      expect(security.getAttribute('aria-selected')).toBe('true');
      press(security, 'ArrowDown');
      await fixture.whenStable();
      expect(document.activeElement).toBe(notifications);
    });
  });

  describe('with links', () => {
    let fixture: ComponentFixture<LinksHost>;
    let host: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(LinksHost);
      host = fixture.nativeElement as HTMLElement;
      await fixture.whenStable();
    });

    it('is a navigation of links, the active one marked as the current page', () => {
      const nav: HTMLElement = byRole(host, 'navigation', 'Views');
      expect(nav.querySelector('[role="tab"]')).toBeNull();
      expect(nav.hasAttribute('aria-orientation')).toBe(false);
      const table: HTMLAnchorElement = link(nav, 'Board');
      expect(table.getAttribute('aria-current')).toBe('page');
      expect(table.getAttribute('data-state')).toBe('active');
      expect(table.getAttribute('tabindex')).toBe('0');
      expect(link(nav, 'List').hasAttribute('aria-current')).toBe(false);
      expect(link(nav, 'List').getAttribute('tabindex')).toBe('-1');
    });

    it('takes the active state from the consumer', async () => {
      fixture.componentInstance.route.set('list');
      await fixture.whenStable();
      expect(link(host, 'List').getAttribute('aria-current')).toBe('page');
      expect(link(host, 'Board').hasAttribute('aria-current')).toBe(false);
    });

    it('follows the link reached by an arrow key', async () => {
      const list: HTMLAnchorElement = link(host, 'List');
      const table: HTMLAnchorElement = link(host, 'Board');
      const followed: Mock<(event: Event) => void> = vi.fn((event: Event) => {
        event.preventDefault();
      });
      list.addEventListener('click', followed);
      table.focus();
      press(table, 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(list);
      expect(followed).toHaveBeenCalledTimes(1);
      expect(fixture.componentInstance.view()).toBe('list');
    });

    it('drops a queued key once the focus has moved to another control', async () => {
      const list: HTMLAnchorElement = link(host, 'List');
      const table: HTMLAnchorElement = link(host, 'Board');
      const followed: Mock<(event: Event) => void> = vi.fn((event: Event) => {
        event.preventDefault();
      });
      list.addEventListener('click', followed);
      const view: string = fixture.componentInstance.view();
      table.focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queued(table, 'ArrowLeft');
        await fixture.whenStable();

        expect(followed).not.toHaveBeenCalled();
        expect(fixture.componentInstance.view()).toBe(view);
        expect(document.activeElement).toBe(outside);
      } finally {
        outside.remove();
      }
    });

    it('cancels the click of a disabled link', () => {
      const gantt: HTMLAnchorElement = link(host, 'Gantt');
      expect(gantt.getAttribute('aria-disabled')).toBe('true');
      const event: MouseEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      gantt.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.followed()).toBe(false);
      expect(fixture.componentInstance.view()).toBe('');
    });
  });

  it('activates a tab in the change that creates it', async () => {
    const fixture: ComponentFixture<CreatedHost> = TestBed.createComponent(CreatedHost);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.views.set(['Urgent']);
    fixture.componentInstance.view.set('Urgent');
    await fixture.whenStable();

    const created: HTMLElement = byRole(host, 'tab', 'Urgent');
    expect(created.getAttribute('aria-selected')).toBe('true');
    expect(created.getAttribute('tabindex')).toBe('0');
    expect(byRole(host, 'tab', 'List').getAttribute('tabindex')).toBe('-1');
    const panel: HTMLElement = byRole(host, 'tabpanel', 'Urgent');
    expect(created.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.hidden).toBe(false);
    expect(byRole(host, 'tabpanel', 'List').hidden).toBe(true);
  });

  it('takes its default variant and size from provideCwTabs', async () => {
    const fixture: ComponentFixture<ProvidedHost> = TestBed.createComponent(ProvidedHost);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const provided: Element | null = byRole(host, 'tablist', 'Views').closest('cw-tabs');
    expect(provided?.getAttribute('data-variant')).toBe('bar');
    expect(provided?.getAttribute('data-size')).toBe('sm');
    const bound: Element | null = byRole(host, 'tablist', 'View').closest('cw-tabs');
    expect(bound?.getAttribute('data-variant')).toBe('segmented');
  });
});

/**
 * Component CountLabelHost
 *
 * @description
 * Hosts a tab whose counter has a spoken form.
 */
@Component({
  imports: [CwTabs, CwTabsList, CwTab],
  template: `
    <cw-tabs variant="bar" value="attachments">
      <cw-tabs-list ariaLabel="Task sections">
        <button cwTab value="attachments" [count]="2" countLabel="2 attachments">
          Attachments
        </button>
      </cw-tabs-list>
    </cw-tabs>
  `,
})
class CountLabelHost {}

describe('CwTab countLabel', () => {
  it('reads the spoken count after the label and hides the bare number', async () => {
    const fixture: ComponentFixture<CountLabelHost> = TestBed.createComponent(CountLabelHost);
    await fixture.whenStable();
    const tab: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="tab"]',
    );
    const hidden: HTMLElement | null | undefined = tab?.querySelector('[aria-hidden="true"]');
    const spoken: string = Array.from(tab?.childNodes ?? [])
      .filter((node) => node.nodeType !== Node.COMMENT_NODE)
      .filter((node) => !(node instanceof HTMLElement && node.getAttribute('aria-hidden')))
      .map((node) => node.textContent)
      .join('')
      .replace(/\s+/g, ' ')
      // The consumer's line break after the label is whitespace, as in an accessible name.
      .replace(/ ,/g, ',')
      .trim();

    expect(hidden?.textContent).toBe('2');
    expect(spoken).toBe('Attachments, 2 attachments');
  });
});
