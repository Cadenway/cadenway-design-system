import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, signal, viewChild, type Signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { provideCwStepperLabels } from './stepper.providers';
import { CwStep } from './step/step.component';
import { CwStepper } from './stepper.component';
import type { CwStepperTone } from './stepper.types';

/**
 * Class Host
 *
 * @description
 * Hosts horizontal and vertical installation journeys for interaction tests.
 */
@Component({
  imports: [CwStepper, CwStep],
  template: `
    <cw-stepper #setup ariaLabel="First setup" [(selected)]="step">
      <cw-step label="Instance" completed>
        <h2>Your instance</h2>
      </cw-step>
      <cw-step label="Administrator account" [completed]="adminValid()">
        <h2>Administrator account</h2>
        <input aria-label="Email address" />
      </cw-step>
      <cw-step label="Team" description="invite the people you work with.">
        <h2>Team</h2>
        <button type="button" (click)="setup.next()">Continue</button>
      </cw-step>
      <cw-step label="Email server" optional [error]="smtpError()" />
      <cw-step label="First space" />
    </cw-stepper>

    <cw-stepper orientation="vertical" ariaLabel="Guided setup" [(selected)]="verticalStep">
      <cw-step label="Instance" description="cadenway.example.com · version 1.5.0" completed />
      <cw-step
        label="Email server"
        optional
        error="SMTP connection refused: check the host and the port, or skip this step."
      />
      <cw-step label="Team" description="Invite the people you work with.">
        <p>Invitation form</p>
      </cw-step>
      <cw-step label="First space" />
    </cw-stepper>
  `,
})
class Host {
  // #region Properties
  /**
   * Property setup
   * @readonly
   *
   * @description
   * Stepper instance controlled by the fixture.
   *
   * @type {Signal<CwStepper>}
   */
  public readonly setup: Signal<CwStepper> = viewChild.required<CwStepper>('setup');

  /**
   * Property step
   * @readonly
   *
   * @description
   * Selected horizontal step.
   *
   * @type {WritableSignal<number>}
   */
  public readonly step: WritableSignal<number> = signal(2);

  /**
   * Property verticalStep
   * @readonly
   *
   * @description
   * Selected vertical step.
   *
   * @type {WritableSignal<number>}
   */
  public readonly verticalStep: WritableSignal<number> = signal(2);

  /**
   * Property adminValid
   * @readonly
   *
   * @description
   * Completion state of the administrator step.
   *
   * @type {WritableSignal<boolean | undefined>}
   */
  public readonly adminValid: WritableSignal<boolean | undefined> = signal<boolean | undefined>(
    true,
  );

  /**
   * Property smtpError
   * @readonly
   *
   * @description
   * Optional SMTP error message.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly smtpError: WritableSignal<string | null> = signal<string | null>(null);
  // #endregion
}

/**
 * Function list
 *
 * @description
 * Finds a step list by its accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the step lists.
 * @param {string} name - Accessible name of the list.
 *
 * @returns {HTMLElement} Matching step list.
 */
function list(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | null = host.querySelector<HTMLElement>(`ol[aria-label="${name}"]`);
  if (!found) throw new Error(`No list named ${name}`);
  return found;
}

/**
 * Function readable
 *
 * @description
 * Reads text while skipping nodes hidden from assistive technology.
 *
 * @param {Node} node - Node whose accessible text is read.
 *
 * @returns {string} Text excluding nodes hidden from assistive technology.
 */
function readable(node: Node): string {
  if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return '';
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  return Array.from(node.childNodes, readable).join(' ');
}

/**
 * Function steps
 *
 * @description
 * Returns the accessible text of each visible step.
 *
 * @param {HTMLElement} ol - Step list to inspect.
 *
 * @returns {string[]} Accessible text of each visible step.
 */
function steps(ol: HTMLElement): string[] {
  return Array.from(ol.children)
    .filter((li) => li.getAttribute('aria-hidden') !== 'true')
    .map((li) => readable(li).replace(/\s+/g, ' ').replace(/ ,/g, ',').trim());
}

/**
 * Function stepButton
 *
 * @description
 * Finds a reachable step button by its label.
 *
 * @param {HTMLElement} ol - Step list containing the button.
 * @param {string} label - Visible step label.
 *
 * @returns {HTMLButtonElement} Matching step button.
 */
function stepButton(ol: HTMLElement, label: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    ol.querySelectorAll<HTMLButtonElement>('button'),
  ).find((button) => button.textContent.trim().startsWith(label));
  if (!found) throw new Error(`No step button ${label}`);
  return found;
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to a fixture element.
 *
 * @param {Element} target - Element receiving the event.
 * @param {string} value - Keyboard key to dispatch.
 */
function key(target: Element, value: string): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }),
  );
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

describe('CwStepper', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;
  let announced: string[];

  beforeEach(async () => {
    announced = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: LiveAnnouncer,
          useValue: {
            announce: (message: string) => {
              announced.push(message);
              return Promise.resolve();
            },
          },
        },
      ],
    });
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('lists the steps with their state in hidden text', () => {
    const ol: HTMLElement = list(host, 'First setup');

    expect(steps(ol)).toEqual([
      'Instance — step 1, done',
      'Administrator account — step 2, done',
      'Team — step 3, current',
      'Email server — step 4, upcoming (optional)',
      'First space — step 5, upcoming',
    ]);
    const current: Element | null = ol.querySelector('[aria-current="step"]');
    expect(current?.textContent).toContain('Team');
  });

  it('makes the done steps buttons and leaves the steps to come as text', () => {
    const ol: HTMLElement = list(host, 'First setup');

    expect(Array.from(ol.querySelectorAll('button')).map((b) => b.textContent.trim())).toEqual([
      'Instance — step 1, done',
      'Administrator account — step 2, done',
    ]);
  });

  it('shows the position, the description and only the current panel', () => {
    expect(host.textContent).toContain('Step 3 of 5 — invite the people you work with.');
    const panel: HTMLElement | null = host.querySelector<HTMLElement>('[role="group"]');
    expect(panel?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(document.getElementById(panel?.getAttribute('aria-labelledby') ?? '')?.textContent).toBe(
      'Team',
    );
    expect(panel?.textContent).toContain('Team');
    expect(host.textContent).not.toContain('Your instance');
  });

  it('goes back to a done step, announces it and focuses its title', async () => {
    stepButton(list(host, 'First setup'), 'Instance').click();
    await fixture.whenStable();

    expect(component.step()).toBe(0);
    expect(announced).toEqual(['Step 1 of 5: Instance']);
    expect(document.activeElement?.textContent).toBe('Your instance');
  });

  it('moves on with next() from the panel and counts the step as done', async () => {
    const next: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
      (button) => button.textContent.trim() === 'Continue',
    );
    next?.click();
    await fixture.whenStable();

    expect(component.step()).toBe(3);
    expect(steps(list(host, 'First setup'))[2]).toBe('Team — step 3, done');
    expect(announced).toEqual(['Step 4 of 5: Email server']);
  });

  it('does not move forward from an invalid step in a linear stepper', async () => {
    component.step.set(1);
    component.adminValid.set(false);
    await fixture.whenStable();

    component.setup().next();
    await fixture.whenStable();
    expect(component.step()).toBe(1);

    component.adminValid.set(true);
    await fixture.whenStable();
    component.setup().next();
    await fixture.whenStable();
    expect(component.step()).toBe(2);
  });

  it('never makes a step to come clickable in a linear stepper', async () => {
    component.step.set(0);
    await fixture.whenStable();

    // Administrator account is completed: reachable; Team was never passed: plain text.
    const ol: HTMLElement = list(host, 'First setup');
    expect(Array.from(ol.querySelectorAll('button')).map((b) => b.textContent.trim())).toEqual([
      'Administrator account — step 2, done',
    ]);
  });

  it('goes back with previous() and resets to the first step', async () => {
    component.setup().previous();
    await fixture.whenStable();
    expect(component.step()).toBe(1);

    component.setup().reset();
    await fixture.whenStable();
    expect(component.step()).toBe(0);
  });

  it('moves the focus between reachable steps with the arrows, Home and End', () => {
    const ol: HTMLElement = list(host, 'First setup');
    const first: HTMLButtonElement = stepButton(ol, 'Instance');
    const second: HTMLButtonElement = stepButton(ol, 'Administrator account');
    first.focus();

    key(first, 'ArrowRight');
    expect(document.activeElement).toBe(second);
    key(second, 'Home');
    expect(document.activeElement).toBe(first);
    key(first, 'End');
    expect(document.activeElement).toBe(second);
  });

  it('leaves the focus on another control when a key queued before hydration replays', () => {
    const ol: HTMLElement = list(host, 'First setup');
    const first: HTMLButtonElement = stepButton(ol, 'Instance');
    first.focus();
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    outside.focus();
    try {
      queued(first, 'ArrowRight', 39);
      expect(document.activeElement).toBe(outside);

      // While the focus is still in the group, a queued key moves it as a live one does.
      first.focus();
      queued(first, 'ArrowRight', 39);
      expect(document.activeElement).toBe(stepButton(ol, 'Administrator account'));
    } finally {
      outside.remove();
    }
  });

  it('shows an error as an alert under the row', async () => {
    component.smtpError.set('SMTP connection refused.');
    await fixture.whenStable();

    const alert: Element | null = host.querySelector('cw-stepper [role="alert"]');
    expect(alert?.textContent.trim()).toBe('SMTP connection refused.');
    expect(steps(list(host, 'First setup'))[3]).toBe('Email server — step 4, error (optional)');
  });

  it('unfolds the current panel under its label in a vertical stepper', () => {
    const ol: HTMLElement = list(host, 'Guided setup');
    const items: Element[] = Array.from(ol.children);

    expect(ol.parentElement?.getAttribute('data-orientation')).toBe('vertical');
    expect(items[2].getAttribute('aria-current')).toBe('step');
    expect(items[2].textContent).toContain('Invitation form');
    expect(items[1].querySelector('[role="alert"]')?.textContent).toContain(
      'SMTP connection refused',
    );
    expect(items[0].textContent).toContain('cadenway.example.com · version 1.5.0');
  });

  it('lets the user go back to a step in error from a vertical stepper', async () => {
    stepButton(list(host, 'Guided setup'), 'Email server').click();
    await fixture.whenStable();

    expect(component.verticalStep()).toBe(1);
  });
});

/**
 * Class SegmentsHost
 *
 * @description
 * Hosts the onboarding assistant's segmented bar, driven by the consumer's own buttons.
 */
@Component({
  imports: [CwStepper, CwStep],
  template: `
    <cw-stepper #wizard variant="segments" ariaLabel="Steps" [tone]="tone()" [(selected)]="step">
      <cw-step label="Space" />
      <cw-step label="Template" description="Lists and sample tasks to start from." />
      <cw-step label="Team" [error]="teamError()" />
      <cw-step label="Import" [completed]="importDone()" />
    </cw-stepper>
  `,
})
class SegmentsHost {
  // #region Properties
  /**
   * Property wizard
   * @readonly
   *
   * @description
   * Segmented stepper controlled by the fixture.
   *
   * @type {Signal<CwStepper>}
   */
  public readonly wizard: Signal<CwStepper> = viewChild.required<CwStepper>('wizard');

  /**
   * Property step
   * @readonly
   *
   * @description
   * Selected step.
   *
   * @type {WritableSignal<number>}
   */
  public readonly step: WritableSignal<number> = signal(1);

  /**
   * Property tone
   * @readonly
   *
   * @description
   * Fill of the done and current bars.
   *
   * @type {WritableSignal<CwStepperTone>}
   */
  public readonly tone: WritableSignal<CwStepperTone> = signal<CwStepperTone>('default');

  /**
   * Property teamError
   * @readonly
   *
   * @description
   * Optional error message of the team step.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly teamError: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property importDone
   * @readonly
   *
   * @description
   * Explicit completion of the import step, after the current one.
   *
   * @type {WritableSignal<boolean | undefined>}
   */
  public readonly importDone: WritableSignal<boolean | undefined> = signal<boolean | undefined>(
    undefined,
  );
  // #endregion
}

/**
 * Function bars
 *
 * @description
 * Reads the bar drawn above each step label of a segmented stepper.
 *
 * @param {HTMLElement} ol - Step list of the segmented stepper.
 *
 * @returns {string[]} `filled`, `empty` or `error` for each step, in order.
 */
function bars(ol: HTMLElement): string[] {
  return Array.from(ol.children, (li) => {
    const bar: Element | null = li.firstElementChild;
    if (bar?.classList.contains('bg-destructive')) return 'error';
    return bar?.classList.contains('bg-foreground') || bar?.classList.contains('bg-primary')
      ? 'filled'
      : 'empty';
  });
}

describe('CwStepper variant segments', () => {
  let fixture: ComponentFixture<SegmentsHost>;
  let host: HTMLElement;
  let component: SegmentsHost;
  let announced: string[];

  beforeEach(async () => {
    announced = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: LiveAnnouncer,
          useValue: {
            announce: (message: string) => {
              announced.push(message);
              return Promise.resolve();
            },
          },
        },
      ],
    });
    fixture = TestBed.createComponent(SegmentsHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('lists one item per step, the current one marked and every state in hidden text', () => {
    const ol: HTMLElement = list(host, 'Steps');

    expect(ol.parentElement?.getAttribute('data-variant')).toBe('segments');
    expect(steps(ol)).toEqual([
      'Space — step 1, done',
      'Template — step 2, current',
      'Team — step 3, upcoming',
      'Import — step 4, upcoming',
    ]);
    expect(Array.from(ol.children, (li) => li.getAttribute('aria-current'))).toEqual([
      null,
      'step',
      null,
      null,
    ]);
  });

  it('fills the done and current bars in violet with tone="primary"', async () => {
    component.tone.set('primary');
    await fixture.whenStable();
    const ol: HTMLElement = list(host, 'Steps');

    expect(bars(ol)).toEqual(['filled', 'filled', 'empty', 'empty']);
    expect(ol.children[1].firstElementChild?.classList).toContain('bg-primary');
  });

  it('makes no step clickable, even a done one', () => {
    expect(host.querySelectorAll('cw-stepper button')).toHaveLength(0);
  });

  it('writes no position line of its own', () => {
    expect(host.textContent).not.toContain('Step 2 of 4');
  });

  it('moves with next() and previous() and announces the new step', async () => {
    component.wizard().next();
    await fixture.whenStable();
    expect(component.step()).toBe(2);
    expect(list(host, 'Steps').children[2].getAttribute('aria-current')).toBe('step');

    component.wizard().previous();
    await fixture.whenStable();

    expect(component.step()).toBe(1);
    expect(announced).toEqual(['Step 3 of 4: Team', 'Step 2 of 4: Template']);
  });

  it('counts the steps before a selection made by the consumer as done', async () => {
    component.step.set(3);
    await fixture.whenStable();

    expect(steps(list(host, 'Steps'))).toEqual([
      'Space — step 1, done',
      'Template — step 2, done',
      'Team — step 3, done',
      'Import — step 4, current',
    ]);
    expect(bars(list(host, 'Steps'))).toEqual(['filled', 'filled', 'filled', 'filled']);
  });

  it('fills the bars up to the current step only after going back', async () => {
    component.step.set(0);
    await fixture.whenStable();
    component.wizard().next();
    component.wizard().next();
    await fixture.whenStable();
    component.wizard().previous();
    component.wizard().previous();
    await fixture.whenStable();

    const ol: HTMLElement = list(host, 'Steps');
    expect(component.step()).toBe(0);
    expect(bars(ol)).toEqual(['filled', 'empty', 'empty', 'empty']);
    expect(steps(ol)).toEqual([
      'Space — step 1, current',
      'Template — step 2, upcoming',
      'Team — step 3, upcoming',
      'Import — step 4, upcoming',
    ]);
  });

  it('leaves a later step marked completed empty and to do', async () => {
    component.importDone.set(true);
    await fixture.whenStable();

    const ol: HTMLElement = list(host, 'Steps');
    expect(bars(ol)).toEqual(['filled', 'filled', 'empty', 'empty']);
    expect(steps(ol)[3]).toBe('Import — step 4, upcoming');
    expect(ol.children[3].getAttribute('data-state')).toBe('todo');
  });

  it('shows the description of the current step under the bar', async () => {
    expect(host.textContent).toContain('Lists and sample tasks to start from.');

    component.step.set(2);
    await fixture.whenStable();

    expect(host.textContent).not.toContain('Lists and sample tasks to start from.');
  });

  it('shows an error as an alert under the bar', async () => {
    component.teamError.set('The invitation could not be sent.');
    await fixture.whenStable();

    expect(host.querySelector('cw-stepper [role="alert"]')?.textContent.trim()).toBe(
      'The invitation could not be sent.',
    );
    expect(list(host, 'Steps').children[2].getAttribute('data-state')).toBe('error');
    expect(bars(list(host, 'Steps'))).toEqual(['filled', 'filled', 'error', 'empty']);
  });
});

describe('provideCwStepperLabels', () => {
  it('uses supplied text in the hosted declarations', () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideCwStepperLabels({ optional: '(can be skipped)' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('(can be skipped)');
  });
});
