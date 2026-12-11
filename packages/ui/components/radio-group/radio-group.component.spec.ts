import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { EventPhase } from '@angular/core/primitives/event-dispatch';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required, type FieldTree } from '@angular/forms/signals';
import type { Mock } from 'vitest';

import { CwRadioGroupItem } from './radio-group-item/radio-group-item.component';
import { CwRadioGroup } from './radio-group.component';

/**
 * Function radio
 *
 * @description
 * Finds a radio button by its associated label.
 *
 * @param {HTMLElement} host - Fixture containing the radio options.
 * @param {string} name - Text of the associated label.
 *
 * @returns {HTMLButtonElement} Matching radio button.
 */
function radio(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    host.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
  ).find(
    (element) =>
      host.querySelector(`label[for="${element.id}"]`)?.textContent.trim().startsWith(name) ===
      true,
  );
  if (!found) throw new Error(`No radio named ${name}`);
  return found;
}

/**
 * Function group
 *
 * @description
 * Finds a radio group by its accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the radio groups.
 * @param {string} name - Accessible name of the group.
 *
 * @returns {HTMLElement} Matching radio group.
 */
function group(host: HTMLElement, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>('[role="radiogroup"]'),
  ).find((element) => element.getAttribute('aria-label') === name);
  if (!found) throw new Error(`No radio group named ${name}`);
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

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event to a radio.
 *
 * @param {HTMLElement} target - Element receiving the keyboard event.
 * @param {string} key - Key to dispatch.
 */
function press(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

/**
 * Function leave
 *
 * @description
 * Dispatches a focus-out event from a radio.
 *
 * @param {HTMLElement} target - Radio receiving the focus-out event.
 */
function leave(target: HTMLElement): void {
  target.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
}

/**
 * Class ModelHost
 *
 * @description
 * Hosts radio groups controlled by models.
 */
@Component({
  imports: [CwRadioGroup, CwRadioGroupItem],
  template: `
    <cw-radio-group ariaLabel="Default view" orientation="horizontal" [(value)]="view">
      <cw-radio-group-item id="v-list" value="list" /><label for="v-list">List</label>
      <cw-radio-group-item id="v-board" value="board" /><label for="v-board">Board</label>
      <cw-radio-group-item id="v-gantt" value="gantt" disabled /><label for="v-gantt">Gantt</label>
      <cw-radio-group-item id="v-calendar" value="calendar" /><label for="v-calendar"
        >Calendar</label
      >
    </cw-radio-group>
    <cw-radio-group ariaLabel="Space visibility" [(value)]="visibility">
      <cw-radio-group-item variant="card" value="public">Public</cw-radio-group-item>
      <cw-radio-group-item variant="card" value="private">Private</cw-radio-group-item>
    </cw-radio-group>
  `,
})
class ModelHost {
  // #region Properties
  /**
   * Property view
   * @readonly
   *
   * @description
   * Selected default view.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly view: WritableSignal<string | null> = signal<string | null>('list');

  /**
   * Property visibility
   * @readonly
   *
   * @description
   * Selected visibility.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly visibility: WritableSignal<string | null> = signal<string | null>(null);
  // #endregion
}

/**
 * Interface Option
 *
 * @description
 * Option rendered as one choice card by a `@for`.
 */
interface Option {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Value of the card.
   *
   * @type {string}
   */
  readonly value: string;

  /**
   * Property label
   * @readonly
   *
   * @description
   * Visible text of the card.
   *
   * @type {string}
   */
  readonly label: string;

  /**
   * Property disabled
   * @readonly
   *
   * @description
   * Whether the card is disabled; enabled when absent.
   *
   * @type {boolean | undefined}
   */
  readonly disabled?: boolean;
  // #endregion
}

/**
 * Constant TEAM_SIZES
 *
 * @description
 * The four team size cards rendered by the `@for` hosts, in rendering order.
 *
 * @type {readonly Option[]}
 */
const TEAM_SIZES: readonly Option[] = [
  { value: 'solo', label: 'Just me' },
  { value: 'small', label: '2 to 10' },
  { value: 'medium', label: '11 to 50' },
  { value: 'large', label: 'More than 50' },
];

/**
 * Class LoopHost
 *
 * @description
 * Hosts choice cards that come from a `@for`, the shape that raised NG0950 when the checked card was
 * not the first one rendered.
 */
@Component({
  imports: [CwRadioGroup, CwRadioGroupItem],
  template: `
    <cw-radio-group ariaLabel="Team size" [(value)]="size">
      @for (option of options(); track option.value) {
        <cw-radio-group-item variant="card" [value]="option.value" [disabled]="option.disabled">{{
          option.label
        }}</cw-radio-group-item>
      }
    </cw-radio-group>
  `,
})
class LoopHost {
  // #region Properties
  /**
   * Property options
   * @readonly
   *
   * @description
   * Cards of the group, in rendering order.
   *
   * @type {WritableSignal<readonly Option[]>}
   */
  public readonly options: WritableSignal<readonly Option[]> =
    signal<readonly Option[]>(TEAM_SIZES);

  /**
   * Property size
   * @readonly
   *
   * @description
   * Selected team size, set to the third card before the first render.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly size: WritableSignal<string | null> = signal<string | null>('medium');
  // #endregion
}

/**
 * Class LoopFormHost
 *
 * @description
 * Hosts choice cards from a `@for` in a group bound to a reactive form control.
 */
@Component({
  imports: [CwRadioGroup, CwRadioGroupItem, ReactiveFormsModule],
  template: `
    <cw-radio-group ariaLabel="Team size" [formControl]="size">
      @for (option of options; track option.value) {
        <cw-radio-group-item variant="card" [value]="option.value">{{
          option.label
        }}</cw-radio-group-item>
      }
    </cw-radio-group>
  `,
})
class LoopFormHost {
  // #region Properties
  /**
   * Property options
   * @readonly
   *
   * @description
   * Cards of the group, in rendering order.
   *
   * @type {readonly Option[]}
   */
  public readonly options: readonly Option[] = TEAM_SIZES;

  /**
   * Property size
   * @readonly
   *
   * @description
   * Team size control, on the third card from the start.
   *
   * @type {FormControl<string | null>}
   */
  public readonly size: FormControl<string | null> = new FormControl<string | null>('medium');
  // #endregion
}

describe('CwRadioGroup', () => {
  describe('with items from a @for', () => {
    let host: HTMLElement;
    let component: LoopHost;
    let fixture: ComponentFixture<LoopHost>;

    /**
     * Function render
     *
     * @description
     * Renders a separate `@for` group whose cards and value are set before its first render.
     *
     * @param {readonly Option[]} options - Cards of the group.
     * @param {string | null} size - Value of the group.
     *
     * @returns {Promise<HTMLElement>} Element of the rendered fixture.
     */
    async function render(options: readonly Option[], size: string | null): Promise<HTMLElement> {
      const rendered: ComponentFixture<LoopHost> = TestBed.createComponent(LoopHost);
      rendered.componentInstance.options.set(options);
      rendered.componentInstance.size.set(size);
      rendered.autoDetectChanges();
      await rendered.whenStable();
      return rendered.nativeElement as HTMLElement;
    }

    beforeEach(async () => {
      fixture = TestBed.createComponent(LoopHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      host = fixture.nativeElement as HTMLElement;
      component = fixture.componentInstance;
    });

    it('renders when the checked card is the third of four and makes it the only tab stop', () => {
      expect(radio(host, '11 to 50').getAttribute('aria-checked')).toBe('true');
      expect(radio(host, '11 to 50').tabIndex).toBe(0);
      for (const name of ['Just me', '2 to 10', 'More than 50']) {
        expect(radio(host, name).getAttribute('aria-checked')).toBe('false');
        expect(radio(host, name).tabIndex).toBe(-1);
      }
    });

    it('selects with the arrows and moves the tab stop, wrapping around', async () => {
      radio(host, '11 to 50').focus();

      press(radio(host, '11 to 50'), 'ArrowDown');
      await fixture.whenStable();
      expect(component.size()).toBe('large');
      expect(document.activeElement).toBe(radio(host, 'More than 50'));
      expect(radio(host, 'More than 50').tabIndex).toBe(0);
      expect(radio(host, '11 to 50').tabIndex).toBe(-1);

      press(radio(host, 'More than 50'), 'ArrowDown');
      await fixture.whenStable();
      expect(component.size()).toBe('solo');
      expect(radio(host, 'Just me').tabIndex).toBe(0);
    });

    it('makes the first card the tab stop when no card is checked before the first render', async () => {
      const element: HTMLElement = await render(TEAM_SIZES, null);

      expect(radio(element, 'Just me').tabIndex).toBe(0);
      expect(radio(element, '11 to 50').getAttribute('aria-checked')).toBe('false');
      expect(radio(element, '11 to 50').tabIndex).toBe(-1);
    });

    it('makes the second card the tab stop when the first is disabled and none is checked', async () => {
      const element: HTMLElement = await render(
        TEAM_SIZES.map((option, index) => (index === 0 ? { ...option, disabled: true } : option)),
        null,
      );

      expect(radio(element, 'Just me').disabled).toBe(true);
      expect(radio(element, 'Just me').tabIndex).toBe(-1);
      expect(radio(element, '2 to 10').tabIndex).toBe(0);
      expect(radio(element, '11 to 50').tabIndex).toBe(-1);
    });

    it('makes the first enabled card the tab stop when the checked card is disabled', async () => {
      const element: HTMLElement = await render(
        TEAM_SIZES.map((option) =>
          option.value === 'medium' ? { ...option, disabled: true } : option,
        ),
        'medium',
      );

      expect(radio(element, '11 to 50').getAttribute('aria-checked')).toBe('true');
      expect(radio(element, '11 to 50').tabIndex).toBe(-1);
      expect(radio(element, 'Just me').tabIndex).toBe(0);
    });

    it('keeps the tab stop on the checked card when a card is prepended, then moves it once that card is removed', async () => {
      const agency: Option = { value: 'agency', label: 'Agency' };
      component.options.set([agency, ...TEAM_SIZES]);
      await fixture.whenStable();

      expect(radio(host, 'Agency').tabIndex).toBe(-1);
      expect(radio(host, '11 to 50').tabIndex).toBe(0);

      component.options.set([agency, ...TEAM_SIZES.filter((option) => option.value !== 'medium')]);
      await fixture.whenStable();

      expect(component.size()).toBe('medium');
      expect(radio(host, 'Agency').tabIndex).toBe(0);
      for (const name of ['Just me', '2 to 10', 'More than 50']) {
        expect(radio(host, name).tabIndex).toBe(-1);
      }
    });

    it('renders under a reactive form control whose initial value is the third card', async () => {
      const form: ComponentFixture<LoopFormHost> = TestBed.createComponent(LoopFormHost);
      form.autoDetectChanges();
      await form.whenStable();
      const element: HTMLElement = form.nativeElement as HTMLElement;

      expect(radio(element, '11 to 50').getAttribute('aria-checked')).toBe('true');
      expect(radio(element, '11 to 50').tabIndex).toBe(0);
      expect(radio(element, 'Just me').tabIndex).toBe(-1);

      radio(element, '11 to 50').focus();
      press(radio(element, '11 to 50'), 'ArrowUp');
      await form.whenStable();

      expect(form.componentInstance.size.value).toBe('small');
      expect(radio(element, '2 to 10').tabIndex).toBe(0);
    });

    it('renders when the cards change and the checked card is the third new one', async () => {
      component.options.set([
        { value: 'a', label: 'Product' },
        { value: 'b', label: 'Design' },
        { value: 'c', label: 'Engineering' },
        { value: 'd', label: 'Marketing' },
      ]);
      component.size.set('c');
      await fixture.whenStable();

      expect(radio(host, 'Engineering').getAttribute('aria-checked')).toBe('true');
      expect(radio(host, 'Engineering').tabIndex).toBe(0);
      expect(radio(host, 'Product').tabIndex).toBe(-1);
    });
  });

  describe('with models', () => {
    let host: HTMLElement;
    let component: ModelHost;
    let fixture: ComponentFixture<ModelHost>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ModelHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      host = fixture.nativeElement as HTMLElement;
      component = fixture.componentInstance;
    });

    it('reflects the value model and selects on click', async () => {
      expect(radio(host, 'List').getAttribute('aria-checked')).toBe('true');
      expect(group(host, 'Default view').dataset['orientation']).toBe('horizontal');

      radio(host, 'Board').click();
      await fixture.whenStable();

      expect(component.view()).toBe('board');
      expect(radio(host, 'Board').getAttribute('aria-checked')).toBe('true');
      expect(radio(host, 'List').getAttribute('aria-checked')).toBe('false');
    });

    it('makes the selected option the only tab stop, or the first one without a value', () => {
      expect(radio(host, 'List').tabIndex).toBe(0);
      expect(radio(host, 'Board').tabIndex).toBe(-1);
      expect(radio(host, 'Public').tabIndex).toBe(0);
      expect(radio(host, 'Private').tabIndex).toBe(-1);
    });

    it('selects the option reached by a key replayed after hydration, without cancelling it', async () => {
      radio(host, 'List').focus();

      const cancel: Mock<() => void> = replay(radio(host, 'List'), 'ArrowRight', 39);
      await fixture.whenStable();

      expect(cancel).not.toHaveBeenCalled();
      expect(component.view()).toBe('board');
      expect(document.activeElement).toBe(radio(host, 'Board'));
    });

    it('applies replayed keys from the option they were pressed on after the focus moved to another option', async () => {
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();
      radio(host, 'Calendar').focus();

      replay(list, 'ArrowRight', 39);
      await fixture.whenStable();
      expect(component.view()).toBe('board');
      expect(document.activeElement).toBe(radio(host, 'Board'));

      // A second key pressed on the same option before hydration continues from where the first went.
      replay(list, 'ArrowRight', 39);
      await fixture.whenStable();
      expect(component.view()).toBe('calendar');
    });

    it('applies a replayed key from the option it was pressed on after the focus left the group', async () => {
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();
      radio(host, 'Public').focus();

      const cancel: Mock<() => void> = replay(list, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(cancel).not.toHaveBeenCalled();
      expect(component.view()).toBe('board');
    });

    it('applies two keys queued by incremental hydration on the same option one after the other', async () => {
      // Both keys are pressed on the prerendered option, then replayed back to back after hydration.
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();

      queued(list, 'ArrowRight', 39);
      queued(list, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.view()).toBe('calendar');
      expect(document.activeElement).toBe(radio(host, 'Calendar'));
    });

    it('gives the focus back to the option of a queued click after a queued key moved it', async () => {
      // Right, then a click on the same option: the key moves the focus on, the click brings it back.
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();

      queued(list, 'ArrowRight', 39);
      queuedClick(list);
      await fixture.whenStable();

      expect(component.view()).toBe('list');
      expect(document.activeElement).toBe(list);
      expect(list.tabIndex).toBe(0);
      expect(radio(host, 'Board').tabIndex).toBe(-1);
    });

    it('leaves the focus on another control when a queued click replays', async () => {
      const board: HTMLButtonElement = radio(host, 'Board');
      radio(host, 'List').focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queuedClick(board);
        await fixture.whenStable();

        expect(component.view()).toBe('board');
        expect(document.activeElement).toBe(outside);
        expect(board.tabIndex).toBe(0);
      } finally {
        outside.remove();
      }
    });

    it('starts a queued key from its option again after a queued click on that option', async () => {
      // Right, a click on the same option, Right: the click ends the chain of the first key.
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();

      queued(list, 'ArrowRight', 39);
      queuedClick(list);
      queued(list, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.view()).toBe('board');
    });

    it('selects with a queued key but leaves the focus on the control the user moved to', async () => {
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();
      const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
      outside.focus();
      try {
        queued(list, 'ArrowRight', 39);
        queued(list, 'ArrowRight', 39);
        await fixture.whenStable();

        expect(component.view()).toBe('calendar');
        expect(document.activeElement).toBe(outside);
        expect(radio(host, 'Calendar').tabIndex).toBe(0);
      } finally {
        outside.remove();
      }
    });

    it('applies a key queued by incremental hydration from its option after the focus moved', async () => {
      const list: HTMLButtonElement = radio(host, 'List');
      list.focus();
      radio(host, 'Calendar').focus();

      queued(list, 'ArrowRight', 39);
      await fixture.whenStable();

      expect(component.view()).toBe('board');
    });

    it('selects with the arrows, skipping the disabled option and wrapping around', async () => {
      radio(host, 'List').focus();

      press(radio(host, 'List'), 'ArrowRight');
      await fixture.whenStable();
      expect(component.view()).toBe('board');
      expect(document.activeElement).toBe(radio(host, 'Board'));

      press(radio(host, 'Board'), 'ArrowDown');
      await fixture.whenStable();
      expect(component.view()).toBe('calendar');
      expect(radio(host, 'Gantt').disabled).toBe(true);

      press(radio(host, 'Calendar'), 'ArrowRight');
      await fixture.whenStable();
      expect(component.view()).toBe('list');

      press(radio(host, 'List'), 'ArrowUp');
      await fixture.whenStable();
      expect(component.view()).toBe('calendar');
      expect(radio(host, 'Calendar').tabIndex).toBe(0);
    });

    it('names a choice card by its content and selects it from anywhere in the card', async () => {
      const card: HTMLLabelElement | null = host.querySelector<HTMLLabelElement>(
        `label[for="${radio(host, 'Private').id}"]`,
      );
      card?.click();
      await fixture.whenStable();

      expect(component.visibility()).toBe('private');
      expect(radio(host, 'Private').getAttribute('aria-checked')).toBe('true');
    });
  });

  describe('card without indicator', () => {
    /**
     * Class IndicatorHost
     *
     * @description
     * Hosts choice cards whose radio dot is hidden.
     */
    @Component({
      imports: [CwRadioGroup, CwRadioGroupItem],
      template: `
        <cw-radio-group
          ariaLabel="Space template"
          [(value)]="template"
          [invalid]="invalid()"
          [touched]="invalid()"
        >
          <cw-radio-group-item variant="card" value="dev" [indicator]="false">
            Software development
          </cw-radio-group-item>
          <cw-radio-group-item variant="card" value="marketing" [indicator]="false">
            Marketing
          </cw-radio-group-item>
          <cw-radio-group-item variant="card" value="design" [indicator]="false" disabled>
            Design
          </cw-radio-group-item>
        </cw-radio-group>
      `,
    })
    class IndicatorHost {
      // #region Properties
      /**
       * Property template
       * @readonly
       *
       * @description
       * Selected template.
       *
       * @type {WritableSignal<string | null>}
       */
      public readonly template: WritableSignal<string | null> = signal<string | null>('dev');

      /**
       * Property invalid
       * @readonly
       *
       * @description
       * Whether the group shows a touched invalid state.
       *
       * @type {WritableSignal<boolean>}
       */
      public readonly invalid: WritableSignal<boolean> = signal(false);
      // #endregion
    }

    /**
     * Function card
     *
     * @description
     * Finds the card that labels a radio.
     *
     * @param {HTMLElement} scope - Fixture containing the cards.
     * @param {HTMLButtonElement} control - Radio labelled by the card.
     *
     * @returns {HTMLLabelElement} Card of the radio.
     */
    function card(scope: HTMLElement, control: HTMLButtonElement): HTMLLabelElement {
      const found: HTMLLabelElement | null = scope.querySelector<HTMLLabelElement>(
        `label[for="${control.id}"]`,
      );
      if (!found) throw new Error('No card');
      return found;
    }

    let host: HTMLElement;
    let fixture: ComponentFixture<IndicatorHost>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(IndicatorHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      host = fixture.nativeElement as HTMLElement;
    });

    it('keeps each card a named, checkable and focusable radio', async () => {
      const marketing: HTMLButtonElement = radio(host, 'Marketing');
      expect(radio(host, 'Software development').getAttribute('aria-checked')).toBe('true');
      expect(radio(host, 'Software development').tabIndex).toBe(0);

      host.querySelector<HTMLLabelElement>(`label[for="${marketing.id}"]`)?.click();
      await fixture.whenStable();

      expect(fixture.componentInstance.template()).toBe('marketing');
      expect(marketing.getAttribute('aria-checked')).toBe('true');
      expect(marketing.tabIndex).toBe(0);
    });

    it('moves the selection and the focus with the arrows', async () => {
      radio(host, 'Software development').focus();
      press(radio(host, 'Software development'), 'ArrowDown');
      await fixture.whenStable();

      expect(fixture.componentInstance.template()).toBe('marketing');
      expect(document.activeElement).toBe(radio(host, 'Marketing'));
    });

    it('dims a disabled card, ends its hover veil and skips it', async () => {
      const design: HTMLButtonElement = radio(host, 'Design');
      expect(design.disabled).toBe(true);
      expect(card(host, design).classList).toContain('has-disabled:opacity-50');
      expect(card(host, design).classList).toContain('has-disabled:hover:bg-transparent');

      card(host, design).click();
      await fixture.whenStable();
      expect(fixture.componentInstance.template()).toBe('dev');

      radio(host, 'Marketing').focus();
      press(radio(host, 'Marketing'), 'ArrowDown');
      await fixture.whenStable();
      expect(fixture.componentInstance.template()).toBe('dev');
    });

    it('draws the invalid border on the card once the group is invalid', async () => {
      const marketing: HTMLButtonElement = radio(host, 'Marketing');
      expect(marketing.hasAttribute('aria-invalid')).toBe(false);

      fixture.componentInstance.invalid.set(true);
      await fixture.whenStable();

      expect(marketing.getAttribute('aria-invalid')).toBe('true');
      expect(card(host, marketing).classList).toContain(
        'has-[[aria-invalid=true]]:border-destructive',
      );
    });
  });

  describe('card with the indicator at the end', () => {
    /**
     * Class EndHost
     *
     * @description
     * Hosts choice cards whose group places the radio at the end, one card overriding it.
     */
    /**
     * Class EndHost
     *
     * @description
     * Hosts choice cards whose indicator position is bound on the group and on one card, one card
     * without indicator.
     */
    @Component({
      imports: [CwRadioGroup, CwRadioGroupItem],
      template: `
        <cw-radio-group
          ariaLabel="Reason"
          [indicatorPosition]="groupPosition()"
          [(value)]="reason"
          (touch)="touches.set(touches() + 1)"
        >
          <cw-radio-group-item variant="card" value="duplicate">
            <span>Duplicate</span><span>Already tracked elsewhere.</span>
          </cw-radio-group-item>
          <cw-radio-group-item variant="card" value="wont-do" [indicatorPosition]="itemPosition()">
            <span>Won't do</span><span>Out of scope.</span>
          </cw-radio-group-item>
          <cw-radio-group-item variant="card" value="other" [indicator]="false">
            <span>Other</span><span>Another reason.</span>
          </cw-radio-group-item>
        </cw-radio-group>
      `,
    })
    class EndHost {
      // #region Properties
      /**
       * Property reason
       * @readonly
       *
       * @description
       * Selected reason.
       *
       * @type {WritableSignal<string | null>}
       */
      public readonly reason: WritableSignal<string | null> = signal<string | null>('duplicate');

      /**
       * Property groupPosition
       * @readonly
       *
       * @description
       * Indicator position bound on the group.
       *
       * @type {WritableSignal<'start' | 'end'>}
       */
      public readonly groupPosition: WritableSignal<'start' | 'end'> = signal<'start' | 'end'>(
        'end',
      );

      /**
       * Property itemPosition
       * @readonly
       *
       * @description
       * Indicator position bound on the second card; unset, it follows the group.
       *
       * @type {WritableSignal<'start' | 'end' | undefined>}
       */
      public readonly itemPosition: WritableSignal<'start' | 'end' | undefined> = signal<
        'start' | 'end' | undefined
      >(undefined);

      /**
       * Property touches
       * @readonly
       *
       * @description
       * Number of times the group reported focus leaving it.
       *
       * @type {WritableSignal<number>}
       */
      public readonly touches: WritableSignal<number> = signal(0);
      // #endregion
    }

    let host: HTMLElement;
    let fixture: ComponentFixture<EndHost>;
    let component: EndHost;

    beforeEach(async () => {
      fixture = TestBed.createComponent(EndHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      host = fixture.nativeElement as HTMLElement;
      component = fixture.componentInstance;
    });

    it('keeps the focused radio and the arrows when the group or the card changes position', async () => {
      const duplicate: HTMLButtonElement = radio(host, 'Duplicate');
      duplicate.focus();

      component.groupPosition.set('start');
      await fixture.whenStable();
      expect(radio(host, 'Duplicate')).toBe(duplicate);
      expect(document.activeElement).toBe(duplicate);

      press(duplicate, 'ArrowDown');
      await fixture.whenStable();
      const wontDo: HTMLButtonElement = radio(host, "Won't do");
      expect(document.activeElement).toBe(wontDo);

      component.itemPosition.set('end');
      await fixture.whenStable();
      component.itemPosition.set('start');
      await fixture.whenStable();
      expect(radio(host, "Won't do")).toBe(wontDo);
      expect(document.activeElement).toBe(wontDo);

      press(wontDo, 'ArrowDown');
      await fixture.whenStable();
      const other: HTMLButtonElement = radio(host, 'Other');
      expect(document.activeElement).toBe(other);

      component.groupPosition.set('end');
      await fixture.whenStable();
      expect(radio(host, 'Other')).toBe(other);
      expect(document.activeElement).toBe(other);

      press(other, 'ArrowDown');
      await fixture.whenStable();
      expect(component.reason()).toBe('duplicate');
      expect(document.activeElement).toBe(duplicate);
      expect(component.touches()).toBe(0);
    });

    it('keeps each card a named radio, selected from anywhere in the card', async () => {
      const wontDo: HTMLButtonElement = radio(host, "Won't do");
      expect(radio(host, 'Duplicate').getAttribute('aria-checked')).toBe('true');
      expect(radio(host, 'Duplicate').tabIndex).toBe(0);

      host.querySelector<HTMLLabelElement>(`label[for="${wontDo.id}"]`)?.click();
      await fixture.whenStable();

      expect(component.reason()).toBe('wont-do');
      expect(wontDo.getAttribute('aria-checked')).toBe('true');
      expect(wontDo.tabIndex).toBe(0);
    });

    it('moves the selection and the focus with the arrows', async () => {
      radio(host, 'Duplicate').focus();

      press(radio(host, 'Duplicate'), 'ArrowDown');
      await fixture.whenStable();
      expect(component.reason()).toBe('wont-do');
      expect(document.activeElement).toBe(radio(host, "Won't do"));

      press(radio(host, "Won't do"), 'ArrowDown');
      await fixture.whenStable();
      expect(component.reason()).toBe('other');
      expect(document.activeElement).toBe(radio(host, 'Other'));
    });
  });
  it('is the value accessor of a reactive form control and reports its invalid state', async () => {
    /**
     * Class ReactiveHost
     *
     * @description
     * Hosts a radio group bound to a reactive form control.
     */
    @Component({
      imports: [CwRadioGroup, CwRadioGroupItem, ReactiveFormsModule],
      template: `
        <cw-radio-group ariaLabel="Visibility" [formControl]="visibility">
          <cw-radio-group-item id="r-public" value="public" /><label for="r-public">Public</label>
          <cw-radio-group-item id="r-private" value="private" /><label for="r-private"
            >Private</label
          >
        </cw-radio-group>
      `,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property visibility
       * @readonly
       *
       * @description
       * Reactive visibility control.
       *
       * @type {FormControl<string | null>}
       */
      public readonly visibility: FormControl<string | null> = new FormControl<string | null>(
        null,
        {
          validators: [(control) => Validators.required(control)],
        },
      );
      // #endregion
    }

    const fixture: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const visibility: HTMLElement = group(host, 'Visibility');

    leave(radio(host, 'Public'));
    await fixture.whenStable();
    expect(visibility.getAttribute('aria-invalid')).toBe('true');
    expect(radio(host, 'Public').getAttribute('aria-invalid')).toBe('true');

    radio(host, 'Private').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.visibility.value).toBe('private');
    expect(visibility.hasAttribute('aria-invalid')).toBe(false);

    fixture.componentInstance.visibility.setValue('public');
    await fixture.whenStable();
    expect(radio(host, 'Public').getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.visibility.disable();
    await fixture.whenStable();
    expect(radio(host, 'Public').disabled).toBe(true);
    expect(visibility.getAttribute('aria-disabled')).toBe('true');
  });

  it('works with ngModel', async () => {
    /**
     * Class TemplateHost
     *
     * @description
     * Hosts a radio group bound through ngModel.
     */
    @Component({
      imports: [CwRadioGroup, CwRadioGroupItem, FormsModule],
      template: `
        <cw-radio-group ariaLabel="Frequency" [(ngModel)]="frequency">
          <cw-radio-group-item id="f-now" value="now" /><label for="f-now">Immediately</label>
          <cw-radio-group-item id="f-daily" value="daily" /><label for="f-daily"
            >Daily digest</label
          >
        </cw-radio-group>
      `,
    })
    class TemplateHost {
      // #region Properties
      /**
       * Property frequency
       * @readonly
       *
       * @description
       * Selected notification frequency.
       *
       * @type {WritableSignal<string>}
       */
      public readonly frequency: WritableSignal<string> = signal('daily');
      // #endregion
    }

    const fixture: ComponentFixture<TemplateHost> = TestBed.createComponent(TemplateHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    // NgModel writes its value in a microtask after the first check.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(radio(host, 'Daily digest').getAttribute('aria-checked')).toBe('true');

    radio(host, 'Immediately').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.frequency()).toBe('now');
  });

  it('is a Signal Forms value control', async () => {
    /**
     * Class SignalHost
     *
     * @description
     * Hosts a radio group bound to Signal Forms.
     */
    @Component({
      imports: [CwRadioGroup, CwRadioGroupItem, FormField],
      template: `
        <cw-radio-group ariaLabel="Visibility" [formField]="space.visibility">
          <cw-radio-group-item id="s-public" value="public" /><label for="s-public">Public</label>
          <cw-radio-group-item id="s-private" value="private" /><label for="s-private"
            >Private</label
          >
        </cw-radio-group>
      `,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       * @readonly
       *
       * @description
       * Signal-backed form model.
       *
       * @type {WritableSignal<{ visibility: string | null }>}
       */
      public readonly model: WritableSignal<{ visibility: string | null }> = signal<{
        visibility: string | null;
      }>({ visibility: null });

      /**
       * Property space
       * @readonly
       *
       * @description
       * Signal form exposing the required visibility field.
       *
       * @type {FieldTree<{ visibility: string | null }>}
       */
      public readonly space: FieldTree<{ visibility: string | null }> = form(this.model, (path) => {
        required(path.visibility);
      });
      // #endregion
    }

    const fixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    const visibility: HTMLElement = group(host, 'Visibility');
    expect(visibility.getAttribute('aria-required')).toBe('true');

    leave(radio(host, 'Public'));
    await fixture.whenStable();
    expect(visibility.getAttribute('aria-invalid')).toBe('true');

    radio(host, 'Private').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().visibility).toBe('private');

    fixture.componentInstance.model.set({ visibility: 'public' });
    await fixture.whenStable();
    expect(radio(host, 'Public').getAttribute('aria-checked')).toBe('true');
    expect(visibility.hasAttribute('aria-invalid')).toBe(false);
  });
});
