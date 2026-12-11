import { Component, PLATFORM_ID, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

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

/**
 * Constant USER_AGENTS
 *
 * @description
 * Browser user agents for the WebKit gate on `hidden="until-found"` (WebKit bug 310623).
 *
 * @type {Record<string, string>}
 */
const USER_AGENTS: Record<string, string> = {
  chrome:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
  androidChrome:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
  headlessChrome:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/143.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0',
  safari27:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15',
  iosSafari27:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1',
  safari265:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Safari/605.1.15',
  iosSafari2631:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3.1 Mobile/15E148 Safari/604.1',
  ipadSafari265:
    'Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Mobile/15E148 Safari/604.1',
  iosChrome:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.7499.92 Mobile/15E148 Safari/604.1',
};

// jsdom's own user agent names AppleWebKit without Chrome: run the file as Chrome unless a test
// sets another browser.
beforeEach(() => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(USER_AGENTS['chrome'] ?? '');
});

afterEach(() => {
  vi.restoreAllMocks();
});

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
    expect(region(host, 'Can I import from another tool?').closest('[hidden]')).not.toBe(null);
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

/**
 * Function content
 *
 * @description
 * Finds the folding content element (`cw-accordion-content`) controlled by the named trigger.
 *
 * @param {HTMLElement} host - Fixture containing the sections.
 * @param {string} name - Visible text of the controlling trigger.
 *
 * @returns {HTMLElement} Folding content element of that section.
 */
function content(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | null = region(host, name).closest<HTMLElement>('cw-accordion-content');
  if (!found) throw new Error(`No content for ${name}`);
  return found;
}

/**
 * Function beforeMatch
 *
 * @description
 * Reveals an element as a browser does when find in page or a text fragment matches text inside a
 * `hidden="until-found"` element: it fires a bubbling `beforematch`, then removes `hidden`.
 *
 * @param {HTMLElement} target - Element the match was found in.
 */
function beforeMatch(target: HTMLElement): void {
  target.dispatchEvent(new Event('beforematch', { bubbles: true }));
  if (target.getAttribute('hidden') === 'until-found') target.removeAttribute('hidden');
}

/**
 * Function transitionEnd
 *
 * @description
 * Dispatches the end of a transition, as a browser does when a folding panel has collapsed.
 *
 * @param {HTMLElement} target - Element whose transition ended.
 * @param {string} propertyName - Transitioned property.
 */
function transitionEnd(target: HTMLElement, propertyName: string): void {
  const event: Event = new Event('transitionend', { bubbles: true });
  Object.defineProperty(event, 'propertyName', { value: propertyName });
  target.dispatchEvent(event);
}

describe('CwAccordion searchable panels', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    // jsdom exposes `onbeforematch`, as a browser supporting `hidden="until-found"` does.
    expect('onbeforematch' in HTMLElement.prototype).toBe(true);
    fixture = TestBed.createComponent(Host);
    host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);
    await fixture.whenStable();
  });

  afterEach(() => {
    host.remove();
    document.documentElement.removeAttribute('data-reduced-motion');
  });

  it('hides a closed panel until found once rendered in a supporting browser', () => {
    const closed: HTMLElement = content(host, 'Can I import from another tool?');
    const open: HTMLElement = content(host, 'How do I back up my instance?');

    expect(closed.getAttribute('hidden')).toBe('until-found');
    expect(closed.hasAttribute('inert')).toBe(false);
    expect(open.hasAttribute('hidden')).toBe(false);
    expect(open.hasAttribute('inert')).toBe(false);
  });

  it('keeps a disabled section inert, so its text cannot be found', () => {
    const disabled: HTMLElement = content(host, 'Automations');

    expect(disabled.hasAttribute('inert')).toBe(true);
    expect(disabled.hasAttribute('hidden')).toBe(false);
  });

  it('opens the matched section in single mode and closes the other one', async () => {
    const valueChanges: CwAccordionValue[] = [];
    const faq: CwAccordion = fixture.debugElement
      .query(By.directive(CwAccordion))
      .injector.get(CwAccordion);
    faq.value.subscribe((value: CwAccordionValue) => valueChanges.push(value));
    const matched: HTMLElement = content(host, 'Can I import from another tool?');

    beforeMatch(matched);
    await fixture.whenStable();

    expect(fixture.componentInstance.faq()).toBe('import');
    expect(valueChanges).toEqual(['import']);
    expect(trigger(host, 'Can I import from another tool?').getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(matched.hasAttribute('hidden')).toBe(false);
    expect(content(host, 'How do I back up my instance?').getAttribute('hidden')).toBe(
      'until-found',
    );
  });

  it('hides the panel again when a value change subscriber keeps the section closed', async () => {
    const faq: CwAccordion = fixture.debugElement
      .query(By.directive(CwAccordion))
      .injector.get(CwAccordion);
    // A controlled selection: the consumer puts the previous value back as soon as it changes.
    faq.value.subscribe(() => {
      faq.value.set('backup');
    });
    const matched: HTMLElement = content(host, 'Can I import from another tool?');

    beforeMatch(matched);
    await fixture.whenStable();

    expect(fixture.componentInstance.faq()).toBe('backup');
    expect(trigger(host, 'Can I import from another tool?').getAttribute('aria-expanded')).toBe(
      'false',
    );
    expect(matched.getAttribute('hidden')).toBe('until-found');
    expect(content(host, 'How do I back up my instance?').hasAttribute('hidden')).toBe(false);
  });

  it('opens each matched section in multiple mode', async () => {
    beforeMatch(content(host, 'Custom fields'));
    await fixture.whenStable();
    beforeMatch(content(host, 'History'));
    await fixture.whenStable();

    expect(fixture.componentInstance.sections()).toEqual(['fields', 'history']);
  });

  it('leaves a match inside the panel to the panel it belongs to', async () => {
    beforeMatch(region(host, 'Can I import from another tool?'));
    await fixture.whenStable();

    expect(fixture.componentInstance.faq()).toBe('backup');
  });

  it('folds a section opened by a match when it closes', async () => {
    const matched: HTMLElement = content(host, 'Custom fields');
    beforeMatch(matched);
    await fixture.whenStable();
    matched.style.transitionDuration = '300ms';

    trigger(host, 'Custom fields').click();
    await fixture.whenStable();

    expect(matched.hasAttribute('inert')).toBe(true);
    expect(matched.hasAttribute('hidden')).toBe(false);

    transitionEnd(matched, 'opacity');
    await fixture.whenStable();
    expect(matched.hasAttribute('hidden')).toBe(false);

    transitionEnd(matched, 'grid-template-rows');
    await fixture.whenStable();
    expect(matched.getAttribute('hidden')).toBe('until-found');
    expect(matched.hasAttribute('inert')).toBe(false);
  });

  it('hides a folding panel after its transition when no transition end comes', async () => {
    vi.useFakeTimers();
    try {
      const folding: HTMLElement = content(host, 'How do I back up my instance?');
      folding.style.transitionDuration = '300ms';

      trigger(host, 'How do I back up my instance?').click();
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
      expect(folding.hasAttribute('inert')).toBe(true);

      await vi.advanceTimersByTimeAsync(400);
      fixture.detectChanges();
      expect(folding.getAttribute('hidden')).toBe('until-found');
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides a closing panel at once under reduced motion', async () => {
    document.documentElement.setAttribute('data-reduced-motion', '');
    const folding: HTMLElement = content(host, 'How do I back up my instance?');
    folding.style.transitionDuration = '300ms';

    trigger(host, 'How do I back up my instance?').click();
    await fixture.whenStable();

    expect(folding.getAttribute('hidden')).toBe('until-found');
    expect(folding.hasAttribute('inert')).toBe(false);
  });
});

describe('CwAccordion closed panels without hidden="until-found"', () => {
  let handler: PropertyDescriptor | undefined;

  beforeEach(() => {
    handler = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onbeforematch');
  });

  afterEach(() => {
    if (handler) Object.defineProperty(HTMLElement.prototype, 'onbeforematch', handler);
  });

  it('keeps closed panels inert in a browser without beforematch', async () => {
    // A browser without `hidden="until-found"` has no `onbeforematch` handler.
    Reflect.deleteProperty(HTMLElement.prototype, 'onbeforematch');
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const closed: HTMLElement = content(host, 'Can I import from another tool?');

    expect(closed.hasAttribute('inert')).toBe(true);
    expect(closed.hasAttribute('hidden')).toBe(false);
  });

  it('renders closed panels inert on the server, never hidden until found', async () => {
    // Hydration would otherwise remove a server-rendered `hidden="until-found"` from script, which
    // WebKit before Safari 27 breaks for VoiceOver (WebKit bug 310623).
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(content(host, 'Can I import from another tool?').hasAttribute('hidden')).toBe(false);
    expect(content(host, 'Can I import from another tool?').hasAttribute('inert')).toBe(true);
    expect(content(host, 'How do I back up my instance?').hasAttribute('hidden')).toBe(false);
    expect(content(host, 'How do I back up my instance?').hasAttribute('inert')).toBe(false);
    expect(content(host, 'Automations').hasAttribute('inert')).toBe(true);
  });
});

describe('CwAccordion on WebKit before Safari 27', () => {
  /**
   * Function closedPanel
   *
   * @description
   * Renders the accordions in the given browser and returns a closed, enabled panel.
   *
   * @param {string} userAgent - User agent the browser reports.
   *
   * @returns {Promise<HTMLElement>} Folding content of the closed "import" section.
   */
  async function closedPanel(userAgent: string): Promise<HTMLElement> {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    return content(fixture.nativeElement as HTMLElement, 'Can I import from another tool?');
  }

  it.each(['safari265', 'iosSafari2631', 'ipadSafari265', 'iosChrome'])(
    'keeps closed panels inert in %s, whose VoiceOver cannot enter a panel revealed from script',
    async (browser: string) => {
      const closed: HTMLElement = await closedPanel(USER_AGENTS[browser] ?? '');

      expect(closed.hasAttribute('inert')).toBe(true);
      expect(closed.hasAttribute('hidden')).toBe(false);
    },
  );

  it.each([
    'safari27',
    'iosSafari27',
    'chrome',
    'headlessChrome',
    'edge',
    'androidChrome',
    'firefox',
  ])('hides closed panels until found in %s', async (browser: string) => {
    const closed: HTMLElement = await closedPanel(USER_AGENTS[browser] ?? '');

    expect(closed.getAttribute('hidden')).toBe('until-found');
    expect(closed.hasAttribute('inert')).toBe(false);
  });

  it('opens and closes a section without hidden="until-found" in Safari 26', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(USER_AGENTS['safari265'] ?? '');
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const panel: HTMLElement = content(host, 'Can I import from another tool?');

    trigger(host, 'Can I import from another tool?').click();
    await fixture.whenStable();
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(panel.hasAttribute('hidden')).toBe(false);

    trigger(host, 'Can I import from another tool?').click();
    await fixture.whenStable();
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.hasAttribute('hidden')).toBe(false);
  });

  it('never sets hidden on a panel in Safari 26, from the first render to a fold', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(USER_AGENTS['safari265'] ?? '');
    const changes: string[] = [];
    const watch: MutationObserver = new MutationObserver((records) => {
      changes.push(...records.map((record) => record.attributeName ?? ''));
    });
    watch.observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    try {
      const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
      const host: HTMLElement = document.body.appendChild(fixture.nativeElement as HTMLElement);
      await fixture.whenStable();
      trigger(host, 'Can I import from another tool?').click();
      await fixture.whenStable();
      trigger(host, 'Can I import from another tool?').click();
      await fixture.whenStable();
      host.remove();
      await Promise.resolve();

      expect(changes).toEqual([]);
    } finally {
      watch.disconnect();
    }
  });
});
