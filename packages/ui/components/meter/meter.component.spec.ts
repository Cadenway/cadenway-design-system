import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwMeterLabels } from './meter.providers';
import { CwMeter } from './meter.component';
import { CwMeterLeadingDef } from './meter-leading/meter-leading.directive';
import type { CwMeterFormat, CwMeterSeries } from './meter.types';

/**
 * Class Host
 *
 * @description
 * Hosts gauges covering ranges, zones, stacked series and loading.
 */
@Component({
  imports: [CwMeter],
  template: `
    <cw-meter
      label="Stockage de l'instance"
      [value]="storage()"
      [max]="10"
      [format]="go"
      note="3,6 Go disponibles"
    />
    <cw-meter label="Charge du sprint 14" [value]="52" [max]="60" [threshold]="45" />
    <cw-meter
      label="Charge du sprint"
      [value]="40"
      [max]="45"
      [low]="30"
      [high]="45"
      [optimum]="40"
      note="Charge idéale"
    />
    <cw-meter label="Sièges" variant="segmented" [segments]="10" [value]="7" [max]="10" />
    <cw-meter label="Appels API" [value]="62" [marker]="80" />
    <cw-meter
      label="Stockage par type"
      variant="stacked"
      [value]="null"
      [max]="10"
      [series]="series"
    />
    <cw-meter ariaLabel="Charge de Léa Martin" size="sm" [value]="null" [max]="20" />
    <cw-meter label="Appels à l'API" [value]="42" [loading]="loading()" />
  `,
})
class Host {
  // #region Properties
  /**
   * Property storage
   * @readonly
   *
   * @description
   * Measured storage amount for zone tests.
   *
   * @type {WritableSignal<number>}
   */
  public readonly storage: WritableSignal<number> = signal(6.4);

  /**
   * Property loading
   * @readonly
   *
   * @description
   * Loading state of the API calls gauge.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property series
   * @readonly
   *
   * @description
   * Stacked storage series.
   *
   * @type {CwMeterSeries[]}
   */
  public readonly series: CwMeterSeries[] = [
    { label: 'Pièces jointes', value: 4.1 },
    { label: 'Documents', value: 2.3 },
  ];

  /**
   * Property go
   * @readonly
   *
   * @description
   * Formats storage values in gigabytes for the fixture.
   *
   * @type {CwMeterFormat}
   */
  public readonly go: CwMeterFormat = (value: number, max: number): string =>
    `${String(value).replace('.', ',')} Go sur ${String(max)} Go`;
  // #endregion
}

/**
 * Function meterNamed
 *
 * @description
 * Finds a meter by its referenced or direct accessible label.
 *
 * @param {HTMLElement} host - Fixture containing the meters.
 * @param {string} name - Accessible label to match.
 *
 * @returns {HTMLElement} Matching meter element.
 */
function meterNamed(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('[role="meter"]'),
  ).find((element) => {
    const labelledBy: string | null = element.getAttribute('aria-labelledby');
    const label: string | null | undefined = labelledBy
      ? host.querySelector(`[id="${labelledBy}"]`)?.textContent.trim()
      : element.getAttribute('aria-label');
    return label === name;
  });
  if (!found) throw new Error(`No meter named ${name}`);
  return found;
}

/**
 * Function gauge
 *
 * @description
 * Finds the component host containing a meter element.
 *
 * @param {HTMLElement} element - Meter element inside the component.
 *
 * @returns {HTMLElement} Containing meter component host.
 */
function gauge(element: HTMLElement): HTMLElement {
  const root: HTMLElement | null = element.closest<HTMLElement>('cw-meter');
  if (!root) throw new Error('Meter host missing');
  return root;
}

describe('CwMeter', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('exposes the range, the value and the formatted value text', () => {
    const storage: HTMLElement = meterNamed(host, "Stockage de l'instance");

    expect(storage.getAttribute('aria-valuenow')).toBe('6.4');
    expect(storage.getAttribute('aria-valuemin')).toBe('0');
    expect(storage.getAttribute('aria-valuemax')).toBe('10');
    expect(storage.getAttribute('aria-valuetext')).toBe('6,4 Go sur 10 Go');
    expect(gauge(storage).dataset['zone']).toBe('normal');
    expect(gauge(storage).textContent).toContain('6,4 Go sur 10 Go');
  });

  it('describes the gauge by its note', () => {
    const storage: HTMLElement = meterNamed(host, "Stockage de l'instance");
    const note: Element | null = host.querySelector(
      `[id="${storage.getAttribute('aria-describedby') ?? ''}"]`,
    );

    expect(note?.textContent.trim()).toBe('3,6 Go disponibles');
  });

  it('enters the high zone at 80 % and the critical zone at 95 % of the range', async () => {
    const storage: HTMLElement = meterNamed(host, "Stockage de l'instance");

    component.storage.set(8);
    await fixture.whenStable();
    expect(gauge(storage).dataset['zone']).toBe('high');

    component.storage.set(9.5);
    await fixture.whenStable();
    expect(gauge(storage).dataset['zone']).toBe('critical');

    component.storage.set(12);
    await fixture.whenStable();
    expect(gauge(storage).dataset['zone']).toBe('critical');
  });

  it('writes the overrun over the threshold', () => {
    const sprint: HTMLElement = meterNamed(host, 'Charge du sprint 14');

    expect(gauge(sprint).dataset['zone']).toBe('critical');
    expect(gauge(sprint).hasAttribute('data-over')).toBe(true);
    expect(sprint.getAttribute('aria-valuetext')).toBe('87 %, +7');
    expect(gauge(sprint).textContent).toContain('+7');
    expect(gauge(sprint).textContent).toContain('Capacité 45');
  });

  it('draws an alert marker without changing the value text or the zone', () => {
    const api: HTMLElement = meterNamed(host, 'Appels API');
    const mark: HTMLElement | null | undefined =
      api.parentElement?.querySelector<HTMLElement>('[data-marker]');

    expect(mark?.style.left).toBe('80%');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
    expect(api.getAttribute('aria-valuetext')).toBe('62 %');
    expect(gauge(api).dataset['zone']).toBe('normal');
  });

  it('is optimum inside the band around the optimum', () => {
    expect(gauge(meterNamed(host, 'Charge du sprint')).dataset['zone']).toBe('optimum');
  });

  it('stays one meter in segmented and stacked forms', () => {
    const seats: HTMLElement = meterNamed(host, 'Sièges');
    expect(seats.getAttribute('aria-valuenow')).toBe('7');

    const byType: HTMLElement = meterNamed(host, 'Stockage par type');
    expect(byType.getAttribute('aria-valuenow')).toBe('6.4');
    const legend: string = gauge(byType).querySelector('ul')?.textContent ?? '';
    expect(legend).toContain('Pièces jointes');
    expect(legend).toContain('4,1');
    expect(legend).toContain('Libre');
    expect(legend).toContain('3,6');
  });

  it('reads « Aucune mesure » without a value and is named by aria-label without a header', () => {
    const load: HTMLElement = meterNamed(host, 'Charge de Léa Martin');

    expect(load.getAttribute('aria-valuetext')).toBe('Aucune mesure');
    expect(load.getAttribute('aria-valuenow')).toBe('0');
  });

  it('replaces the track by a skeleton while loading', async () => {
    component.loading.set(true);
    await fixture.whenStable();
    const calls: HTMLElement | undefined = Array.from(
      host.querySelectorAll<HTMLElement>('cw-meter'),
    ).at(-1);

    expect(calls?.getAttribute('aria-busy')).toBe('true');
    expect(calls?.querySelector('[role="meter"]')).toBeNull();
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-US')] });
  });

  it('formats stacked legend amounts in English', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const legend: string =
      gauge(meterNamed(host, 'Stockage par type')).querySelector('ul')?.textContent ?? '';

    expect(legend).toContain('4.1');
    expect(legend).toContain('3.6');
  });
});

describe('provideCwMeterLabels', () => {
  it('renders provided text', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCwMeterLabels({ threshold: 'Capacity', free: 'Free', unmeasured: 'Not measured' }),
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Capacity');
    expect(host.textContent).toContain('Free');
    expect(meterNamed(host, 'Charge de Léa Martin').getAttribute('aria-valuetext')).toBe(
      'Not measured',
    );
  });
});

/**
 * Class PersonHost
 *
 * @description
 * Hosts the gauges of a workload and a timesheet breakdown: an overloaded person with an avatar
 * and the note in the header, a gauge in a person's color, and stacked parts in data colors.
 */
@Component({
  imports: [CwMeter, CwMeterLeadingDef],
  template: `
    <cw-meter
      label="Léa Martin"
      [value]="load()"
      [max]="6"
      [threshold]="null"
      note="Surchargé"
      notePlacement="header"
      [format]="ratio"
    >
      <ng-template cwMeterLeading><span data-leading aria-hidden="true">LM</span></ng-template>
    </cw-meter>
    <cw-meter label="Hugo Durand" [value]="38" tone="chart-3" />
    <cw-meter
      label="Temps par personne"
      variant="stacked"
      [value]="null"
      [max]="10"
      [series]="parts"
    />
  `,
})
class PersonHost {
  // #region Properties
  /**
   * Property load
   * @readonly
   *
   * @description
   * Open tasks of the overloaded person.
   *
   * @type {WritableSignal<number>}
   */
  public readonly load: WritableSignal<number> = signal(7);

  /**
   * Property parts
   * @readonly
   *
   * @description
   * Stacked parts in data colors.
   *
   * @type {CwMeterSeries[]}
   */
  public readonly parts: CwMeterSeries[] = [
    { label: 'Camille', value: 4, tone: 'chart-1' },
    { label: 'Inès', value: 3, tone: 'chart-2' },
  ];

  /**
   * Property ratio
   * @readonly
   *
   * @description
   * Writes « 7 / 6 ».
   *
   * @type {CwMeterFormat}
   */
  public readonly ratio: CwMeterFormat = (value: number, max: number): string =>
    `${String(value)} / ${String(max)}`;
  // #endregion
}

describe('CwMeter header, tones and range', () => {
  let fixture: ComponentFixture<PersonHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(PersonHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('holds aria-valuenow within the range and keeps the real amount in the value text', async () => {
    const meter: HTMLElement = meterNamed(host, 'Léa Martin');
    expect(meter.getAttribute('aria-valuenow')).toBe('6');
    expect(meter.getAttribute('aria-valuemax')).toBe('6');
    expect(meter.getAttribute('aria-valuetext')).toBe('7 / 6');
    fixture.componentInstance.load.set(-2);
    await fixture.whenStable();
    expect(meter.getAttribute('aria-valuenow')).toBe('0');
  });

  it('writes the note after the label, still describing the meter', () => {
    const meter: HTMLElement = meterNamed(host, 'Léa Martin');
    const note: Element | null = host.querySelector(
      `[id="${meter.getAttribute('aria-describedby') ?? ''}"]`,
    );
    expect(note?.textContent.trim()).toBe('Surchargé');
    expect(note?.tagName).toBe('SPAN');
    expect(gauge(meter).querySelectorAll('p')).toHaveLength(0);
  });

  it('puts the leading element before the label, outside the accessible name', () => {
    const meter: HTMLElement = meterNamed(host, 'Léa Martin');
    const leading: Element | null = gauge(meter).querySelector('[data-leading]');
    expect(leading?.nextElementSibling?.id).toBe(meter.getAttribute('aria-labelledby'));
  });

  it('paints the fill and the stacked parts with data tones, keeping the zone', () => {
    const toned: HTMLElement = meterNamed(host, 'Hugo Durand');
    expect(toned.querySelector('span')?.className).toContain('bg-chart-3');
    expect(gauge(toned).getAttribute('data-zone')).toBe('normal');
    const stacked: HTMLElement = meterNamed(host, 'Temps par personne');
    expect(Array.from(stacked.querySelectorAll('span')).map((part) => part.className)).toEqual([
      expect.stringContaining('bg-chart-1'),
      expect.stringContaining('bg-chart-2'),
    ]);
  });
});

describe('CwMeter note layout', () => {
  /**
   * Component Host
   *
   * @description
   * Hosts one gauge per note icon, each with a note long enough to wrap onto several lines.
   */
  @Component({
    imports: [CwMeter],
    template: `
      <cw-meter label="Seats" [value]="82" [note]="longNote" />
      <cw-meter label="Invited members" [value]="97" [note]="longNote" />
      <cw-meter
        label="Sprint load"
        [value]="40"
        [max]="45"
        [low]="30"
        [high]="45"
        [optimum]="40"
        [note]="longNote"
      />
      <cw-meter label="Storage" [value]="30" [note]="longNote" />
    `,
  })
  class Host {
    // #region Properties
    /**
     * Property longNote
     * @readonly
     *
     * @description
     * Note that wraps when the gauge is narrow.
     *
     * @type {string}
     */
    public readonly longNote: string =
      'The organization is close to its plan limit, so new members cannot be invited until a seat is freed.';
    // #endregion
  }

  it('pins the note icon to the first line of a wrapping note', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    for (const name of ['Seats', 'Invited members', 'Sprint load']) {
      const noteId: string = meterNamed(host, name).getAttribute('aria-describedby') ?? '';
      const note: HTMLElement | null = host.querySelector<HTMLElement>(`[id="${noteId}"]`);
      const icon: Element | null | undefined = note?.querySelector('ng-icon');

      expect(note?.classList.contains('items-start')).toBe(true);
      expect(note?.classList.contains('items-center')).toBe(false);
      expect(icon?.classList.contains('shrink-0')).toBe(true);
      expect(icon?.classList.contains('mt-px')).toBe(true);
    }
  });

  it('keeps a note without an icon on the same row layout', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const noteId: string = meterNamed(host, 'Storage').getAttribute('aria-describedby') ?? '';
    const note: HTMLElement | null = host.querySelector<HTMLElement>(`[id="${noteId}"]`);

    expect(note?.classList.contains('items-start')).toBe(true);
    expect(note?.querySelector('ng-icon')).toBeNull();
  });
});
