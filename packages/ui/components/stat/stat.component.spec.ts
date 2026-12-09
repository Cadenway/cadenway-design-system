import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { CwStatGroup } from './stat-group/stat-group.component';
import { CwStatIconDef } from './stat-icon/stat-icon.directive';
import { CwStatSparkline } from './stat-sparkline/stat-sparkline.component';
import { CwStat } from './stat.component';
import { provideCwStatLabels } from './stat.providers';
import type { CwStatGoal } from './stat.types';

/**
 * Class Host
 *
 * @description
 * Hosts statistics exercising grouping, loading and goal states.
 */
@Component({
  imports: [CwStat, CwStatGroup, CwStatSparkline],
  template: `
    <cw-stat-group ariaLabel="Week 46">
      <cw-stat
        label="Done this week"
        value="21"
        delta="+7"
        trend="up"
        sentiment="positive"
        comparison="compared with W45"
      />
      <cw-stat label="Overdue" [value]="3" delta="+1" trend="up" sentiment="negative" />
      <cw-stat label="Members" [value]="1250" />
    </cw-stat-group>
    <cw-stat label="Tasks created" value="42" delta="+12%" trend="up">
      <cw-stat-sparkline [data]="[3, 4, 2, 6, 5, 8, 9]" />
    </cw-stat>
    <cw-stat label="Points delivered" value="34" [goal]="goal()" />
    <cw-stat label="Open tasks" value="18" [loading]="loading()" [refreshing]="refreshing()" />
  `,
})
class Host {
  // #region Properties
  /**
   * Property goal
   * @readonly
   *
   * @description
   * Goal displayed by the delivered points statistic.
   *
   * @type {WritableSignal<CwStatGoal | null>}
   */
  public readonly goal: WritableSignal<CwStatGoal | null> = signal<CwStatGoal | null>({
    value: 34,
    max: 50,
    unit: 'committed',
  });

  /**
   * Property loading
   * @readonly
   *
   * @description
   * Controls the first-load state.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property refreshing
   * @readonly
   *
   * @description
   * Controls the refresh state.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly refreshing: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Function stat
 *
 * @description
 * Finds a statistic by its visible label.
 *
 * @param {HTMLElement} host - Fixture containing statistics.
 * @param {string} label - Visible statistic label.
 *
 * @returns {HTMLElement} Statistic with the requested label.
 */
function stat(host: HTMLElement, label: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('cw-stat'),
  ).find((element) => element.textContent.trim().startsWith(label));
  if (!found) throw new Error(`No stat labelled ${label}`);
  return found;
}

describe('CwStat', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('reads the label, the value, then the change with its direction in words', () => {
    const done: HTMLElement = stat(host, 'Done this week');

    // The template drops the whitespace between elements: the parts follow each other.
    expect(done.textContent.trim()).toMatch(/^Done this week\s*21\s*up: \+7\s*compared with W45$/);
    expect(done.dataset['trend']).toBe('up');
    expect(done.dataset['sentiment']).toBe('positive');
  });

  it('keeps the sentiment apart from the sign of the change', () => {
    const late: HTMLElement = stat(host, 'Overdue');

    expect(late.dataset['trend']).toBe('up');
    expect(late.dataset['sentiment']).toBe('negative');
  });

  it('formats a numeric value in the default locale and hides the change row without a change', () => {
    const members: HTMLElement = stat(host, 'Members');

    expect(members.textContent.trim()).toMatch(/^Members\s*1,250$/);
  });

  it('names the group and keeps the sparkline away from assistive technologies', () => {
    expect(host.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Week 46');
    expect(host.querySelector('cw-stat-sparkline')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws the goal as a progress bar named by the label', () => {
    const bar: HTMLElement | null = host.querySelector<HTMLElement>('[role="progressbar"]');

    expect(bar?.getAttribute('aria-label')).toBe('Points delivered');
    expect(bar?.getAttribute('aria-valuenow')).toBe('34');
    expect(bar?.getAttribute('aria-valuemax')).toBe('50');
    expect(bar?.getAttribute('aria-valuetext')).toBe('34 of 50 committed · 68%');
  });

  it('marks the first load busy and keeps the real label', async () => {
    component.loading.set(true);
    await fixture.whenStable();
    const open: HTMLElement = stat(host, 'Open tasks');

    expect(open.getAttribute('aria-busy')).toBe('true');
    expect(open.textContent.trim()).toBe('Open tasks');
  });

  it('announces a refresh while showing the old value', async () => {
    component.refreshing.set(true);
    await fixture.whenStable();
    const open: HTMLElement = stat(host, 'Open tasks');

    expect(open.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Refreshing');
    expect(open.textContent).toContain('18');
    expect(open.getAttribute('aria-busy')).toBeNull();
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('de-DE')] });
  });

  it('formats numeric values and goal amounts in the provided locale', () => {
    const fixture: ComponentFixture<CwStat> = TestBed.createComponent(CwStat);
    fixture.componentRef.setInput('label', 'Points delivered');
    fixture.componentRef.setInput('value', 1234.5);
    fixture.componentRef.setInput('goal', { value: 1234.5, max: 2500, unit: 'committed' });
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('1.234,5');
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')).toMatch(
      /^1\.234,5 of 2\.500 committed · 49\s%$/,
    );
  });
});

describe('provideCwStatLabels', () => {
  it('replaces trend, goal and refresh texts', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwStatLabels({ up: 'rising', goalOf: 'out of', refreshing: 'Updating' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.refreshing.set(true);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('rising');
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')).toContain(
      '34 out of 50',
    );
    expect(host.querySelector('[aria-label="Updating"]')).not.toBeNull();
  });
});

/**
 * Class ToneHost
 *
 * @description
 * Hosts a responsive group whose late count is colored, and a figure with an icon.
 */
@Component({
  imports: [CwStat, CwStatGroup, CwStatIconDef],
  template: `
    <cw-stat-group ariaLabel="My tasks" [layout]="layout()">
      <cw-stat label="Assigned to me" value="12" />
      <cw-stat label="Overdue" value="3" [valueTone]="tone()" />
    </cw-stat-group>
    <cw-stat label="Week total" value="31h">
      <ng-template cwStatIcon><span aria-hidden="true" data-testid="icon">o</span></ng-template>
    </cw-stat>
  `,
})
class ToneHost {
  // #region Properties
  /**
   * Property layout
   * @readonly
   *
   * @description
   * Layout of the group.
   *
   * @type {WritableSignal<'row' | 'responsive'>}
   */
  public readonly layout: WritableSignal<'row' | 'responsive'> = signal<'row' | 'responsive'>(
    'responsive',
  );

  /**
   * Property tone
   * @readonly
   *
   * @description
   * Tone of the late count.
   *
   * @type {WritableSignal<'default' | 'positive' | 'negative'>}
   */
  public readonly tone: WritableSignal<'default' | 'positive' | 'negative'> = signal<
    'default' | 'positive' | 'negative'
  >('negative');
  // #endregion
}

describe('CwStat value tone, icon and group layout', () => {
  let fixture: ComponentFixture<ToneHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ToneHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('marks the tone of the value, foreground by default', async () => {
    const group: Element | null = host.querySelector('[role="group"]');
    const stats: HTMLElement[] = Array.from(group?.querySelectorAll('cw-stat') ?? []);
    expect(stats.map((stat) => stat.getAttribute('data-value-tone'))).toEqual([
      'default',
      'negative',
    ]);
    fixture.componentInstance.tone.set('default');
    await fixture.whenStable();
    expect(stats[1].getAttribute('data-value-tone')).toBe('default');
  });

  it('names the group and exposes its layout', async () => {
    const group: Element | null = host.querySelector('[role="group"]');
    expect(group?.getAttribute('aria-label')).toBe('My tasks');
    expect(group?.getAttribute('data-layout')).toBe('responsive');
    fixture.componentInstance.layout.set('row');
    await fixture.whenStable();
    expect(group?.getAttribute('data-layout')).toBe('row');
  });

  it('draws the icon before the label', () => {
    const icon: Element | null = host.querySelector('[data-testid="icon"]');
    expect(icon?.nextElementSibling?.textContent).toBe('Week total');
  });
});
