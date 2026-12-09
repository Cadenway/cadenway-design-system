import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { CwProgress } from './progress.component';

/**
 * Class Host
 * @class Host
 *
 * @description
 * Test host with determinate, mutable and indeterminate progress bars.
 */
@Component({
  imports: [CwProgress],
  template: `
    <cw-progress
      variant="success"
      size="sm"
      [value]="done()"
      [max]="5"
      ariaLabel="Subtasks done"
      valueText="2 of 5"
    />
    <cw-progress [value]="sprint()" ariaLabel="Sprint 14 progress" />
    <cw-progress [value]="null" ariaLabel="File analysis" />
    <cw-progress variant="primary" [value]="40" ariaLabel="Onboarding" />
  `,
})
class Host {
  // #region Properties
  /**
   * Property done
   * @readonly
   *
   * @description
   * Completed subtask count used to test clamping and the complete state.
   *
   * @type {WritableSignal<number>}
   * @default 2
   */
  public readonly done: WritableSignal<number> = signal(2);

  /**
   * Property sprint
   * @readonly
   *
   * @description
   * Sprint progress amount, which can be set to null to indicate an unknown value.
   *
   * @type {WritableSignal<number | null>}
   * @default 68
   */
  public readonly sprint: WritableSignal<number | null> = signal<number | null>(68);
  // #endregion
}

/**
 * Function bar
 *
 * @description
 * Finds a progress bar in the test host by its accessible name.
 *
 * @param {HTMLElement} host - Container holding the progress bars.
 * @param {string} name - Exact aria-label of the desired bar.
 *
 * @returns {HTMLElement} First matching progress bar.
 *
 * @throws {Error} When no bar has the requested name.
 */
function bar(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('[role="progressbar"]'),
  ).find((element) => element.getAttribute('aria-label') === name);
  if (!found) throw new Error(`No progress bar named ${name}`);
  return found;
}

describe('CwProgress', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('exposes the range, the value and the given value text', () => {
    const subtasks: HTMLElement = bar(host, 'Subtasks done');

    expect(subtasks.getAttribute('aria-valuemin')).toBe('0');
    expect(subtasks.getAttribute('aria-valuemax')).toBe('5');
    expect(subtasks.getAttribute('aria-valuenow')).toBe('2');
    expect(subtasks.getAttribute('aria-valuetext')).toBe('2 of 5');
    expect(subtasks.dataset['state']).toBe('loading');
    expect(subtasks.dataset['variant']).toBe('success');
    expect(subtasks.dataset['size']).toBe('sm');
  });

  it('fills a primary bar in violet', () => {
    const start: HTMLElement = bar(host, 'Onboarding');

    expect(start.dataset['variant']).toBe('primary');
    expect(start.querySelector('.bg-primary')).not.toBeNull();
  });

  it('reads the rounded percentage by default', () => {
    expect(bar(host, 'Sprint 14 progress').getAttribute('aria-valuetext')).toBe('68%');
  });

  it('writes the default percentage in the provided locale', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideCwLocale('de-DE')] });
    const german: ComponentFixture<Host> = TestBed.createComponent(Host);
    await german.whenStable();

    expect(
      bar(german.nativeElement as HTMLElement, 'Sprint 14 progress').getAttribute('aria-valuetext'),
    ).toBe('68 %');
  });

  it('is complete at the maximum and clamps an overrun', async () => {
    component.done.set(7);
    await fixture.whenStable();
    const subtasks: HTMLElement = bar(host, 'Subtasks done');

    expect(subtasks.getAttribute('aria-valuenow')).toBe('5');
    expect(subtasks.dataset['state']).toBe('complete');
  });

  it('has no value while indeterminate', async () => {
    const analysis: HTMLElement = bar(host, 'File analysis');
    expect(analysis.dataset['state']).toBe('indeterminate');
    expect(analysis.hasAttribute('aria-valuenow')).toBe(false);
    expect(analysis.hasAttribute('aria-valuetext')).toBe(false);

    component.sprint.set(null);
    await fixture.whenStable();
    expect(bar(host, 'Sprint 14 progress').hasAttribute('aria-valuenow')).toBe(false);
  });
});

/**
 * Class ExpectedHost
 * @class ExpectedHost
 *
 * @description
 * Test host with a goal's progress and the progress expected at this date.
 */
@Component({
  imports: [CwProgress],
  template: `
    <cw-progress
      [value]="40"
      [expected]="expected()"
      ariaLabel="Progress"
      valueText="40%, expected 55%"
    />
  `,
})
class ExpectedHost {
  // #region Properties
  /**
   * Property expected
   * @readonly
   *
   * @description
   * Expected progress, null for none.
   *
   * @type {WritableSignal<number | null>}
   */
  public readonly expected: WritableSignal<number | null> = signal<number | null>(55);
  // #endregion
}

describe('CwProgress expected progress', () => {
  it('draws a decorative tick at the expected progress, clamped to the range', async () => {
    const fixture: ComponentFixture<ExpectedHost> = TestBed.createComponent(ExpectedHost);
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const progress: HTMLElement = bar(host, 'Progress');
    const tick: HTMLElement | null = progress.querySelector('[data-expected]');

    expect(tick?.getAttribute('aria-hidden')).toBe('true');
    expect(tick?.style.left).toBe('55%');
    expect(progress.getAttribute('aria-valuenow')).toBe('40');
    expect(progress.getAttribute('aria-valuetext')).toBe('40%, expected 55%');

    fixture.componentInstance.expected.set(140);
    await fixture.whenStable();
    expect(progress.querySelector<HTMLElement>('[data-expected]')?.style.left).toBe('100%');

    fixture.componentInstance.expected.set(0);
    await fixture.whenStable();
    expect(progress.querySelector<HTMLElement>('[data-expected]')?.style.left).toBe('0%');

    fixture.componentInstance.expected.set(null);
    await fixture.whenStable();
    expect(progress.querySelector('[data-expected]')).toBeNull();
  });
});
