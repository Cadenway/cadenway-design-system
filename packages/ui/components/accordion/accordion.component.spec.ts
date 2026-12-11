import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { CwAccordionContent } from './accordion-content/accordion-content.component';
import { CwAccordionItem } from './accordion-item/accordion-item.component';
import { CwAccordionTrigger } from './accordion-trigger/accordion-trigger.component';
import { CwAccordion } from './accordion.component';
import type { CwAccordionValue } from './accordion.types';

/**
 * Class Host
 * @class Host
 *
 * @description
 * Hosts single and multiple accordions for interaction tests.
 */
@Component({
  imports: [CwAccordion, CwAccordionItem, CwAccordionTrigger, CwAccordionContent],
  template: `
    <cw-accordion [(value)]="faq" [collapsible]="collapsible()">
      <cw-accordion-item value="backup">
        <button cwAccordionTrigger>How do I back up my instance?</button>
        <cw-accordion-content>An encrypted backup runs every night.</cw-accordion-content>
      </cw-accordion-item>
      <cw-accordion-item value="import">
        <button cwAccordionTrigger>Can I import from another tool?</button>
        <cw-accordion-content>Yes, from a CSV export.</cw-accordion-content>
      </cw-accordion-item>
    </cw-accordion>

    <cw-accordion type="multiple" [(value)]="sections">
      <cw-accordion-item value="fields">
        <button cwAccordionTrigger>Custom fields</button>
        <cw-accordion-content>
          Client: City of Lyon
          <input aria-label="Client" />
        </cw-accordion-content>
      </cw-accordion-item>
      <cw-accordion-item value="auto" disabled>
        <button cwAccordionTrigger>Automations</button>
        <cw-accordion-content>No rules</cw-accordion-content>
      </cw-accordion-item>
      <cw-accordion-item value="history">
        <button cwAccordionTrigger>History</button>
        <cw-accordion-content>Created by Léa Martin on Nov 2</cw-accordion-content>
      </cw-accordion-item>
    </cw-accordion>
  `,
})
class Host {
  // #region Properties
  /**
   * Property faq
   * @readonly
   *
   * @description
   * Selected FAQ section.
   *
   * @type {WritableSignal<CwAccordionValue>}
   */
  public readonly faq: WritableSignal<CwAccordionValue> = signal<CwAccordionValue>('backup');

  /**
   * Property sections
   * @readonly
   *
   * @description
   * Selected multiple-mode sections.
   *
   * @type {WritableSignal<CwAccordionValue>}
   */
  public readonly sections: WritableSignal<CwAccordionValue> = signal<CwAccordionValue>([]);

  /**
   * Property collapsible
   * @readonly
   *
   * @description
   * Whether the FAQ permits closing its selected section.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly collapsible: WritableSignal<boolean> = signal(true);
  // #endregion
}

/**
 * Function trigger
 *
 * @description
 * Finds a trigger by its visible text.
 *
 * @param {HTMLElement} host - Fixture containing the triggers.
 * @param {string} name - Visible trigger text.
 *
 * @returns {HTMLButtonElement} Matching trigger button.
 */
function trigger(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
    (element) => element.textContent.trim() === name,
  );
  if (!found) throw new Error(`No trigger named ${name}`);
  return found;
}

/**
 * Function region
 *
 * @description
 * Finds the region controlled by the named trigger.
 *
 * @param {HTMLElement} host - Fixture containing the controlled regions.
 * @param {string} name - Visible text of the controlling trigger.
 *
 * @returns {HTMLElement} Region controlled by the named trigger.
 */
function region(host: HTMLElement, name: string): HTMLElement {
  const id: string = trigger(host, name).getAttribute('aria-controls') ?? '';
  const found: HTMLElement | null = host.querySelector<HTMLElement>(`#${id}`);
  if (!found) throw new Error(`No region for ${name}`);
  return found;
}

/**
 * Constant KEY_CODES
 *
 * @description
 * Key codes read by the CDK keyboard manager.
 *
 * @type {Record<string, number>}
 */
const KEY_CODES: Record<string, number> = { End: 35, Home: 36, ArrowUp: 38, ArrowDown: 40 };

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event with the key code expected by the CDK.
 *
 * @param {HTMLElement} target - Element receiving the keyboard event.
 * @param {string} key - Keyboard key to dispatch.
 */
function press(target: HTMLElement, key: string): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'keyCode', { value: KEY_CODES[key] });
  target.dispatchEvent(event);
}

/**
 * Function queued
 *
 * @description
 * Delivers a key press as incremental hydration hands it over once its `@defer` block hydrated:
 * after its browser dispatch ended, so its phase reads `Event.NONE` (0).
 *
 * @param {HTMLElement} target - Element the key was pressed on.
 * @param {string} key - Key pressed.
 * @param {number} keyCode - Legacy key code the CDK key manager reads.
 */
function queued(target: HTMLElement, key: string, keyCode: number): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

describe('CwAccordion', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);
    await fixture.whenStable();
  });

  afterEach(() => {
    host.remove();
  });

  it('wires each trigger, in a heading, to its named region', () => {
    const backup: HTMLButtonElement = trigger(host, 'How do I back up my instance?');
    const content: HTMLElement = region(host, 'How do I back up my instance?');

    expect(backup.parentElement?.tagName).toBe('H3');
    expect(backup.getAttribute('aria-expanded')).toBe('true');
    expect(content.getAttribute('role')).toBe('region');
    expect(content.getAttribute('aria-labelledby')).toBe(backup.id);
    expect(region(host, 'Can I import from another tool?').closest('[inert]')).not.toBe(null);
  });

  it('keeps one section open in single mode and closes it when collapsible', async () => {
    trigger(host, 'Can I import from another tool?').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.faq()).toBe('import');
    expect(trigger(host, 'How do I back up my instance?').getAttribute('aria-expanded')).toBe(
      'false',
    );

    trigger(host, 'Can I import from another tool?').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.faq()).toBe(null);
  });

  it('keeps the open section open in single mode when not collapsible', async () => {
    fixture.componentInstance.collapsible.set(false);
    await fixture.whenStable();

    trigger(host, 'How do I back up my instance?').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.faq()).toBe('backup');
  });

  it('opens sections independently in multiple mode, never a disabled one', async () => {
    trigger(host, 'Custom fields').click();
    trigger(host, 'History').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.sections()).toEqual(['fields', 'history']);

    const automations: HTMLButtonElement = trigger(host, 'Automations');
    expect(automations.disabled).toBe(true);

    trigger(host, 'Custom fields').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.sections()).toEqual(['history']);
  });

  it('moves between triggers with the arrows, Home and End, skipping disabled ones', async () => {
    const fields: HTMLButtonElement = trigger(host, 'Custom fields');
    const history: HTMLButtonElement = trigger(host, 'History');
    fields.focus();

    press(fields, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(history);

    press(history, 'Home');
    expect(document.activeElement).toBe(fields);

    press(fields, 'End');
    expect(document.activeElement).toBe(history);

    press(history, 'ArrowUp');
    expect(document.activeElement).toBe(fields);
  });

  it('leaves the focus on another control when a key queued before hydration replays', async () => {
    const fields: HTMLButtonElement = trigger(host, 'Custom fields');
    fields.focus();
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    outside.focus();
    try {
      queued(fields, 'ArrowDown', 40);
      await fixture.whenStable();
      expect(document.activeElement).toBe(outside);

      // While the focus is still in the group, a queued key moves it as a live one does.
      fields.focus();
      queued(fields, 'ArrowDown', 40);
      await fixture.whenStable();
      expect(document.activeElement).toBe(trigger(host, 'History'));
    } finally {
      outside.remove();
    }
  });

  it('leaves the focus on a field of an open panel when a key queued before hydration replays', async () => {
    fixture.componentInstance.sections.set(['fields']);
    await fixture.whenStable();
    const fields: HTMLButtonElement = trigger(host, 'Custom fields');
    fields.focus();
    const client: HTMLInputElement | null = host.querySelector<HTMLInputElement>(
      'input[aria-label="Client"]',
    );
    client?.focus();
    expect(document.activeElement).toBe(client);

    queued(fields, 'ArrowDown', 40);
    await fixture.whenStable();

    expect(document.activeElement).toBe(client);
  });
});
