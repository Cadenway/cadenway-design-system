import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CwPasswordStrength } from './password-strength.component';
import { CwPasswordStrengthLevel } from './password-strength-level/password-strength-level.component';
import { provideCwPasswordStrengthLabels } from './password-strength.providers';
import type { CwPasswordRule } from './password-strength.types';

/**
 * Class Host
 *
 * @description
 * Hosts a password field with its level next to the label and its meter below, as the sign-up
 * form of the mockup (`Inscription.dc.html`).
 */
@Component({
  imports: [CwPasswordStrength, CwPasswordStrengthLevel],
  template: `
    <label for="password">Password</label>
    <cw-password-strength-level [for]="strength" />
    <input id="password" type="password" [attr.aria-describedby]="strength.rulesId" />
    <cw-password-strength
      #strength="cwPasswordStrength"
      [value]="password()"
      [minLength]="minLength()"
      [rules]="rules()"
    />
    <cw-password-strength />
  `,
})
class Host {
  // #region Properties
  /**
   * Property password
   *
   * @description
   * Password typed in the field.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  public readonly password: WritableSignal<string> = signal('');

  /**
   * Property minLength
   *
   * @description
   * Minimum length of the default length rule.
   *
   * @type {WritableSignal<number>}
   * @readonly
   */
  public readonly minLength: WritableSignal<number> = signal(12);

  /**
   * Property rules
   *
   * @description
   * Rules replacing the default ones, or none to keep them.
   *
   * @type {WritableSignal<readonly CwPasswordRule[] | undefined>}
   * @readonly
   */
  public readonly rules: WritableSignal<readonly CwPasswordRule[] | undefined> = signal<
    readonly CwPasswordRule[] | undefined
  >(undefined);
  // #endregion
}

/**
 * Function setup
 *
 * @description
 * Renders the host, optionally with label providers, and returns its fixture.
 *
 * @param {unknown[]} providers - Providers of the testing module.
 *
 * @returns {Promise<ComponentFixture<Host>>} Fixture of the rendered host.
 */
async function setup(providers: unknown[] = []): Promise<ComponentFixture<Host>> {
  TestBed.configureTestingModule({ imports: [Host], providers: providers as never[] });
  const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture;
}

/**
 * Function type
 *
 * @description
 * Sets the typed password and waits for the view.
 *
 * @param {ComponentFixture<Host>} fixture - Fixture of the host.
 * @param {string} password - Password to type.
 *
 * @returns {Promise<void>} Resolves once the view is updated.
 */
async function type(fixture: ComponentFixture<Host>, password: string): Promise<void> {
  fixture.componentInstance.password.set(password);
  await fixture.whenStable();
}

/**
 * Function query
 *
 * @description
 * Finds an element of the host, failing the test when it is missing.
 *
 * @param {ComponentFixture<Host>} fixture - Fixture of the host.
 * @param {string} selector - CSS selector of the element.
 *
 * @returns {HTMLElement} The element.
 */
function query(fixture: ComponentFixture<Host>, selector: string): HTMLElement {
  const element: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
    selector,
  );
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}

/**
 * Function rules
 *
 * @description
 * Reads the rule lines of the first meter.
 *
 * @param {ComponentFixture<Host>} fixture - Fixture of the host.
 *
 * @returns {string[]} Text of each rule line, its met state included.
 */
function rules(fixture: ComponentFixture<Host>): string[] {
  return Array.from(
    query(fixture, 'cw-password-strength').querySelectorAll('li'),
    (item: HTMLLIElement) => item.textContent.replace(/\s+/g, ' ').trim(),
  );
}

describe('CwPasswordStrength', () => {
  it('shows an empty meter, the four rules unmet and hides the level before typing', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    const meter: HTMLElement = query(fixture, 'cw-password-strength [role="meter"]');
    const level: HTMLElement = query(fixture, 'cw-password-strength-level');

    expect(meter.getAttribute('aria-label')).toBe('Password strength');
    expect(meter.getAttribute('aria-valuenow')).toBe('0');
    expect(meter.getAttribute('aria-valuemax')).toBe('4');
    expect(meter.getAttribute('aria-valuetext')).toBe('Too short');
    expect(meter.children).toHaveLength(4);
    expect(level.getAttribute('aria-hidden')).toBe('true');
    expect(level.getAttribute('aria-live')).toBe('polite');
    expect(rules(fixture)).toEqual([
      'At least 12 characters (not met)',
      'Upper and lower case letters (not met)',
      'At least one digit (not met)',
      'At least one symbol (not met)',
    ]);
  });

  it('scores the rules met and writes the level in the tone of the score', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    const meter: HTMLElement = query(fixture, 'cw-password-strength [role="meter"]');
    const host: HTMLElement = query(fixture, 'cw-password-strength cw-meter');
    const level: HTMLElement = query(fixture, 'cw-password-strength-level');
    const cases: readonly [string, string, string, string][] = [
      ['cadenway', '1', 'Too short', 'critical'],
      ['Durable', '1', 'Weak', 'critical'],
      ['Durable2', '2', 'Fair', 'high'],
      ['Durable2026!', '4', 'Excellent', 'optimum'],
    ];

    for (const [password, notches, text, zone] of cases) {
      await type(fixture, password);
      expect(meter.getAttribute('aria-valuenow')).toBe(notches);
      expect(meter.getAttribute('aria-valuetext')).toBe(text);
      expect(host.getAttribute('data-zone')).toBe(zone);
      expect(level.textContent.trim()).toBe(text);
      expect(level.getAttribute('aria-hidden')).toBeNull();
    }
    expect(rules(fixture).every((rule: string) => rule.endsWith(' (met)'))).toBe(true);
  });

  it('applies minLength to the length rule', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    fixture.componentInstance.minLength.set(8);
    await type(fixture, 'Durable2');

    expect(rules(fixture)[0]).toBe('At least 8 characters (met)');
    expect(query(fixture, 'cw-password-strength-level').textContent.trim()).toBe('Good');
  });

  it('keeps at least one character for minLength and meets nothing on an empty field', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    fixture.componentInstance.minLength.set(0);
    fixture.componentInstance.rules.set(undefined);
    await type(fixture, '');

    expect(rules(fixture)[0]).toBe('At least 1 character (not met)');
    fixture.componentInstance.rules.set([
      { id: 'no-space', label: 'No spaces', test: (value) => !value.includes(' ') },
    ]);
    await fixture.whenStable();
    expect(rules(fixture)).toEqual(['No spaces (not met)']);
  });

  it('exposes its state through exportAs and hides the level again once cleared', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    const strength: CwPasswordStrength = fixture.debugElement.query(
      By.directive(CwPasswordStrength),
    ).componentInstance as CwPasswordStrength;
    const level: HTMLElement = query(fixture, 'cw-password-strength-level');

    expect([strength.empty(), strength.score(), strength.total()]).toEqual([true, 0, 4]);
    await type(fixture, 'Durable2');
    expect([strength.empty(), strength.score(), strength.level(), strength.tone()]).toEqual([
      false,
      2,
      'Fair',
      'fair',
    ]);
    expect(level.getAttribute('aria-hidden')).toBeNull();

    await type(fixture, '');
    expect(level.getAttribute('aria-hidden')).toBe('true');
    expect(strength.score()).toBe(0);
  });

  it('replaces the default rules with one notch per rule', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    fixture.componentInstance.rules.set([
      { id: 'length', label: '16 characters or more', test: (value) => value.length >= 16 },
      { id: 'space', label: 'At least one space', test: (value) => value.includes(' ') },
    ]);
    await type(fixture, 'correct horse');
    const meter: HTMLElement = query(fixture, 'cw-password-strength [role="meter"]');

    expect(meter.getAttribute('aria-valuemax')).toBe('2');
    expect(meter.getAttribute('aria-valuenow')).toBe('1');
    expect(meter.children).toHaveLength(2);
    expect(rules(fixture)).toEqual(['16 characters or more (not met)', 'At least one space (met)']);
    expect(meter.getAttribute('aria-valuetext')).toBe('Fair');

    await type(fixture, 'correct horse staple');
    expect(meter.getAttribute('aria-valuetext')).toBe('Excellent');
  });

  it('keeps the last level for every rule met, whatever the number of rules', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    fixture.componentInstance.rules.set(
      ['a', 'b', 'c', 'd', 'e'].map((letter: string) => ({
        id: letter,
        label: `Contains ${letter}`,
        test: (value: string): boolean => value.includes(letter),
      })),
    );
    const meter: () => HTMLElement = (): HTMLElement =>
      query(fixture, 'cw-password-strength [role="meter"]');
    const levels: string[] = [];
    for (const password of ['a', 'ab', 'abc', 'abcd', 'abcde']) {
      await type(fixture, password);
      levels.push(meter().getAttribute('aria-valuetext') ?? '');
    }

    expect(levels).toEqual(['Weak', 'Fair', 'Fair', 'Good', 'Excellent']);
    await type(fixture, 'abc');
    expect(query(fixture, 'cw-password-strength cw-meter').getAttribute('data-zone')).toBe('high');
  });

  it('reads letters, digits and symbols in Unicode and counts code points', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    await type(fixture, 'Aa123456789é');
    expect(rules(fixture)[3]).toBe('At least one symbol (not met)');

    await type(fixture, 'Éé1 ');
    expect(rules(fixture).slice(1)).toEqual([
      'Upper and lower case letters (met)',
      'At least one digit (met)',
      'At least one symbol (met)',
    ]);

    await type(fixture, 'Durable2026😀');
    expect(rules(fixture)[0]).toBe('At least 12 characters (met)');
    await type(fixture, 'Durable202😀');
    expect(rules(fixture)[0]).toBe('At least 12 characters (not met)');
  });

  it('draws no meter without rules', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    fixture.componentInstance.rules.set([]);
    await type(fixture, 'Durable2026!');

    expect(query(fixture, 'cw-password-strength').querySelector('[role="meter"]')).toBeNull();
    expect(rules(fixture)).toEqual([]);
  });

  it('gives each rule list its own id for the field description', async () => {
    const fixture: ComponentFixture<Host> = await setup();
    const lists: HTMLElement[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        'cw-password-strength ul',
      ),
    );

    expect(query(fixture, '#password').getAttribute('aria-describedby')).toBe(lists[0]?.id);
    expect(lists[0]?.id).toMatch(/^cw-password-rules-/);
    expect(lists[1]?.id).not.toBe(lists[0]?.id);
  });

  it('takes the texts given by provideCwPasswordStrengthLabels', async () => {
    const fixture: ComponentFixture<Host> = await setup([
      provideCwPasswordStrengthLabels({
        meter: 'Password quality',
        levels: ['Very weak', 'Poor', 'Okay', 'Strong', 'Very strong'],
        met: ' — OK',
        unmet: ' — missing',
        minLength: (count: number): string => `${String(count)}+ characters`,
      }),
    ]);
    await type(fixture, 'Durable');

    expect(query(fixture, 'cw-password-strength [role="meter"]').getAttribute('aria-label')).toBe(
      'Password quality',
    );
    expect(query(fixture, 'cw-password-strength-level').textContent.trim()).toBe('Poor');
    expect(rules(fixture)).toEqual([
      '12+ characters — missing',
      'Upper and lower case letters — OK',
      'At least one digit — missing',
      'At least one symbol — missing',
    ]);
  });
});
