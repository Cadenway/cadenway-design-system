import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwChartLabels } from './chart.providers';
import { CwChart } from './chart.component';
import { CW_CHART_OTHERS_KEY } from './chart.constants';
import type {
  CwChartBarColor,
  CwChartCategorySelect,
  CwChartDatum,
  CwChartMarker,
  CwChartOrientation,
  CwChartSeries,
  CwChartType,
  CwChartValueFormat,
  CwChartValueLabels,
  CwChartView,
} from './chart.types';

/**
 * Constant WEEKS
 *
 * @description
 * Weekly data supplied to the chart fixture.
 *
 * @type {CwChartDatum[]}
 */
const WEEKS: CwChartDatum[] = [
  { week: 'S44', done: 18, late: 1 },
  { week: 'S45', done: 14, late: 2 },
  { week: 'S46', done: 1200, late: 1 },
];

/**
 * Constant SERIES
 *
 * @description
 * Series displayed by the chart fixture.
 *
 * @type {CwChartSeries[]}
 */
const SERIES: CwChartSeries[] = [
  { key: 'done', label: 'Terminées', color: 'chart-2' },
  { key: 'late', label: 'En retard', color: 'chart-4' },
];

/**
 * Component Host
 *
 * @description
 * Hosts a chart and records selected categories for the fixture.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      [type]="type()"
      [orientation]="orientation()"
      [data]="data()"
      x="week"
      [series]="series"
      ariaLabel="Tâches terminées et en retard, S44 à S46"
      [loading]="loading()"
      unit="tâches"
      (categorySelect)="selected.set($event)"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property type
   *
   * @description
   * Chart type selected by the fixture.
   *
   * @type {WritableSignal<CwChartType>}
   * @readonly
   */
  public readonly type: WritableSignal<CwChartType> = signal<CwChartType>('bar');

  /**
   * Property orientation
   *
   * @description
   * Bar orientation selected by the fixture.
   *
   * @type {WritableSignal<CwChartOrientation>}
   * @readonly
   */
  public readonly orientation: WritableSignal<CwChartOrientation> =
    signal<CwChartOrientation>('vertical');

  /**
   * Property data
   *
   * @description
   * Data displayed by the chart.
   *
   * @type {WritableSignal<readonly Readonly<Record<string, string | number | null | undefined>>[]>}
   * @readonly
   */
  public readonly data: WritableSignal<
    readonly Readonly<Record<string, string | number | null | undefined>>[]
  > = signal<readonly CwChartDatum[]>(WEEKS);

  /**
   * Property series
   *
   * @description
   * Series displayed by the chart.
   *
   * @type {CwChartSeries[]}
   * @readonly
   */
  public readonly series: CwChartSeries[] = SERIES;

  /**
   * Property loading
   *
   * @description
   * Whether the chart displays a loading state.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly loading: WritableSignal<boolean> = signal(false);

  /**
   * Property selected
   *
   * @description
   * Last category emitted by the chart.
   *
   * @type {WritableSignal<CwChartCategorySelect | null>}
   * @readonly
   */
  public readonly selected: WritableSignal<CwChartCategorySelect | null> =
    signal<CwChartCategorySelect | null>(null);
  // #endregion
}

/**
 * Function keydown
 *
 * @description
 * Dispatches a keyboard event to the chart.
 *
 * @param {HTMLElement} element - Element receiving the keyboard event.
 * @param {string} key - Keyboard key to dispatch.
 */
function keydown(element: HTMLElement, key: string): void {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('CwChart', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;

  /**
   * Function plot
   *
   * @description
   * Finds the focusable chart plot.
   * @returns {HTMLElement} Focusable plot element.
   */
  function plot(): HTMLElement {
    const found: HTMLElement | null = host.querySelector<HTMLElement>('[role="img"][tabindex="0"]');
    if (!found) throw new Error('No plot');
    return found;
  }

  /**
   * Function live
   *
   * @description
   * Reads the current live announcement.
   * @returns {string} Live announcement text.
   */
  function live(): string {
    return host.querySelector('[aria-live="polite"]')?.textContent.trim() ?? '';
  }

  /**
   * Function legendItem
   *
   * @description
   * Finds a legend button by its displayed name.
   *
   * @param {string} name - Displayed legend item name.
   * @returns {HTMLButtonElement} Matching legend button.
   */
  function legendItem(name: string): HTMLButtonElement {
    const found: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
      (button) => button.textContent.includes(name),
    );
    if (!found) throw new Error(`No legend item ${name}`);
    return found;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('is one focusable image named by its summary, with every value in a hidden table', () => {
    expect(plot().getAttribute('aria-label')).toBe('Tâches terminées et en retard, S44 à S46');
    expect(plot().tabIndex).toBe(0);

    const table: HTMLTableElement | null = host.querySelector('table');
    expect(table?.querySelector('caption')?.textContent.trim()).toBe(
      'Tâches terminées et en retard, S44 à S46',
    );
    const headers: string[] = Array.from(table?.querySelectorAll('thead th') ?? []).map((th) =>
      th.textContent.trim(),
    );
    expect(headers).toEqual(['Catégorie', 'Terminées', 'En retard']);
    const lastRow: string[] = Array.from(
      table?.querySelectorAll('tbody tr:last-child > *') ?? [],
    ).map((cell) => cell.textContent.trim());
    // French number format: a narrow no-break space groups the thousands.
    expect(lastRow).toEqual(['S46', '1 200', '1']);
  });

  it('moves through the categories with the arrows and announces the active one', async () => {
    keydown(plot(), 'ArrowRight');
    await fixture.whenStable();
    expect(live()).toBe('S44 : Terminées 18, En retard 1');

    keydown(plot(), 'End');
    await fixture.whenStable();
    expect(plot().dataset['active']).toBe('S46');

    keydown(plot(), 'ArrowLeft');
    await fixture.whenStable();
    expect(live()).toBe('S45 : Terminées 14, En retard 2');

    keydown(plot(), 'Escape');
    await fixture.whenStable();
    expect(live()).toBe('');
  });

  it('emits the active category on Enter', async () => {
    keydown(plot(), 'ArrowRight');
    keydown(plot(), 'ArrowRight');
    keydown(plot(), 'Enter');
    await fixture.whenStable();

    expect(component.selected()).toEqual({ x: 'S45', values: { done: 14, late: 2 } });
  });

  it('hides and shows a series from its legend button', async () => {
    const late: HTMLButtonElement = legendItem('En retard');
    expect(late.getAttribute('aria-pressed')).toBe('true');

    late.click();
    await fixture.whenStable();
    keydown(plot(), 'ArrowRight');
    await fixture.whenStable();

    expect(late.getAttribute('aria-pressed')).toBe('false');
    expect(live()).toBe('S44 : Terminées 18');
  });

  it('follows ↑ ↓ on horizontal bars', async () => {
    component.orientation.set('horizontal');
    await fixture.whenStable();

    keydown(plot(), 'ArrowDown');
    keydown(plot(), 'ArrowDown');
    await fixture.whenStable();

    expect(plot().dataset['active']).toBe('S45');
  });

  it('moves through the segments of a ring', async () => {
    component.type.set('donut');
    await fixture.whenStable();

    keydown(plot(), 'ArrowRight');
    await fixture.whenStable();

    expect(live()).toBe('Terminées : Terminées 1 232');
    expect(host.textContent).toContain('tâches');
  });

  it('shows the empty state without any value', async () => {
    component.data.set([]);
    await fixture.whenStable();

    expect(host.querySelector('[role="img"][tabindex="0"]')).toBeNull();
    expect(host.textContent).toContain('Aucune donnée sur la période');
  });

  it('is busy while loading', async () => {
    component.loading.set(true);
    await fixture.whenStable();

    expect(host.querySelector('cw-chart')?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('[role="img"][tabindex="0"]')).toBeNull();
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-US')] });
  });

  it('formats chart table values in English', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.data.set([{ week: 'S46', done: 1234.5, late: 1 }]);
    fixture.detectChanges();

    const table: HTMLTableElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'table',
    );
    expect(table?.textContent).toContain('1,234.5');
  });
});

describe('provideCwChartLabels', () => {
  it('renders provided text', async () => {
    TestBed.configureTestingModule({ providers: [provideCwChartLabels({ emptyText: 'No data' })] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.componentInstance.data.set([]);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No data');
  });
});

/**
 * Constant PEOPLE
 *
 * @description
 * Hours per day for six people, one series each, for the « Others » rule.
 *
 * @type {CwChartDatum[]}
 */
const PEOPLE: CwChartDatum[] = [
  { day: 'Mon', ana: 4, ben: 3, cleo: 2, dan: 1, eve: 1, fay: null },
  { day: 'Tue', ana: 5, ben: 2, cleo: 1, dan: null, eve: null, fay: null },
];

/**
 * Constant PEOPLE_SERIES
 *
 * @description
 * Six series, one past the five data colors.
 *
 * @type {CwChartSeries[]}
 */
const PEOPLE_SERIES: CwChartSeries[] = [
  { key: 'ana', label: 'Ana', color: 'chart-1' },
  { key: 'ben', label: 'Ben', color: 'chart-2' },
  { key: 'cleo', label: 'Cleo', color: 'chart-3' },
  { key: 'dan', label: 'Dan', color: 'chart-4' },
  { key: 'eve', label: 'Eve', color: 'chart-5' },
  { key: 'fay', label: 'Fay', color: 'chart-1' },
];

/**
 * Component ReferenceHost
 *
 * @description
 * Hosts a chart with reference markers and a series limit.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      [type]="type()"
      [data]="data()"
      x="day"
      [series]="series"
      [markers]="markers()"
      [maxSeries]="maxSeries()"
      ariaLabel="Hours per day"
      (categorySelect)="selected.set($event)"
    />
  `,
})
class ReferenceHost {
  // #region Properties
  /**
   * Property type
   *
   * @description
   * Chart type selected by the fixture.
   *
   * @type {WritableSignal<CwChartType>}
   * @readonly
   */
  public readonly type: WritableSignal<CwChartType> = signal<CwChartType>('line');

  /**
   * Property data
   *
   * @description
   * Data displayed by the chart.
   *
   * @type {WritableSignal<readonly CwChartDatum[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly CwChartDatum[]> =
    signal<readonly CwChartDatum[]>(PEOPLE);

  /**
   * Property series
   *
   * @description
   * Six series given to the chart.
   *
   * @type {CwChartSeries[]}
   * @readonly
   */
  public readonly series: CwChartSeries[] = PEOPLE_SERIES;

  /**
   * Property markers
   *
   * @description
   * Reference markers given to the chart.
   *
   * @type {WritableSignal<readonly CwChartMarker[]>}
   * @readonly
   */
  public readonly markers: WritableSignal<readonly CwChartMarker[]> = signal<
    readonly CwChartMarker[]
  >([{ x: 'Tue', label: 'Today' }]);

  /**
   * Property maxSeries
   *
   * @description
   * Series limit given to the chart.
   *
   * @type {WritableSignal<number | null>}
   * @readonly
   */
  public readonly maxSeries: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Property selected
   *
   * @description
   * Last category emitted by the chart.
   *
   * @type {WritableSignal<CwChartCategorySelect | null>}
   * @readonly
   */
  public readonly selected: WritableSignal<CwChartCategorySelect | null> =
    signal<CwChartCategorySelect | null>(null);
  // #endregion
}

describe('CwChart markers and series limit', () => {
  let host: HTMLElement;
  let component: ReferenceHost;
  let fixture: ComponentFixture<ReferenceHost>;

  /**
   * Function plot
   *
   * @description
   * Finds the focusable chart plot.
   * @returns {HTMLElement} Focusable plot element.
   */
  function plot(): HTMLElement {
    const found: HTMLElement | null = host.querySelector<HTMLElement>('[role="img"][tabindex="0"]');
    if (!found) throw new Error('No plot');
    return found;
  }

  /**
   * Function headers
   *
   * @description
   * Reads the column headers of the hidden data table.
   * @returns {string[]} Header texts.
   */
  function headers(): string[] {
    return Array.from(host.querySelectorAll('table thead th')).map((th) => th.textContent.trim());
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferenceHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('draws a labelled marker on its category and describes it to screen readers', () => {
    const id: string | null = plot().getAttribute('aria-describedby');
    const description: HTMLElement | null = id ? host.querySelector<HTMLElement>(`#${id}`) : null;
    expect(description?.textContent.trim()).toBe('Today : Tue.');
    expect(host.querySelector('svg')?.textContent).toContain('Today');
  });

  it('draws no marker on a category missing from the data, nor on a ring', async () => {
    component.markers.set([{ x: 'Sun', label: 'Today' }]);
    await fixture.whenStable();
    expect(plot().hasAttribute('aria-describedby')).toBe(false);

    component.markers.set([{ x: 'Tue', label: 'Today' }]);
    component.type.set('donut');
    await fixture.whenStable();
    expect(plot().hasAttribute('aria-describedby')).toBe(false);
  });

  it('draws every series without a limit', () => {
    expect(headers()).toEqual(['Catégorie', 'Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Fay']);
  });

  it('sums the series past maxSeries into one « Autres » series', async () => {
    component.maxSeries.set(4);
    await fixture.whenStable();

    expect(headers()).toEqual(['Catégorie', 'Ana', 'Ben', 'Cleo', 'Autres']);
    const legend: string[] = Array.from(host.querySelectorAll('button[aria-pressed]')).map(
      (button) => button.textContent.trim(),
    );
    expect(legend).toEqual(['Ana', 'Ben', 'Cleo', 'Autres']);

    plot().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    expect(component.selected()).toEqual({
      x: 'Mon',
      values: { ana: 4, ben: 3, cleo: 2, [CW_CHART_OTHERS_KEY]: 2 },
    });
  });

  it('leaves a gap when no folded series has a value', async () => {
    component.maxSeries.set(4);
    component.data.set([{ day: 'Mon', ana: 1, ben: 1, cleo: 1, dan: null, eve: null, fay: null }]);
    await fixture.whenStable();

    const cells: string[] = Array.from(host.querySelectorAll('table tbody td')).map((cell) =>
      cell.textContent.trim(),
    );
    expect(cells).toEqual(['1', '1', '1', '—']);
  });
});

describe('provideCwChartLabels for markers and Others', () => {
  it('names the Others series and describes the markers with the provided texts', () => {
    TestBed.configureTestingModule({
      providers: [
        provideCwChartLabels({
          othersLabel: 'Others',
          marker: (label: string, category: string) => `${label} (${category})`,
        }),
      ],
    });
    const fixture: ComponentFixture<ReferenceHost> = TestBed.createComponent(ReferenceHost);
    fixture.componentInstance.maxSeries.set(3);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('table thead')?.textContent).toContain('Others');
    expect(element.textContent).toContain('Today (Tue).');
  });
});

/**
 * Component CollisionHost
 *
 * @description
 * Hosts a bar chart whose series or category key may already be the « Others » key.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      [data]="data()"
      [x]="x()"
      [series]="series()"
      [maxSeries]="3"
      [legend]="true"
      ariaLabel="Hours per day"
      (categorySelect)="selected.set($event)"
    />
  `,
})
class CollisionHost {
  // #region Properties
  /**
   * Property x
   *
   * @description
   * Category key given to the chart.
   *
   * @type {WritableSignal<string>}
   * @readonly
   */
  public readonly x: WritableSignal<string> = signal('day');

  /**
   * Property data
   *
   * @description
   * Data given to the chart.
   *
   * @type {WritableSignal<readonly CwChartDatum[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly CwChartDatum[]> = signal<readonly CwChartDatum[]>([
    { day: 'Mon', [CW_CHART_OTHERS_KEY]: 4, ben: 3, cleo: 2, dan: 1 },
    { day: 'Tue', [CW_CHART_OTHERS_KEY]: 5, ben: 2, cleo: 1, dan: 1 },
  ]);

  /**
   * Property series
   *
   * @description
   * Series given to the chart; the first one uses the « Others » key.
   *
   * @type {WritableSignal<readonly CwChartSeries[]>}
   * @readonly
   */
  public readonly series: WritableSignal<readonly CwChartSeries[]> = signal<
    readonly CwChartSeries[]
  >([
    { key: CW_CHART_OTHERS_KEY, label: 'Ana', color: 'chart-1' },
    { key: 'ben', label: 'Ben', color: 'chart-2' },
    { key: 'cleo', label: 'Cleo', color: 'chart-3' },
    { key: 'dan', label: 'Dan', color: 'chart-4' },
  ]);

  /**
   * Property selected
   *
   * @description
   * Last category emitted by the chart.
   *
   * @type {WritableSignal<CwChartCategorySelect | null>}
   * @readonly
   */
  public readonly selected: WritableSignal<CwChartCategorySelect | null> =
    signal<CwChartCategorySelect | null>(null);
  // #endregion
}

describe('CwChart « Others » key', () => {
  let fixture: ComponentFixture<CollisionHost>;
  let host: HTMLElement;
  let component: CollisionHost;

  /**
   * Function rows
   *
   * @description
   * Reads the rows of the hidden data table.
   * @returns {string[][]} Cell texts, row by row, the category first.
   */
  function rows(): string[][] {
    return Array.from(host.querySelectorAll('table tbody tr')).map((row) =>
      Array.from(row.children).map((cell) => cell.textContent.trim()),
    );
  }

  /**
   * Function select
   *
   * @description
   * Chooses the first category with the keyboard.
   */
  async function select(): Promise<void> {
    const plot: HTMLElement | null = host.querySelector<HTMLElement>('[role="img"][tabindex="0"]');
    plot?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(CollisionHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('keeps a series already named with the « Others » key and sums the rest under another key', async () => {
    const headers: string[] = Array.from(host.querySelectorAll('table thead th')).map((th) =>
      th.textContent.trim(),
    );
    expect(headers).toEqual(['Catégorie', 'Ana', 'Ben', 'Autres']);
    expect(rows()).toEqual([
      ['Mon', '4', '3', '3'],
      ['Tue', '5', '2', '2'],
    ]);
    // Grouped bars: one per drawn series of the first category, each its own shape.
    expect(host.querySelectorAll('svg path')).toHaveLength(6);

    await select();
    expect(component.selected()).toEqual({
      x: 'Mon',
      values: { [CW_CHART_OTHERS_KEY]: 4, ben: 3, [`${CW_CHART_OTHERS_KEY}-2`]: 3 },
    });
  });

  it('keeps a category key named with the « Others » key', async () => {
    component.x.set(CW_CHART_OTHERS_KEY);
    component.series.set([
      { key: 'ana', label: 'Ana', color: 'chart-1' },
      { key: 'ben', label: 'Ben', color: 'chart-2' },
      { key: 'cleo', label: 'Cleo', color: 'chart-3' },
      { key: 'dan', label: 'Dan', color: 'chart-4' },
    ]);
    component.data.set([
      { [CW_CHART_OTHERS_KEY]: 'Mon', ana: 4, ben: 3, cleo: 2, dan: 1 },
      { [CW_CHART_OTHERS_KEY]: 'Tue', ana: 5, ben: 2, cleo: 1, dan: 1 },
    ]);
    await fixture.whenStable();

    expect(rows()).toEqual([
      ['Mon', '4', '3', '3'],
      ['Tue', '5', '2', '2'],
    ]);
    expect(host.querySelector('svg')?.textContent).toContain('Mon');

    await select();
    expect(component.selected()).toEqual({
      x: 'Mon',
      values: { ana: 4, ben: 3, [`${CW_CHART_OTHERS_KEY}-2`]: 3 },
    });
  });
});

/**
 * Constant COMPLETED
 *
 * @description
 * Tasks completed per week, the last eight weeks of the mockup's dashboard (App.dc.html).
 *
 * @type {CwChartDatum[]}
 */
const COMPLETED: CwChartDatum[] = [
  { week: 'S38', done: 6 },
  { week: 'S39', done: 8 },
  { week: 'S40', done: 5 },
  { week: 'S41', done: 8 },
  { week: 'S42', done: 6 },
  { week: 'S43', done: 9 },
  { week: 'S44', done: 7 },
  { week: 'S45', done: 3 },
];

/**
 * Component CompletionHost
 *
 * @description
 * Hosts the dashboards' weekly completion chart: large plot, current week, value labels.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      size="lg"
      [data]="data"
      x="week"
      [series]="series"
      current="S45"
      [valueLabels]="valueLabels()"
      [legend]="false"
      ariaLabel="Tâches terminées par semaine, S38 à S45"
    />
  `,
})
class CompletionHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Weekly completed tasks.
   *
   * @type {CwChartDatum[]}
   * @readonly
   */
  public readonly data: CwChartDatum[] = COMPLETED;

  /**
   * Property series
   *
   * @description
   * The single completed series.
   *
   * @type {CwChartSeries[]}
   * @readonly
   */
  public readonly series: CwChartSeries[] = [{ key: 'done', label: 'Terminées', color: 'chart-1' }];

  /**
   * Property valueLabels
   *
   * @description
   * Which bars carry their value.
   *
   * @type {WritableSignal<CwChartValueLabels>}
   * @readonly
   */
  public readonly valueLabels: WritableSignal<CwChartValueLabels> =
    signal<CwChartValueLabels>('peak');
  // #endregion
}

describe('CwChart large completion chart', () => {
  let host: HTMLElement;
  let fixture: ComponentFixture<CompletionHost>;

  /**
   * Function texts
   *
   * @description
   * Reads the texts drawn in the plot.
   * @returns {string[]} Trimmed SVG texts in document order.
   */
  function texts(): string[] {
    return Array.from(host.querySelectorAll('svg text')).map((text) => text.textContent.trim());
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(CompletionHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
  });

  it('draws a 192 px plot with 12 px axis text', () => {
    const svg: SVGElement | null = host.querySelector('svg');
    expect(svg?.getAttribute('height')).toBe('192');
    expect(host.querySelector('cw-chart')?.getAttribute('data-size')).toBe('lg');
    const label: Element | undefined = Array.from(host.querySelectorAll('svg text')).find(
      (text) => text.textContent.trim() === 'S38',
    );
    expect(label?.classList).toContain('text-xs');
  });

  it('labels the highest bar and the current week, which is drawn lighter', () => {
    const lighter: Element[] = Array.from(host.querySelectorAll('svg path')).filter((path) =>
      path.classList.contains('opacity-45'),
    );
    expect(lighter).toHaveLength(1);
    const values: string[] = texts().filter((text) => /^\d+$/.test(text));
    // The axis ticks (0, 5, 10) come first, then the bar values.
    expect(values.slice(-2)).toEqual(['9', '3']);
  });

  it('labels every bar or none', async () => {
    fixture.componentInstance.valueLabels.set('all');
    await fixture.whenStable();
    expect(
      texts()
        .filter((text) => /^\d+$/.test(text))
        .slice(-8),
    ).toEqual(['6', '8', '5', '8', '6', '9', '7', '3']);

    fixture.componentInstance.valueLabels.set('none');
    await fixture.whenStable();
    expect(texts().filter((text) => text === '9')).toHaveLength(0);
  });
});

/**
 * Component LabelsHost
 *
 * @description
 * Hosts a vertical bar chart whose data, series, stacking and value labels the tests change.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      [data]="data()"
      x="week"
      [series]="series()"
      [stacked]="stacked()"
      [current]="current()"
      [valueLabels]="valueLabels()"
      [valueFormat]="valueFormat()"
      [markers]="markers()"
      [legend]="false"
      ariaLabel="Tâches par semaine"
    />
  `,
})
class LabelsHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Weekly values drawn by the chart.
   *
   * @type {WritableSignal<readonly CwChartDatum[]>}
   * @readonly
   */
  public readonly data: WritableSignal<readonly CwChartDatum[]> = signal<readonly CwChartDatum[]>([
    { week: 'S43', done: 4 },
    { week: 'S44', done: 6 },
    { week: 'S45', done: 0 },
  ]);

  /**
   * Property series
   *
   * @description
   * Series drawn by the chart.
   *
   * @type {WritableSignal<CwChartSeries[]>}
   * @readonly
   */
  public readonly series: WritableSignal<CwChartSeries[]> = signal<CwChartSeries[]>([
    { key: 'done', label: 'Terminées', color: 'chart-1' },
  ]);

  /**
   * Property stacked
   *
   * @description
   * Whether the series are stacked.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly stacked: WritableSignal<boolean> = signal(false);

  /**
   * Property current
   *
   * @description
   * Category still in progress.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly current: WritableSignal<string | null> = signal<string | null>('S45');

  /**
   * Property valueLabels
   *
   * @description
   * Which bars carry their value.
   *
   * @type {WritableSignal<CwChartValueLabels>}
   * @readonly
   */
  public readonly valueLabels: WritableSignal<CwChartValueLabels> =
    signal<CwChartValueLabels>('peak');

  /**
   * Property valueFormat
   *
   * @description
   * Formatter of the values; plain digits by default.
   *
   * @type {WritableSignal<CwChartValueFormat>}
   * @readonly
   */
  public readonly valueFormat: WritableSignal<CwChartValueFormat> = signal<CwChartValueFormat>(
    (value: number) => String(value),
  );

  /**
   * Property markers
   *
   * @description
   * Vertical reference lines.
   *
   * @type {WritableSignal<readonly CwChartMarker[]>}
   * @readonly
   */
  public readonly markers: WritableSignal<readonly CwChartMarker[]> = signal<
    readonly CwChartMarker[]
  >([]);
  // #endregion
}

describe('CwChart value labels', () => {
  let host: HTMLElement;
  let fixture: ComponentFixture<LabelsHost>;

  /**
   * Function tags
   *
   * @description
   * Reads the value labels drawn above the bars, the texts in the plot with `font-medium`.
   * @returns {{ text: string; y: number }[]} Label texts and baselines, left to right.
   */
  function tags(): { text: string; y: number }[] {
    return Array.from(host.querySelectorAll('svg text'))
      .filter((text) => text.classList.contains('font-medium'))
      .map((text) => ({ text: text.textContent.trim(), y: Number(text.getAttribute('y')) }));
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(LabelsHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
  });

  it('labels a current category at 0 on the baseline with peak', () => {
    const labels: { text: string; y: number }[] = tags();
    expect(labels.map((label) => label.text)).toEqual(['6', '0']);
    expect(labels[1].y).toBeGreaterThan(labels[0].y);
  });

  it('labels a category at 0 with all, and skips one without any value', async () => {
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([
      { week: 'S43', done: 4 },
      { week: 'S44', done: 0 },
      { week: 'S45', done: null },
    ]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['4', '0']);
  });

  it('labels an all-zero stacked column with its total', async () => {
    fixture.componentInstance.series.set([
      { key: 'done', label: 'Terminées', color: 'chart-2' },
      { key: 'late', label: 'En retard', color: 'chart-4' },
    ]);
    fixture.componentInstance.stacked.set(true);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([
      { week: 'S43', done: 3, late: 1 },
      { week: 'S44', done: 0, late: 0 },
    ]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['4', '0']);
  });

  it('labels grouped bars once per category, with their highest value', async () => {
    fixture.componentInstance.series.set([
      { key: 'done', label: 'Terminées', color: 'chart-2' },
      { key: 'late', label: 'En retard', color: 'chart-4' },
    ]);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([
      { week: 'S43', done: 18, late: 1 },
      { week: 'S44', done: 14, late: 22 },
    ]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['18', '22']);
  });

  it('labels no unstacked category whose values are all negative', async () => {
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([
      { week: 'S43', done: 4 },
      { week: 'S44', done: -3 },
    ]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['4']);
  });

  it('labels a mixed unstacked category with its highest positive value', async () => {
    fixture.componentInstance.series.set([
      { key: 'done', label: 'Terminées', color: 'chart-2' },
      { key: 'late', label: 'En retard', color: 'chart-4' },
    ]);
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([{ week: 'S43', done: 5, late: -2 }]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['5']);
  });

  it('labels no stacked category with a negative part', async () => {
    fixture.componentInstance.series.set([
      { key: 'done', label: 'Terminées', color: 'chart-2' },
      { key: 'late', label: 'En retard', color: 'chart-4' },
    ]);
    fixture.componentInstance.stacked.set(true);
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([
      { week: 'S43', done: 3, late: 1 },
      { week: 'S44', done: 6, late: -2 },
    ]);
    await fixture.whenStable();
    expect(tags().map((label) => label.text)).toEqual(['4']);
  });

  /**
   * Function barCenter
   *
   * @description
   * Horizontal center of the bar drawn in a data color, read from its path.
   *
   * @param {string} color - Data color of the bar's series.
   * @returns {number} Center of the bar, in pixels.
   */
  function barCenter(color: string): number {
    const path: string =
      Array.from(host.querySelectorAll('svg path'))
        .find((element) => element.classList.contains(`fill-${color}`))
        ?.getAttribute('d') ?? '';
    const xs: number[] = [
      ...Array.from(path.matchAll(/(-?[\d.]+),/g), (match) => Number(match[1])),
      ...Array.from(path.matchAll(/H(-?[\d.]+)/g), (match) => Number(match[1])),
    ];
    return (Math.min(...xs) + Math.max(...xs)) / 2;
  }

  /**
   * Function tagX
   *
   * @description
   * Horizontal position of the only value label.
   * @returns {number} Label x, in pixels.
   */
  function tagX(): number {
    const labels: Element[] = Array.from(host.querySelectorAll('svg text')).filter((text) =>
      text.classList.contains('font-medium'),
    );
    expect(labels).toHaveLength(1);
    return Number(labels[0].getAttribute('x'));
  }

  it('centers a grouped label on the bar holding the highest value', async () => {
    fixture.componentInstance.series.set([
      { key: 'done', label: 'Terminées', color: 'chart-1' },
      { key: 'late', label: 'En retard', color: 'chart-2' },
      { key: 'blocked', label: 'Bloquées', color: 'chart-3' },
    ]);
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set([{ week: 'S43', done: 9, late: 4, blocked: 2 }]);
    await fixture.whenStable();
    expect(tagX()).toBeCloseTo(barCenter('chart-1'), 0);

    fixture.componentInstance.data.set([{ week: 'S43', done: 2, late: 4, blocked: 9 }]);
    await fixture.whenStable();
    expect(tagX()).toBeCloseTo(barCenter('chart-3'), 0);
    expect(tagX()).toBeGreaterThan(barCenter('chart-1'));
  });

  it('keeps wide labels of the first and last categories inside the plot bounds', async () => {
    fixture.componentInstance.valueFormat.set((value: number) => `${String(value)} tâches`);
    fixture.componentInstance.current.set('S12');
    fixture.componentInstance.data.set(
      Array.from({ length: 12 }, (_, index) => ({
        week: `S${String(index + 1)}`,
        done: index === 0 ? 1000 : 5,
      })),
    );
    await fixture.whenStable();
    const width: number = Number(host.querySelector('svg')?.getAttribute('viewBox')?.split(' ')[2]);
    const boxes: { left: number; right: number }[] = Array.from(host.querySelectorAll('svg text'))
      .filter((text) => text.classList.contains('font-medium'))
      .map((text) => {
        const half: number = (text.textContent.trim().length * 5.5) / 2;
        const x: number = Number(text.getAttribute('x'));
        return { left: x - half, right: x + half };
      });
    // The value axis labels end 5 px before the plot's left bound (the gutter).
    const tick: Element | undefined = Array.from(host.querySelectorAll('svg text')).find(
      (text) => text.getAttribute('text-anchor') === 'end',
    );
    const gutter: number = Number(tick?.getAttribute('x')) + 5;
    expect(boxes).toHaveLength(2);
    expect(boxes[0].left).toBeGreaterThanOrEqual(gutter);
    expect(boxes[1].right).toBeLessThanOrEqual(width);
  });

  it('pushes value labels below a marker label', async () => {
    fixture.componentInstance.markers.set([{ x: 'S44', label: 'Aujourd’hui' }]);
    await fixture.whenStable();
    const texts: Element[] = Array.from(host.querySelectorAll('svg text'));
    const marker: Element | undefined = texts.find(
      (text) => text.textContent.trim() === 'Aujourd’hui',
    );
    const peak: Element | undefined = texts.find(
      (text) => text.classList.contains('tabular-nums') && text.textContent.trim() === '6',
    );
    // Marker text ends at its baseline; the value label's box starts a font size above its own.
    expect(Number(peak?.getAttribute('y')) - 10).toBeGreaterThan(Number(marker?.getAttribute('y')));
  });

  it('drops a label that would overlap its left neighbour', async () => {
    fixture.componentInstance.current.set(null);
    fixture.componentInstance.valueLabels.set('all');
    fixture.componentInstance.data.set(
      Array.from({ length: 40 }, (_, index) => ({ week: `S${String(index)}`, done: 12345 })),
    );
    await fixture.whenStable();
    const count: number = tags().length;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(40);
  });
});

/**
 * Component VelocityHost
 *
 * @description
 * Hosts the sprint report's velocity: delivered points per sprint, the current sprint in its own
 * color, with the table toggle.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      type="bar"
      x="sprint"
      ariaLabel="Vélocité des cinq derniers sprints"
      categoryHeader="Sprint"
      tableToggle
      [legend]="false"
      [data]="data"
      [series]="series"
      [barColor]="barColor"
      [(view)]="view"
    />
  `,
})
class VelocityHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Delivered points per sprint.
   *
   * @type {CwChartDatum[]}
   * @readonly
   */
  public readonly data: CwChartDatum[] = [
    { sprint: 'S12', done: 28 },
    { sprint: 'S13', done: 31 },
    { sprint: 'S14', done: 19 },
  ];

  /**
   * Property series
   *
   * @description
   * The delivered series, in jade.
   *
   * @type {CwChartSeries[]}
   * @readonly
   */
  public readonly series: CwChartSeries[] = [{ key: 'done', label: 'Livrés', color: 'chart-2' }];

  /**
   * Property barColor
   *
   * @description
   * The current sprint in `chart-1`.
   *
   * @type {CwChartBarColor}
   * @readonly
   */
  public readonly barColor: CwChartBarColor = (datum: CwChartDatum) =>
    datum['sprint'] === 'S14' ? 'chart-1' : null;

  /**
   * Property view
   *
   * @description
   * Plot or table, two-way bound.
   *
   * @type {WritableSignal<CwChartView>}
   * @readonly
   */
  public readonly view: WritableSignal<CwChartView> = signal<CwChartView>('chart');
  // #endregion
}

describe('CwChart bar colors and table view', () => {
  let fixture: ComponentFixture<VelocityHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(VelocityHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('colors one bar on its own and keeps the series color for the others', () => {
    const fills: string[] = Array.from(host.querySelectorAll('div[role="img"] svg path')).map(
      (path) => path.getAttribute('class') ?? '',
    );
    expect(fills).toEqual(['fill-chart-2', 'fill-chart-2', 'fill-chart-1']);
  });

  it('switches to a visible table with its toggle, and back', async () => {
    const toggle: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
      (element) => element.textContent.trim() === 'Afficher le tableau',
    );
    expect(toggle).toBeDefined();
    toggle?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.view()).toBe('table');
    expect(host.querySelector('div[role="img"]')).toBeNull();
    const table: HTMLTableElement | null = host.querySelector('table');
    expect(host.querySelectorAll('table')).toHaveLength(1);
    expect(table?.classList.contains('sr-only')).toBe(false);
    expect(table?.caption?.textContent.trim()).toBe('Vélocité des cinq derniers sprints');
    expect(
      Array.from(table?.querySelectorAll('tbody tr') ?? []).map((row) =>
        Array.from(row.children).map((cell) => cell.textContent.trim()),
      ),
    ).toEqual([
      ['S12', '28'],
      ['S13', '31'],
      ['S14', '19'],
    ]);
    expect(
      Array.from(table?.querySelectorAll('tbody th[scope="row"]') ?? []).map((cell) =>
        cell.textContent.trim(),
      ),
    ).toEqual(['S12', 'S13', 'S14']);

    const back: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
      (element) => element.textContent.trim() === 'Afficher le graphique',
    );
    back?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.view()).toBe('chart');
    expect(host.querySelector('div[role="img"]')).not.toBeNull();
  });

  it('follows a view set from outside', async () => {
    fixture.componentInstance.view.set('table');
    await fixture.whenStable();
    expect(host.querySelector('div[role="img"]')).toBeNull();

    expect(host.querySelector('cw-chart')?.getAttribute('data-view')).toBe('table');
  });
});

/**
 * Component FoldedColorHost
 *
 * @description
 * Hosts bars past `maxSeries` whose `barColor` recognizes the caller's entries by identity.
 */
@Component({
  imports: [CwChart],
  template: `
    <cw-chart
      type="bar"
      x="day"
      ariaLabel="Tâches par personne"
      [legend]="false"
      [maxSeries]="2"
      [orientation]="orientation()"
      [data]="data"
      [series]="series"
      [barColor]="barColor"
    />
  `,
})
class FoldedColorHost {
  // #region Properties
  /**
   * Property data
   *
   * @description
   * Tasks per person and day; three series, so two are folded into « Autres ».
   *
   * @type {CwChartDatum[]}
   * @readonly
   */
  public readonly data: CwChartDatum[] = [
    { day: 'Lun', ana: 2, ben: 1, cleo: 1 },
    { day: 'Mar', ana: 3, ben: 2, cleo: 1 },
  ];

  /**
   * Property highlighted
   *
   * @description
   * Colors keyed by the caller's own entries: a copy of an entry is not found.
   *
   * @type {WeakMap<CwChartDatum, 'chart-1'>}
   * @readonly
   */
  public readonly highlighted: WeakMap<CwChartDatum, 'chart-1'> = new WeakMap<
    CwChartDatum,
    'chart-1'
  >([[this.data[1], 'chart-1']]);

  /**
   * Property received
   *
   * @description
   * Entries `barColor` was called with.
   *
   * @type {CwChartDatum[]}
   * @readonly
   */
  public readonly received: CwChartDatum[] = [];

  /**
   * Property series
   *
   * @description
   * Three people, more than `maxSeries`.
   *
   * @type {CwChartSeries[]}
   * @readonly
   */
  public readonly series: CwChartSeries[] = [
    { key: 'ana', label: 'Ana', color: 'chart-2' },
    { key: 'ben', label: 'Ben', color: 'chart-3' },
    { key: 'cleo', label: 'Cléo', color: 'chart-4' },
  ];

  /**
   * Property barColor
   *
   * @description
   * Looks the entry up by identity and records it.
   *
   * @type {CwChartBarColor}
   * @readonly
   */
  public readonly barColor: CwChartBarColor = (datum: CwChartDatum) => {
    this.received.push(datum);
    return this.highlighted.get(datum) ?? null;
  };

  /**
   * Property orientation
   *
   * @description
   * Vertical or horizontal bars.
   *
   * @type {WritableSignal<CwChartOrientation>}
   * @readonly
   */
  public readonly orientation: WritableSignal<CwChartOrientation> =
    signal<CwChartOrientation>('vertical');
  // #endregion
}

describe('CwChart bar colors past maxSeries', () => {
  let fixture: ComponentFixture<FoldedColorHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(FoldedColorHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  /**
   * Function fills
   *
   * @description
   * Reads the fill class of every bar of the plot, in drawing order.
   *
   * @returns {string[]} Fill classes.
   */
  function fills(): string[] {
    return Array.from(host.querySelectorAll('div[role="img"] svg path')).map(
      (path) => path.getAttribute('class') ?? '',
    );
  }

  it('gives barColor the caller’s own entries for vertical bars', () => {
    expect(fills()).toEqual(['fill-chart-2', 'fill-chart-5', 'fill-chart-1', 'fill-chart-1']);
    const component: FoldedColorHost = fixture.componentInstance;
    expect(component.received.length).toBeGreaterThan(0);
    expect(component.received.every((datum) => component.data.includes(datum))).toBe(true);
  });

  it('gives barColor the caller’s own entries for horizontal bars', async () => {
    const component: FoldedColorHost = fixture.componentInstance;
    component.received.length = 0;
    component.orientation.set('horizontal');
    await fixture.whenStable();
    expect(fills()).toEqual(['fill-chart-2', 'fill-chart-5', 'fill-chart-1', 'fill-chart-1']);
    expect(component.received.length).toBeGreaterThan(0);
    expect(component.received.every((datum) => component.data.includes(datum))).toBe(true);
  });
});
