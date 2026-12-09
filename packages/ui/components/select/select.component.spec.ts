import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required, type FieldTree } from '@angular/forms/signals';
import { provideCwPhoneSheets } from '@cadenway/ui/core';

import { provideCwSelectLabels } from './select.providers';
import { CwSelectEmpty } from './select-empty/select-empty.component';
import { CwSelectGroup } from './select-group/select-group.component';
import { CwSelectOption } from './select-option/select-option.component';
import { CwSelectSeparator } from './select-separator/select-separator.component';
import { CwSelect } from './select.component';

/**
 * Function combobox
 *
 * @description
 * Finds a select trigger by its accessible name.
 *
 * @param {HTMLElement} host - Container holding the trigger.
 * @param {string} name - Expected accessible name.
 *
 * @returns {HTMLButtonElement} Matching trigger button.
 */
function combobox(host: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(
    host.querySelectorAll<HTMLButtonElement>('[role="combobox"]'),
  ).find(
    (element) =>
      element.getAttribute('aria-label') === name ||
      host.querySelector(`label[for="${element.id}"]`)?.textContent.trim() === name,
  );
  if (!found) throw new Error(`No combobox named ${name}`);
  return found;
}

/**
 * Function listbox
 *
 * @description
 * Returns the currently open listbox.
 *
 * @returns {HTMLElement | null} Open listbox, or null when no listbox is present.
 */
function listbox(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="listbox"]');
}

/**
 * Function option
 *
 * @description
 * Finds an option by its text.
 *
 * @param {string} name - Visible option text to find.
 *
 * @returns {HTMLElement} Matching option element.
 */
function option(name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    document.querySelectorAll<HTMLElement>('[role="option"]'),
  ).find((element) => element.textContent.trim() === name);
  if (!found) throw new Error(`No option named ${name}`);
  return found;
}

/**
 * Function key
 *
 * @description
 * Dispatches a keyboard event to the trigger.
 *
 * @param {HTMLElement} target - Trigger receiving the event.
 * @param {string} value - Keyboard key to dispatch.
 */
function key(target: HTMLElement, value: string): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }),
  );
}

/**
 * Component ModelHost
 *
 * @description
 * Exercises select models and option navigation.
 */
@Component({
  imports: [CwSelect, CwSelectGroup, CwSelectOption, CwSelectSeparator, CwSelectEmpty],
  template: `
    <cw-select [(value)]="status" [(open)]="open" placeholder="Choose a status" ariaLabel="Status">
      <cw-select-group label="Not started">
        <cw-select-option value="todo">To do</cw-select-option>
        <cw-select-option value="review" disabled>In review</cw-select-option>
      </cw-select-group>
      <cw-select-separator />
      <cw-select-group label="Active">
        <cw-select-option value="progress">In progress</cw-select-option>
        <cw-select-option value="blocked">Blocked</cw-select-option>
      </cw-select-group>
    </cw-select>
    <cw-select ariaLabel="List" />
    <cw-select ariaLabel="Sprint">
      <cw-select-empty>No sprint planned.</cw-select-empty>
    </cw-select>
    <cw-select value="guest" ariaLabel="Role">
      <cw-select-option value="member" description="Access to shared spaces">
        Member
      </cw-select-option>
      <cw-select-option value="admin" description="Manages members and settings">
        Admin
      </cw-select-option>
      <cw-select-option value="guest" description="Access to specific lists">
        Guest
      </cw-select-option>
    </cw-select>
  `,
})
class ModelHost {
  // #region Properties
  /**
   * Property status
   * @readonly
   *
   * @description
   * Selected status value.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly status: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property open
   * @readonly
   *
   * @description
   * Whether the select panel is open.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly open: WritableSignal<boolean> = signal(false);
  // #endregion
}

describe('CwSelect', () => {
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

    it('shows the placeholder, opens on click and chooses an option', async () => {
      const trigger: HTMLButtonElement = combobox(host, 'Status');
      expect(trigger.textContent.trim()).toBe('Choose a status');
      expect(trigger.hasAttribute('data-placeholder')).toBe(true);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');

      trigger.click();
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(component.open()).toBe(true);
      expect(listbox()?.getAttribute('aria-label')).toBe('Status');
      expect(trigger.getAttribute('aria-controls')).toBe(listbox()?.id);

      option('In progress').click();
      await fixture.whenStable();
      expect(component.status()).toBe('progress');
      expect(component.open()).toBe(false);
      expect(listbox()).toBeNull();
      expect(trigger.textContent.trim()).toBe('In progress');
      expect(trigger.hasAttribute('data-placeholder')).toBe(false);
    });

    it('marks the chosen option and names its groups', async () => {
      component.status.set('blocked');
      component.open.set(true);
      await fixture.whenStable();

      expect(option('Blocked').getAttribute('aria-selected')).toBe('true');
      expect(option('In progress').getAttribute('aria-selected')).toBe('false');
      expect(option('In review').getAttribute('aria-disabled')).toBe('true');
      const groups: HTMLElement[] = Array.from(
        document.querySelectorAll<HTMLElement>('[role="group"]'),
      );
      const names: (string | undefined)[] = groups.map(
        (group) =>
          document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent,
      );
      expect(names).toEqual(['Not started', 'Active']);
    });

    it('exposes supporting text in the listbox and keeps the selected label concise', async () => {
      const trigger: HTMLButtonElement = combobox(host, 'Role');
      expect(trigger.textContent.trim()).toBe('Guest');

      key(trigger, 'Enter');
      await fixture.whenStable();
      const selected: HTMLElement | null =
        listbox()?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ?? null;
      expect(selected?.textContent.replace(/\s+/gu, ' ').trim()).toBe(
        'Guest Access to specific lists',
      );
      // The description describes the option; the name stays the label.
      const named: (attribute: string) => string | undefined = (attribute: string) =>
        selected
          ?.getAttribute(attribute)
          ?.split(' ')
          .map((id: string) => document.getElementById(id)?.textContent.trim() ?? '')
          .join(' ');
      expect(selected?.querySelector('[aria-hidden="true"]')?.textContent.trim()).toBe(
        'Access to specific lists',
      );
      expect(named('aria-describedby')).toBe('Access to specific lists');

      key(trigger, 'a');
      await fixture.whenStable();
      key(trigger, 'Enter');
      await fixture.whenStable();
      expect(trigger.textContent.trim()).toBe('Admin');
    });

    it('opens with the arrows on the chosen option and moves past disabled ones', async () => {
      component.status.set('todo');
      await fixture.whenStable();
      const trigger: HTMLButtonElement = combobox(host, 'Status');

      key(trigger, 'ArrowDown');
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(option('To do').id);
      expect(option('To do').hasAttribute('data-highlighted')).toBe(true);

      key(trigger, 'ArrowDown');
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(option('In progress').id);

      key(trigger, 'End');
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(option('Blocked').id);

      key(trigger, 'Enter');
      await fixture.whenStable();
      expect(component.status()).toBe('blocked');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('jumps to the enabled option that starts with the typed letters', async () => {
      const trigger: HTMLButtonElement = combobox(host, 'Status');
      key(trigger, 'Enter');
      await fixture.whenStable();

      // “i” skips the disabled “In review”; “in” keeps “In progress”.
      key(trigger, 'i');
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(option('In progress').id);

      key(trigger, 'n');
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(option('In progress').id);
    });

    it('closes on Escape without changing the value', async () => {
      component.status.set('todo');
      await fixture.whenStable();
      const trigger: HTMLButtonElement = combobox(host, 'Status');

      key(trigger, ' ');
      await fixture.whenStable();
      key(trigger, 'ArrowDown');
      key(trigger, 'Escape');
      await fixture.whenStable();

      expect(component.status()).toBe('todo');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(listbox()).toBeNull();
    });

    it('closes on a click outside', async () => {
      const trigger: HTMLButtonElement = combobox(host, 'Status');
      trigger.click();
      await fixture.whenStable();
      expect(listbox()).not.toBeNull();

      document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await fixture.whenStable();

      expect(component.open()).toBe(false);
    });

    it('says when there is no option, with its text or the projected message', async () => {
      combobox(host, 'List').click();
      await fixture.whenStable();
      expect(document.body.textContent).toContain('No options');
      combobox(host, 'List').click();
      await fixture.whenStable();

      combobox(host, 'Sprint').click();
      await fixture.whenStable();
      expect(document.body.textContent).toContain('No sprint planned.');
    });
  });

  it('matches object values with compareWith', async () => {
    /**
     * Interface Sprint
     *
     * @description
     * Object value used to test custom comparison.
     */
    interface Sprint {
      // #region Properties
      /**
       * Property id
       * @readonly
       *
       * @description
       * Identifier used for comparison.
       *
       * @type {number}
       */
      readonly id: number;

      /**
       * Property name
       * @readonly
       *
       * @description
       * Display name of the sprint.
       *
       * @type {string}
       */
      readonly name: string;
      // #endregion
    }

    /**
     * Component ObjectHost
     *
     * @description
     * Exercises custom comparison of object values.
     */
    @Component({
      imports: [CwSelect, CwSelectOption],
      template: `
        <cw-select [(value)]="sprint" [compareWith]="sameId" ariaLabel="Sprint">
          @for (item of sprints; track item.id) {
            <cw-select-option [value]="item">{{ item.name }}</cw-select-option>
          }
        </cw-select>
      `,
    })
    class ObjectHost {
      // #region Properties
      /**
       * Property sprints
       * @readonly
       *
       * @description
       * Available object values.
       *
       * @type {Sprint[]}
       */
      public readonly sprints: Sprint[] = [
        { id: 14, name: 'Sprint 14' },
        { id: 15, name: 'Sprint 15' },
      ];

      /**
       * Property sprint
       * @readonly
       *
       * @description
       * Selected sprint value.
       *
       * @type {WritableSignal<Sprint | null>}
       */
      public readonly sprint: WritableSignal<Sprint | null> = signal<Sprint | null>({
        id: 15,
        name: 'Sprint 15',
      });

      /**
       * Property sameId
       * @readonly
       *
       * @description
       * Compares sprint values by identifier.
       *
       * @type {(a: Sprint, b: Sprint) => boolean}
       */
      public readonly sameId: (a: Sprint, b: Sprint) => boolean = (a: Sprint, b: Sprint): boolean =>
        a.id === b.id;
      // #endregion
    }

    const fixture: ComponentFixture<ObjectHost> = TestBed.createComponent(ObjectHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();

    expect(combobox(fixture.nativeElement as HTMLElement, 'Sprint').textContent.trim()).toBe(
      'Sprint 15',
    );
  });

  it('is the value accessor of a reactive form control and reports its invalid state', async () => {
    /**
     * Component ReactiveHost
     *
     * @description
     * Exercises the reactive forms value accessor.
     */
    @Component({
      imports: [CwSelect, CwSelectOption, ReactiveFormsModule],
      template: `
        <cw-select [formControl]="priority" ariaLabel="Priority">
          <cw-select-option value="haute">High</cw-select-option>
          <cw-select-option value="basse">Low</cw-select-option>
        </cw-select>
      `,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property priority
       * @readonly
       *
       * @description
       * Reactive form control for priority.
       *
       * @type {FormControl<string | null>}
       */
      public readonly priority: FormControl<string | null> = new FormControl<string | null>(null, {
        validators: [(control) => Validators.required(control)],
      });
      // #endregion
    }

    const fixture: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const trigger: HTMLButtonElement = combobox(fixture.nativeElement as HTMLElement, 'Priority');

    fixture.componentInstance.priority.setValue('basse');
    await fixture.whenStable();
    expect(trigger.textContent.trim()).toBe('Low');

    trigger.click();
    await fixture.whenStable();
    option('High').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.priority.value).toBe('haute');

    fixture.componentInstance.priority.setValue(null);
    trigger.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-invalid')).toBe('true');

    fixture.componentInstance.priority.disable();
    await fixture.whenStable();
    expect(trigger.disabled).toBe(true);
  });

  it('is a Signal Forms value control', async () => {
    /**
     * Component SignalHost
     *
     * @description
     * Exercises the Signal Forms value control.
     */
    @Component({
      imports: [CwSelect, CwSelectOption, FormField],
      template: `
        <cw-select [formField]="task.priority" ariaLabel="Priority">
          <cw-select-option value="haute">High</cw-select-option>
          <cw-select-option value="basse">Low</cw-select-option>
        </cw-select>
      `,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property model
       * @readonly
       *
       * @description
       * Model for the Signal Forms example.
       *
       * @type {WritableSignal<{ priority: string | null }>}
       */
      public readonly model: WritableSignal<{ priority: string | null }> = signal<{
        priority: string | null;
      }>({ priority: null });

      /**
       * Property task
       * @readonly
       *
       * @description
       * Signal Forms tree for priority.
       *
       * @type {FieldTree<{ priority: string | null }>}
       */
      public readonly task: FieldTree<{ priority: string | null }> = form(this.model, (path) => {
        required(path.priority);
      });
      // #endregion
    }

    const fixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const trigger: HTMLButtonElement = combobox(fixture.nativeElement as HTMLElement, 'Priority');

    trigger.click();
    await fixture.whenStable();
    option('Low').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().priority).toBe('basse');

    fixture.componentInstance.model.set({ priority: 'haute' });
    await fixture.whenStable();
    expect(trigger.textContent.trim()).toBe('High');
  });
});

/**
 * Function emulatePhone
 *
 * @description
 * Gives the test DOM a `matchMedia` where the phone query matches, which jsdom lacks.
 */
function emulatePhone(): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): Pick<MediaQueryList, 'matches' | 'media'> => ({
      matches: true,
      media: query,
    }),
  });
}

describe('CwSelect on a phone', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('opens its options as a sheet with provideCwPhoneSheets', async () => {
    emulatePhone();
    TestBed.configureTestingModule({ providers: [provideCwPhoneSheets()] });
    const fixture: ComponentFixture<ModelHost> = TestBed.createComponent(ModelHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    combobox(fixture.nativeElement as HTMLElement, 'Status').click();
    await fixture.whenStable();
    const pane: HTMLElement | null | undefined =
      listbox()?.closest<HTMLElement>('[data-presentation]');

    expect(pane?.getAttribute('data-presentation')).toBe('sheet');
    expect(pane?.style.width).toBe('calc(100% - 16px)');
    fixture.destroy();
  });
});

describe('provideCwSelectLabels', () => {
  it('uses provided texts in the rendered fixture', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwSelectLabels({ placeholder: 'Choose…' })],
    });
    const fixture: ComponentFixture<ModelHost> = TestBed.createComponent(ModelHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Choose…');
    expect(host.textContent).not.toContain('Select…');
  });
});
