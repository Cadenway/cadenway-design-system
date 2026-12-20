import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { EventPhase } from '@angular/core/primitives/event-dispatch';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required, type FieldTree } from '@angular/forms/signals';
import type { Mock } from 'vitest';

import { CwToggleGroupItem } from './toggle-group-item/toggle-group-item.component';
import { CwToggleGroup } from './toggle-group.component';
import type { CwToggleGroupValue } from './toggle-group.types';

/**
 * Function group
 *
 * @description
 * Finds a group by its accessible label.
 *
 * @param {HTMLElement} host - Fixture containing toggle groups.
 * @param {string} name - Accessible label of the group.
 *
 * @returns {HTMLElement} Matching group.
 */
function group(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | null = host.querySelector<HTMLElement>(`[aria-label="${name}"]`);
  if (!found) throw new Error(`No group named ${name}`);
  return found;
}

/**
 * Function item
 *
 * @description
 * Finds a button by its accessible label or visible text.
 *
 * @param {HTMLElement} scope - Group containing the item.
 * @param {string} name - Accessible label or visible text.
 *
 * @returns {HTMLButtonElement} Matching button.
 */
function item(scope: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    scope.querySelectorAll<HTMLButtonElement>('button'),
  ).find((element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
  if (!found) throw new Error(`No item named ${name}`);
  return found;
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
 * @param {number} keyCode - Legacy key code the CDK key manager reads.
 *
 * @returns {Mock<() => void>} The throwing `preventDefault`, to check that it was never called.
 */
function replay(target: HTMLElement, key: string, keyCode: number): Mock<() => void> {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode,
    bubbles: true,
    cancelable: true,
  });
  const cancel: Mock<() => void> = vi.fn((): void => {
    throw new Error('`preventDefault` called during event replay.');
  });
  Object.defineProperty(event, 'eventPhase', { value: EventPhase.REPLAY });
  Object.defineProperty(event, 'preventDefault', { value: cancel });
  target.dispatchEvent(event);
  return cancel;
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

// The CDK key manager still reads the legacy `keyCode`, which a synthetic event does not derive.
/**
 * Constant KEY_CODES
 *
 * @description
 * Key codes used by the CDK focus manager.
 *
 * @type {Record<string, number>}
 */
const KEY_CODES: Record<string, number> = { End: 35, Home: 36, ArrowLeft: 37, ArrowRight: 39 };

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event with the CDK key code.
 *
 * @param {HTMLElement} target - Element receiving the keyboard event.
 * @param {string} key - Key to dispatch.
 */
function press(target: HTMLElement, key: string): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode: KEY_CODES[key], bubbles: true, cancelable: true }),
  );
}

/**
 * Class ModelHost
 *
 * @description
 * Hosts single and multiple choice groups bound to models.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group variant="outline" ariaLabel="Group by" [(value)]="groupBy">
      <button cwToggleGroupItem value="status">Status</button>
      <button cwToggleGroupItem value="priority" disabled>Priority</button>
      <button cwToggleGroupItem value="assignee">Assignee</button>
    </cw-toggle-group>
    <cw-toggle-group type="multiple" ariaLabel="Formatting" [(value)]="marks">
      <button cwToggleGroupItem value="bold" aria-label="Bold"></button>
      <button cwToggleGroupItem value="italic" aria-label="Italic"></button>
      <button cwToggleGroupItem value="underline" aria-label="Underline"></button>
    </cw-toggle-group>
    <cw-toggle-group ariaLabel="Density" orientation="vertical" disabled value="compact">
      <button cwToggleGroupItem value="compact">Compact</button>
      <button cwToggleGroupItem value="comfortable">Comfortable</button>
    </cw-toggle-group>
  `,
})
class ModelHost {
  // #region Properties
  /**
   * Property groupBy
   * @readonly
   *
   * @description
   * Current grouping selection.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly groupBy: WritableSignal<CwToggleGroupValue> =
    signal<CwToggleGroupValue>('status');

  /**
   * Property marks
   * @readonly
   *
   * @description
   * Current formatting selections.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly marks: WritableSignal<CwToggleGroupValue> = signal<CwToggleGroupValue>(['bold']);
  // #endregion
}

/**
 * Interface Option
 *
 * @description
 * Option rendered as one toggle item by a `@for`.
 */
interface Option {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Value of the item.
   *
   * @type {string}
   */
  readonly value: string;

  /**
   * Property label
   * @readonly
   *
   * @description
   * Visible text of the item.
   *
   * @type {string}
   */
  readonly label: string;
  // #endregion
}

/**
 * Class LoopHost
 *
 * @description
 * Hosts a single-choice group whose items come from a `@for`, the shape that raised NG0950 when the
 * item that is on was not the first one rendered.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group variant="outline" ariaLabel="Group by" [(value)]="groupBy">
      @for (option of options(); track option.value) {
        <button cwToggleGroupItem [value]="option.value">{{ option.label }}</button>
      }
    </cw-toggle-group>
  `,
})
class LoopHost {
  // #region Properties
  /**
   * Property options
   * @readonly
   *
   * @description
   * Items of the group, in rendering order.
   *
   * @type {WritableSignal<readonly Option[]>}
   */
  public readonly options: WritableSignal<readonly Option[]> = signal<readonly Option[]>([
    { value: 'status', label: 'Status' },
    { value: 'priority', label: 'Priority' },
    { value: 'assignee', label: 'Assignee' },
  ]);

  /**
   * Property groupBy
   * @readonly
   *
   * @description
   * Current grouping selection, on the third item.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly groupBy: WritableSignal<CwToggleGroupValue> =
    signal<CwToggleGroupValue>('assignee');
  // #endregion
}

/**
 * Class SwatchHost
 *
 * @description
 * Hosts a `swatch` group of colors in single choice, sized `lg` to check that a swatch ignores the
 * group's size.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group variant="swatch" size="lg" ariaLabel="Color" [(value)]="color">
      <button cwToggleGroupItem value="azur" aria-label="Azur">
        <span class="bg-azur"></span>
      </button>
      <button cwToggleGroupItem value="jade" aria-label="Jade">
        <span class="bg-jade"></span>
      </button>
    </cw-toggle-group>
  `,
})
class SwatchHost {
  // #region Properties
  /**
   * Property color
   * @readonly
   *
   * @description
   * Chosen color, Azur first.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly color: WritableSignal<CwToggleGroupValue> = signal<CwToggleGroupValue>('azur');
  // #endregion
}

/**
 * Class SegmentedHost
 *
 * @description
 * Hosts a `segmented` group (the Gantt time scale), sized `lg` and spaced to check that the compact
 * look ignores both.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group
      variant="segmented"
      size="lg"
      spacing="2"
      ariaLabel="Time scale"
      [(value)]="scale"
    >
      <button cwToggleGroupItem value="day">Day</button>
      <button cwToggleGroupItem value="week">Week</button>
      <button cwToggleGroupItem value="month">Month</button>
    </cw-toggle-group>
  `,
})
class SegmentedHost {
  // #region Properties
  /**
   * Property scale
   * @readonly
   *
   * @description
   * Chosen time scale, the week first.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly scale: WritableSignal<CwToggleGroupValue> = signal<CwToggleGroupValue>('week');
  // #endregion
}

/**
 * Class TileHost
 *
 * @description
 * Hosts a single choice `tile` group (the text size of the mockup's accessibility settings), sized
 * `lg` and spaced to check that the tile look ignores both, with a disabled tile, and a multiple
 * choice vertical `tile` group. Each tile holds a decorative sample over its label.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group variant="tile" size="lg" spacing="1" ariaLabel="Text size" [(value)]="size">
      <button cwToggleGroupItem value="100">
        <span aria-hidden="true">Aa</span><span>100 %</span>
      </button>
      <button cwToggleGroupItem value="115">
        <span aria-hidden="true">Aa</span><span>115 %</span>
      </button>
      <button cwToggleGroupItem value="130" disabled>
        <span aria-hidden="true">Aa</span><span>130 %</span>
      </button>
      <button cwToggleGroupItem value="145">
        <span aria-hidden="true">Aa</span><span>145 %</span>
      </button>
    </cw-toggle-group>
    <cw-toggle-group
      type="multiple"
      variant="tile"
      orientation="vertical"
      ariaLabel="Aids"
      [(value)]="aids"
    >
      <button cwToggleGroupItem value="contrast">Contrast</button>
      <button cwToggleGroupItem value="links">Links</button>
      <button cwToggleGroupItem value="motion">Motion</button>
    </cw-toggle-group>
  `,
})
class TileHost {
  // #region Properties
  /**
   * Property size
   * @readonly
   *
   * @description
   * Chosen text size, 100 % first.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly size: WritableSignal<CwToggleGroupValue> = signal<CwToggleGroupValue>('100');

  /**
   * Property aids
   * @readonly
   *
   * @description
   * Reading aids that are on, the contrast first.
   *
   * @type {WritableSignal<CwToggleGroupValue>}
   */
  public readonly aids: WritableSignal<CwToggleGroupValue> = signal<CwToggleGroupValue>([
    'contrast',
  ]);
  // #endregion
}

/**
 * Function tile
 *
 * @description
 * Finds a tile by its accessible text: the text of its content without the decorative sample.
 *
 * @param {HTMLElement} scope - Group containing the tile.
 * @param {string} name - Accessible text of the tile.
 *
 * @returns {HTMLButtonElement} Matching tile.
 */
function tile(scope: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    scope.querySelectorAll<HTMLButtonElement>('button'),
  ).find(
    (button) =>
      Array.from(button.childNodes)
        .filter((node) => !(node instanceof Element && node.getAttribute('aria-hidden') === 'true'))
        .map((node) => node.textContent ?? '')
        .join('')
        .trim() === name,
  );
  if (!found) throw new Error(`No tile named ${name}`);
  return found;
}

/**
 * Class LayoutHost
 *
 * @description
 * Hosts a spaced and a joined outline group and a joined default group, each with an item on, to
 * compare how their rows wrap and how the on item reads in forced-colors mode.
 */
@Component({
  imports: [CwToggleGroup, CwToggleGroupItem],
  template: `
    <cw-toggle-group
      type="multiple"
      variant="outline"
      spacing="1"
      ariaLabel="Views"
      [value]="['list']"
    >
      <button cwToggleGroupItem value="list">List</button>
      <button cwToggleGroupItem value="board">Board</button>
    </cw-toggle-group>
    <cw-toggle-group variant="outline" ariaLabel="Density" value="compact">
      <button cwToggleGroupItem value="compact">Compact</button>
      <button cwToggleGroupItem value="comfortable">Comfortable</button>
    </cw-toggle-group>
    <cw-toggle-group ariaLabel="Alignment" value="left">
      <button cwToggleGroupItem value="left">Left</button>
      <button cwToggleGroupItem value="right">Right</button>
    </cw-toggle-group>
  `,
})
class LayoutHost {}

describe('CwToggleGroup', () => {
  describe('horizontal layout', () => {
    it('wraps a spaced row of chips and keeps a joined row on one line', async () => {
      const fixture: ComponentFixture<LayoutHost> = TestBed.createComponent(LayoutHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;

      expect(group(host, 'Views').classList).toContain('flex-wrap');
      expect(group(host, 'Density').classList).not.toContain('flex-wrap');
    });

    it('marks the on item with a Highlight border in forced-colors mode, default items included', async () => {
      const fixture: ComponentFixture<LayoutHost> = TestBed.createComponent(LayoutHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;
      const on: HTMLButtonElement[] = [
        item(group(host, 'Views'), 'List'),
        item(group(host, 'Density'), 'Compact'),
        item(group(host, 'Alignment'), 'Left'),
      ];

      for (const button of on) {
        expect(button.dataset['state']).toBe('on');
        expect(button.classList).toContain(
          'forced-colors:data-[state=on]:border-[color:Highlight]',
        );
      }
      const left: HTMLButtonElement = item(group(host, 'Alignment'), 'Left');
      expect(left.classList).toContain('forced-colors:border');
      expect(left.classList).toContain('forced-colors:border-transparent');
    });
  });

  describe('as a segmented switch', () => {
    it('is a radio group in a 28 px muted track of 24 px text-xs radios whatever its size', async () => {
      const fixture: ComponentFixture<SegmentedHost> = TestBed.createComponent(SegmentedHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const track: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Time scale');
      const week: HTMLButtonElement = item(track, 'Week');
      const month: HTMLButtonElement = item(track, 'Month');

      expect(track.getAttribute('role')).toBe('radiogroup');
      for (const token of [
        'inline-flex',
        'h-7',
        'gap-0.5',
        'rounded-lg',
        'bg-muted',
        'p-0.5',
        'dark:border',
        'dark:border-border',
      ]) {
        expect(track.classList).toContain(token);
      }
      expect(track.classList).not.toContain('dark:bg-canvas');
      expect(track.classList).not.toContain('gap-1');
      expect(week.getAttribute('role')).toBe('radio');
      expect(week.getAttribute('aria-checked')).toBe('true');
      expect(week.dataset['state']).toBe('on');
      for (const token of [
        'h-6',
        'rounded-md',
        'border',
        'border-transparent',
        'px-2',
        'text-xs',
        'font-medium',
        'text-muted-foreground',
        'hover:bg-background/50',
        'data-[state=on]:border-border',
        'data-[state=on]:bg-background',
        'dark:data-[state=on]:bg-secondary',
      ]) {
        expect(week.classList).toContain(token);
      }
      expect(week.classList).not.toContain('h-9');
      expect(week.classList).toContain('whitespace-nowrap');

      month.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.scale()).toBe('month');
      expect(month.getAttribute('aria-checked')).toBe('true');
      expect(week.getAttribute('aria-checked')).toBe('false');
    });

    it('moves and selects with the arrows, wrapping at the ends', async () => {
      const fixture: ComponentFixture<SegmentedHost> = TestBed.createComponent(SegmentedHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const track: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Time scale');
      const day: HTMLButtonElement = item(track, 'Day');
      const week: HTMLButtonElement = item(track, 'Week');
      const month: HTMLButtonElement = item(track, 'Month');

      expect(week.tabIndex).toBe(0);
      expect(day.tabIndex).toBe(-1);
      week.focus();
      press(week, 'ArrowRight');
      await fixture.whenStable();
      expect(fixture.componentInstance.scale()).toBe('month');
      press(month, 'ArrowRight');
      await fixture.whenStable();
      expect(fixture.componentInstance.scale()).toBe('day');
      press(day, 'ArrowLeft');
      await fixture.whenStable();
      expect(fixture.componentInstance.scale()).toBe('month');
    });
  });

  describe('as tiles', () => {
    it('is a radio group of wrapping 76 px tiles 8 px apart whatever its size and spacing', async () => {
      const fixture: ComponentFixture<TileHost> = TestBed.createComponent(TileHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const sizes: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Text size');
      const hundred: HTMLButtonElement = tile(sizes, '100 %');
      const more: HTMLButtonElement = tile(sizes, '115 %');

      expect(sizes.getAttribute('role')).toBe('radiogroup');
      for (const token of [
        'grid',
        'grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))]',
        '[:where(&)]:gap-2',
      ]) {
        expect(sizes.classList).toContain(token);
      }
      expect(sizes.classList).not.toContain('w-fit');
      expect(sizes.classList).not.toContain('[:where(&)]:gap-1');
      expect(hundred.getAttribute('role')).toBe('radio');
      expect(hundred.getAttribute('aria-checked')).toBe('true');
      expect(hundred.dataset['state']).toBe('on');
      for (const token of [
        'min-h-19',
        'w-full',
        'flex-col',
        'gap-1',
        'rounded-xl',
        'text-center',
        'whitespace-normal',
        '[overflow-wrap:anywhere]',
        'border',
        'border-line',
        'bg-background',
        'text-xs',
        'tabular-nums',
        'text-muted-foreground',
        'hover:border-line-strong',
        'data-[state=on]:border-primary',
        'data-[state=on]:bg-primary/6',
        'data-[state=on]:not-focus-visible:ring-1',
        'data-[state=on]:not-focus-visible:ring-primary',
        'focus-visible:ring-2',
        'focus-visible:ring-offset-2',
        'disabled:opacity-50',
        'motion-reduce:transition-none',
      ]) {
        expect(hundred.classList).toContain(token);
      }
      expect(hundred.classList).not.toContain('h-9');
      expect(hundred.classList).not.toContain('rounded-lg');
      expect(hundred.classList).not.toContain('whitespace-nowrap');

      more.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.size()).toBe('115');
      expect(more.getAttribute('aria-checked')).toBe('true');
      expect(hundred.getAttribute('aria-checked')).toBe('false');
    });

    it('moves and selects with the arrows, skipping the disabled tile and wrapping', async () => {
      const fixture: ComponentFixture<TileHost> = TestBed.createComponent(TileHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const sizes: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Text size');
      const hundred: HTMLButtonElement = tile(sizes, '100 %');
      const more: HTMLButtonElement = tile(sizes, '115 %');
      const most: HTMLButtonElement = tile(sizes, '145 %');

      expect(hundred.tabIndex).toBe(0);
      expect(more.tabIndex).toBe(-1);
      expect(tile(sizes, '130 %').disabled).toBe(true);
      hundred.focus();
      press(hundred, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(more);
      expect(fixture.componentInstance.size()).toBe('115');
      press(more, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(most);
      expect(fixture.componentInstance.size()).toBe('145');
      press(most, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(hundred);
      expect(fixture.componentInstance.size()).toBe('100');
      press(hundred, 'End');
      await fixture.whenStable();
      expect(fixture.componentInstance.size()).toBe('145');
      expect(most.tabIndex).toBe(0);
    });

    it('flips each tile alone in multiple choice and only moves the focus with the arrows', async () => {
      const fixture: ComponentFixture<TileHost> = TestBed.createComponent(TileHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const aids: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Aids');
      const contrast: HTMLButtonElement = item(aids, 'Contrast');
      const links: HTMLButtonElement = item(aids, 'Links');

      expect(aids.getAttribute('role')).toBe('group');
      expect(aids.dataset['orientation']).toBe('vertical');
      expect(aids.classList).toContain('grid-cols-1');
      expect(contrast.getAttribute('aria-pressed')).toBe('true');

      links.click();
      contrast.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.aids()).toEqual(['links']);

      links.focus();
      press(links, 'End');
      await fixture.whenStable();
      expect(document.activeElement).toBe(item(aids, 'Motion'));
      expect(fixture.componentInstance.aids()).toEqual(['links']);
    });
  });

  describe('as swatches', () => {
    it('is a radio group of fixed 32 px circles whatever its size', async () => {
      const fixture: ComponentFixture<SwatchHost> = TestBed.createComponent(SwatchHost);
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement as HTMLElement;
      const jade: HTMLElement | null = host.querySelector('[aria-label="Jade"]');

      jade?.click();
      await fixture.whenStable();

      expect(fixture.componentInstance.color()).toBe('jade');
      expect(jade?.getAttribute('role')).toBe('radio');
      expect(jade?.getAttribute('aria-checked')).toBe('true');
      expect(jade?.classList).toContain('size-8');
      expect(jade?.classList).not.toContain('h-9');
    });
  });

  describe('with items from a @for', () => {
    it('renders when the item that is on is the third one', async () => {
      const fixture: ComponentFixture<LoopHost> = TestBed.createComponent(LoopHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const groupBy: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Group by');

      const assignee: HTMLButtonElement = item(groupBy, 'Assignee');
      expect(assignee.getAttribute('aria-checked')).toBe('true');
      expect(assignee.tabIndex).toBe(0);
      expect(item(groupBy, 'Status').getAttribute('aria-checked')).toBe('false');
      expect(item(groupBy, 'Status').tabIndex).toBe(-1);
    });

    it('renders when the items change and the item that is on is the third new one', async () => {
      const fixture: ComponentFixture<LoopHost> = TestBed.createComponent(LoopHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();

      fixture.componentInstance.options.set([
        { value: 'list', label: 'List' },
        { value: 'sprint', label: 'Sprint' },
        { value: 'tag', label: 'Tag' },
      ]);
      fixture.componentInstance.groupBy.set('tag');
      await fixture.whenStable();
      const groupBy: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Group by');

      const tag: HTMLButtonElement = item(groupBy, 'Tag');
      expect(tag.getAttribute('aria-checked')).toBe('true');
      expect(tag.tabIndex).toBe(0);
      expect(item(groupBy, 'List').tabIndex).toBe(-1);
      expect(item(groupBy, 'Sprint').tabIndex).toBe(-1);
    });

    it('renders when the items arrive after the value, the one that is on being the last', async () => {
      const fixture: ComponentFixture<LoopHost> = TestBed.createComponent(LoopHost);
      fixture.componentInstance.options.set([]);
      fixture.componentInstance.groupBy.set('member-4');
      fixture.autoDetectChanges();
      await fixture.whenStable();

      fixture.componentInstance.options.set(
        ['Camille', 'Inès', 'Samuel', 'Léa'].map((label, index) => ({
          value: `member-${String(index + 1)}`,
          label,
        })),
      );
      await fixture.whenStable();
      const groupBy: HTMLElement = group(fixture.nativeElement as HTMLElement, 'Group by');

      expect(item(groupBy, 'Léa').getAttribute('aria-checked')).toBe('true');
      expect(item(groupBy, 'Léa').tabIndex).toBe(0);
      expect(item(groupBy, 'Camille').getAttribute('aria-checked')).toBe('false');
      expect(item(groupBy, 'Camille').tabIndex).toBe(-1);
    });
  });

  describe('with models', () => {
    let host: HTMLElement;
    let component: ModelHost;
    let fixture: ComponentFixture<ModelHost>;

    beforeEach(() => {
      fixture = TestBed.createComponent(ModelHost);
      fixture.autoDetectChanges();
      host = fixture.nativeElement as HTMLElement;
      component = fixture.componentInstance;
    });

    it('is a radio group in single choice and keeps one item on', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      const assignee: HTMLButtonElement = item(groupBy, 'Assignee');
      expect(groupBy.getAttribute('role')).toBe('radiogroup');
      expect(status.getAttribute('role')).toBe('radio');
      expect(status.getAttribute('aria-checked')).toBe('true');

      assignee.click();
      await fixture.whenStable();
      expect(component.groupBy()).toBe('assignee');
      expect(status.getAttribute('aria-checked')).toBe('false');
      expect(assignee.dataset['state']).toBe('on');

      assignee.click();
      await fixture.whenStable();
      expect(component.groupBy()).toBe('assignee');
    });

    it('selects the item reached by a key replayed after hydration, without cancelling it', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();

      const cancel: Mock<() => void> = replay(status, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(cancel).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(item(groupBy, 'Assignee'));
      expect(component.groupBy()).toBe('assignee');
    });

    it('applies replayed keys from the item they were pressed on after the focus moved to another item', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();
      item(groupBy, 'Assignee').focus();

      replay(status, 'ArrowRight', 39);
      await fixture.whenStable();
      expect(component.groupBy()).toBe('assignee');

      // A second key pressed on the same item before hydration continues from where the first went.
      replay(status, 'ArrowRight', 39);
      await fixture.whenStable();
      expect(component.groupBy()).toBe('status');
    });

    it('applies two keys queued by incremental hydration on the same item one after the other', async () => {
      // Both keys are pressed on the prerendered item, then replayed back to back after hydration.
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();

      queued(status, 'ArrowRight', 39);
      queued(status, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.groupBy()).toBe('status');
      expect(document.activeElement).toBe(status);
    });

    it('gives the focus back to the item of a queued click after a queued key moved it', async () => {
      // Right, then a click on the same item: the key moves the focus on, the click brings it back.
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();

      queued(status, 'ArrowRight', 39);
      queuedClick(status);
      await fixture.whenStable();

      expect(component.groupBy()).toBe('status');
      expect(document.activeElement).toBe(status);
      expect(status.tabIndex).toBe(0);
      expect(item(groupBy, 'Assignee').tabIndex).toBe(-1);
    });

    it('leaves the focus on another control when a queued click replays', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const assignee: HTMLButtonElement = item(groupBy, 'Assignee');
      item(groupBy, 'Status').focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queuedClick(assignee);
        await fixture.whenStable();

        expect(component.groupBy()).toBe('assignee');
        expect(document.activeElement).toBe(outside);
        expect(assignee.tabIndex).toBe(0);
      } finally {
        outside.remove();
      }
    });

    it('starts a queued key from its item again after a queued click on that item', async () => {
      // Right, a click on the same item, Right: the click ends the chain of the first key.
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();

      queued(status, 'ArrowRight', 39);
      queuedClick(status);
      queued(status, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.groupBy()).toBe('assignee');
    });

    it('selects with a queued key but leaves the focus on the control the user moved to', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queued(status, 'ArrowRight', 39);
        await fixture.whenStable();

        expect(component.groupBy()).toBe('assignee');
        expect(document.activeElement).toBe(outside);
        expect(item(groupBy, 'Assignee').tabIndex).toBe(0);
        expect(status.tabIndex).toBe(-1);
      } finally {
        outside.remove();
      }
    });

    it('applies a key queued by incremental hydration from its item after the focus moved', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      status.focus();
      item(groupBy, 'Assignee').focus();

      queued(status, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.groupBy()).toBe('assignee');
    });

    it('gives one Tab stop and selects as the arrows move, skipping disabled items', async () => {
      const groupBy: HTMLElement = group(host, 'Group by');
      const status: HTMLButtonElement = item(groupBy, 'Status');
      const assignee: HTMLButtonElement = item(groupBy, 'Assignee');
      expect(status.tabIndex).toBe(0);
      expect(assignee.tabIndex).toBe(-1);

      status.focus();
      press(status, 'ArrowRight');
      await fixture.whenStable();

      expect(document.activeElement).toBe(assignee);
      expect(component.groupBy()).toBe('assignee');
      expect(assignee.tabIndex).toBe(0);

      press(assignee, 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(status);
      expect(component.groupBy()).toBe('status');
    });

    it('flips each item alone in multiple choice and only moves the focus with the arrows', async () => {
      const marks: HTMLElement = group(host, 'Formatting');
      const bold: HTMLButtonElement = item(marks, 'Bold');
      const italic: HTMLButtonElement = item(marks, 'Italic');
      expect(marks.getAttribute('role')).toBe('group');
      expect(bold.getAttribute('aria-pressed')).toBe('true');
      expect(bold.hasAttribute('role')).toBe(false);

      italic.click();
      bold.click();
      await fixture.whenStable();
      expect(component.marks()).toEqual(['italic']);

      italic.focus();
      press(italic, 'End');
      await fixture.whenStable();
      expect(document.activeElement).toBe(item(marks, 'Underline'));
      expect(component.marks()).toEqual(['italic']);
    });

    it('disables every item of a disabled group', () => {
      const density: HTMLElement = group(host, 'Density');

      expect(density.dataset['orientation']).toBe('vertical');
      expect(item(density, 'Compact').disabled).toBe(true);
      expect(item(density, 'Comfortable').disabled).toBe(true);
      expect(item(density, 'Compact').getAttribute('aria-checked')).toBe('true');
    });
  });

  it('is the value accessor of a reactive form control and reports its invalid state', async () => {
    /**
     * Class ReactiveHost
     *
     * @description
     * Hosts a group bound to a reactive form control.
     */
    @Component({
      imports: [CwToggleGroup, CwToggleGroupItem, ReactiveFormsModule],
      template: `
        <cw-toggle-group ariaLabel="Density" [formControl]="density">
          <button cwToggleGroupItem value="compact">Compact</button>
          <button cwToggleGroupItem value="comfortable">Comfortable</button>
        </cw-toggle-group>
      `,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property density
       * @readonly
       *
       * @description
       * Reactive density control.
       *
       * @type {FormControl<string | null>}
       */
      public readonly density: FormControl<string | null> = new FormControl<string | null>(null, {
        validators: [(control) => Validators.required(control)],
      });
      // #endregion
    }

    const fixture: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const density: HTMLElement = group(host, 'Density');
    const compact: HTMLButtonElement = item(density, 'Compact');

    fixture.componentInstance.density.setValue('comfortable');
    await fixture.whenStable();
    expect(item(density, 'Comfortable').getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.density.setValue(null);
    compact.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(density.getAttribute('aria-invalid')).toBe('true');

    compact.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.density.value).toBe('compact');
    expect(density.hasAttribute('aria-invalid')).toBe(false);

    fixture.componentInstance.density.disable();
    await fixture.whenStable();
    expect(compact.disabled).toBe(true);
  });

  it('is a Signal Forms value control in multiple choice', async () => {
    /**
     * Class SignalHost
     *
     * @description
     * Hosts a multiple-choice group bound through Signal Forms.
     */
    @Component({
      imports: [CwToggleGroup, CwToggleGroupItem, FormField],
      template: `
        <cw-toggle-group type="multiple" ariaLabel="Formatting" [formField]="settings.marks">
          <button cwToggleGroupItem value="bold">Bold</button>
          <button cwToggleGroupItem value="italic">Italic</button>
        </cw-toggle-group>
      `,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       * @readonly
       *
       * @description
       * Signal-backed formatting model.
       *
       * @type {WritableSignal<{ marks: CwToggleGroupValue }>}
       */
      public readonly model: WritableSignal<{ marks: CwToggleGroupValue }> = signal<{
        marks: CwToggleGroupValue;
      }>({ marks: [] });

      /**
       * Property settings
       * @readonly
       *
       * @description
       * Signal form exposing required formatting selections.
       *
       * @type {FieldTree<{ marks: CwToggleGroupValue }>}
       */
      public readonly settings: FieldTree<{ marks: CwToggleGroupValue }> = form(
        this.model,
        (path) => {
          required(path.marks);
        },
      );
      // #endregion
    }

    const fixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const marks: HTMLElement = group(host, 'Formatting');

    item(marks, 'Italic').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().marks).toEqual(['italic']);

    fixture.componentInstance.model.set({ marks: ['bold'] });
    await fixture.whenStable();
    expect(item(marks, 'Bold').getAttribute('aria-pressed')).toBe('true');
    expect(item(marks, 'Italic').getAttribute('aria-pressed')).toBe('false');
  });
});
