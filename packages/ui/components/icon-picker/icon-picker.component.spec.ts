import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { disabled, FormField, form, type FieldTree } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import {
  phosphorAirplaneBold,
  phosphorCarBold,
  phosphorChatCircleBold,
  phosphorCoffeeBold,
  phosphorHeadphonesBold,
  phosphorHouseBold,
  phosphorRocketBold,
  phosphorTrainBold,
  phosphorUsersThreeBold,
} from '@ng-icons/phosphor-icons/bold';

import { CwIconPicker } from './icon-picker.component';
import { provideCwIconPickerLabels } from './icon-picker.providers';
import type { CwIconPickerOption } from './icon-picker.types';

/**
 * Constant ICONS
 *
 * @description
 * The first eight pictograms of the mockup's status message (`App.dc.html`, STATUS_ICONS): with six
 * per row, the grid has a full row and a row of two.
 *
 * @type {readonly CwIconPickerOption[]}
 */
const ICONS: readonly CwIconPickerOption[] = [
  { value: 'phosphorChatCircleBold', label: 'Message' },
  { value: 'phosphorUsersThreeBold', label: 'Réunion' },
  { value: 'phosphorAirplaneBold', label: 'Voyage' },
  { value: 'phosphorCarBold', label: 'Trajet' },
  { value: 'phosphorTrainBold', label: 'Train' },
  { value: 'phosphorHouseBold', label: 'Télétravail' },
  { value: 'phosphorHeadphonesBold', label: 'Concentration' },
  { value: 'phosphorCoffeeBold', label: 'Pause' },
];

/**
 * Constant LOOKS
 *
 * @description
 * Space icons of the mockup (`App.dc.html`, LOOK_ICONS): the initial (no icon, `null`) and two icons
 * whose value is not the icon name.
 *
 * @type {readonly CwIconPickerOption[]}
 */
const LOOKS: readonly CwIconPickerOption[] = [
  { value: null, label: 'Initiale', text: 'P' },
  { value: 'rocket', label: 'Fusée', icon: 'phosphorRocketBold' },
  { value: 'house', label: 'Maison', icon: 'phosphorHouseBold' },
];

/**
 * Constant ICON_PROVIDERS
 *
 * @description
 * Registers the icons the options name, as a consumer does.
 *
 * @type {ReturnType<typeof provideIcons>}
 */
const ICON_PROVIDERS: ReturnType<typeof provideIcons> = provideIcons({
  phosphorAirplaneBold,
  phosphorCarBold,
  phosphorChatCircleBold,
  phosphorCoffeeBold,
  phosphorHeadphonesBold,
  phosphorHouseBold,
  phosphorRocketBold,
  phosphorTrainBold,
  phosphorUsersThreeBold,
});

/**
 * Function byName
 *
 * @description
 * Finds an element of a role by its accessible name (`aria-label`, or the element an
 * `aria-labelledby` points at).
 *
 * @param {ParentNode} root - Root containing the candidates.
 * @param {string} role - ARIA role, or `button` for native buttons.
 * @param {string} name - Accessible name to match.
 * @returns {HTMLElement} Matching element.
 */
function byName(root: ParentNode, role: string, name: string): HTMLElement {
  const selector: string = role === 'button' ? 'button' : `[role="${role}"]`;
  const found: HTMLElement | undefined = Array.from(
    root.querySelectorAll<HTMLElement>(selector),
  ).find((element: HTMLElement) => {
    const labelledBy: string | null = element.getAttribute('aria-labelledby');
    const label: string | null | undefined = labelledBy
      ? document.getElementById(labelledBy)?.textContent.trim()
      : element.getAttribute('aria-label');
    return label === name;
  });
  if (!found) throw new Error(`No ${role} named ${name}`);
  return found;
}

/**
 * Function field
 *
 * @description
 * Finds the text field placed after the picker, named « Message ».
 *
 * @param {HTMLElement} root - Fixture containing the field.
 * @returns {HTMLInputElement} The field.
 */
function field(root: HTMLElement): HTMLInputElement {
  const found: HTMLInputElement | null = root.querySelector<HTMLInputElement>(
    'input[aria-label="Message"]',
  );
  if (!found) throw new Error('No field named Message');
  return found;
}

/**
 * Function listbox
 *
 * @description
 * Returns the open floating grid, or null while it is closed.
 *
 * @returns {HTMLElement | null} The grid.
 */
function listbox(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="listbox"]');
}

/**
 * Function press
 *
 * @description
 * Dispatches a key press to the focused element, bubbling as a real one does.
 *
 * @param {string} key - Key to dispatch.
 */
function press(key: string): void {
  (document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
}

/**
 * Function focusedName
 *
 * @description
 * Returns the accessible name of the focused element.
 *
 * @returns {string | null} Its `aria-label`.
 */
function focusedName(): string | null {
  return document.activeElement?.getAttribute('aria-label') ?? null;
}

/**
 * Component Host
 *
 * @description
 * Hosts a model-driven popup picker of status pictograms.
 */
@Component({
  imports: [CwIconPicker],
  providers: [ICON_PROVIDERS],
  template: `
    <cw-icon-picker
      ariaLabel="Icône du message"
      [options]="options()"
      [disabled]="disabled()"
      [(value)]="value"
      [(open)]="open"
      (touch)="touches = touches + 1"
    />
    <input aria-label="Message" />
  `,
})
class Host {
  // #region Properties
  /**
   * Property touches
   *
   * @description
   * Number of focus departures reported by the picker.
   *
   * @type {number}
   */
  public touches: number = 0;

  /**
   * Property options
   *
   * @description
   * Pictograms offered.
   *
   * @type {WritableSignal<readonly CwIconPickerOption[]>}
   * @readonly
   */
  public readonly options: WritableSignal<readonly CwIconPickerOption[]> =
    signal<readonly CwIconPickerOption[]>(ICONS);

  /**
   * Property value
   *
   * @description
   * Picked pictogram.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly value: WritableSignal<string | null> = signal<string | null>(
    'phosphorChatCircleBold',
  );

  /**
   * Property open
   *
   * @description
   * Whether the grid is open.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly open: WritableSignal<boolean> = signal(false);

  /**
   * Property disabled
   *
   * @description
   * Whether the picker is disabled.
   *
   * @type {WritableSignal<boolean>}
   * @readonly
   */
  public readonly disabled: WritableSignal<boolean> = signal(false);
  // #endregion
}

/**
 * Component InlineHost
 *
 * @description
 * Hosts an inline picker of space icons named by a visible label.
 */
@Component({
  imports: [CwIconPicker],
  providers: [ICON_PROVIDERS],
  template: `
    <span id="space-icon">Icône</span>
    <cw-icon-picker
      variant="inline"
      ariaLabelledBy="space-icon"
      [columns]="9"
      [options]="options"
      [(value)]="value"
    />
  `,
})
class InlineHost {
  // #region Properties
  /**
   * Property options
   *
   * @description
   * Space icons offered.
   *
   * @type {readonly CwIconPickerOption[]}
   * @readonly
   */
  public readonly options: readonly CwIconPickerOption[] = LOOKS;

  /**
   * Property value
   *
   * @description
   * Picked space icon, `null` for the initial.
   *
   * @type {WritableSignal<string | null>}
   * @readonly
   */
  public readonly value: WritableSignal<string | null> = signal<string | null>(null);
  // #endregion
}

describe('CwIconPicker', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('names the trigger after the grid and the current option, and announces a listbox', () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    expect(trigger.getAttribute('title')).toBe('Choisir l’icône');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(listbox()).toBeNull();
  });

  it('opens on a click with the focus on the current option, picks one and gives the focus back', async () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    trigger.click();
    await fixture.whenStable();

    const grid: HTMLElement | null = listbox();
    if (!grid) throw new Error('No grid');
    expect(grid.getAttribute('aria-label')).toBe('Icône du message');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(grid.id);
    expect(component.open()).toBe(true);
    expect(focusedName()).toBe('Message');
    expect(byName(grid, 'option', 'Message').getAttribute('aria-selected')).toBe('true');
    expect(byName(grid, 'option', 'Voyage').getAttribute('aria-selected')).toBe('false');

    byName(grid, 'option', 'Voyage').click();
    await fixture.whenStable();

    expect(component.value()).toBe('phosphorAirplaneBold');
    expect(component.open()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-label')).toBe('Icône du message : Voyage. Changer');
  });

  it('moves in two dimensions and picks with Enter', async () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    trigger.focus();
    press('ArrowDown');
    await fixture.whenStable();
    expect(focusedName()).toBe('Message');

    press('ArrowRight');
    expect(focusedName()).toBe('Réunion');
    press('ArrowDown');
    expect(focusedName()).toBe('Pause');
    // No wrap: past the last row the focus stays.
    press('ArrowDown');
    expect(focusedName()).toBe('Pause');
    press('ArrowUp');
    expect(focusedName()).toBe('Réunion');
    press('End');
    expect(focusedName()).toBe('Pause');
    press('Home');
    expect(focusedName()).toBe('Message');
    press('ArrowLeft');
    expect(focusedName()).toBe('Message');
    // Moving the focus alone does not pick.
    press('ArrowRight');
    await fixture.whenStable();
    expect(component.value()).toBe('phosphorChatCircleBold');

    press('Enter');
    await fixture.whenStable();
    expect(component.value()).toBe('phosphorUsersThreeBold');
    expect(listbox()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('picks with Space', async () => {
    byName(host, 'button', 'Icône du message : Message. Changer').click();
    await fixture.whenStable();
    press('End');
    press(' ');
    await fixture.whenStable();
    expect(component.value()).toBe('phosphorCoffeeBold');
    expect(listbox()).toBeNull();
  });

  it('closes on Escape without a change and gives the focus back to the trigger', async () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    trigger.click();
    await fixture.whenStable();
    press('ArrowRight');
    press('Escape');
    await fixture.whenStable();

    expect(listbox()).toBeNull();
    expect(component.open()).toBe(false);
    expect(component.value()).toBe('phosphorChatCircleBold');
    expect(document.activeElement).toBe(trigger);
  });

  it('closes when the trigger is clicked again or the focus tabs out', async () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    trigger.click();
    await fixture.whenStable();
    trigger.click();
    await fixture.whenStable();
    expect(listbox()).toBeNull();

    trigger.click();
    await fixture.whenStable();
    field(host).focus();
    await fixture.whenStable();
    expect(listbox()).toBeNull();
    expect(document.activeElement).toBe(field(host));
  });

  it('opens through the open model and stays closed while disabled', async () => {
    component.open.set(true);
    await fixture.whenStable();
    expect(listbox()).not.toBeNull();
    component.open.set(false);
    await fixture.whenStable();
    expect(listbox()).toBeNull();

    component.disabled.set(true);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = byName(
      host,
      'button',
      'Icône du message : Message. Changer',
    ) as HTMLButtonElement;
    expect(trigger.disabled).toBe(true);
    trigger.click();
    await fixture.whenStable();
    expect(listbox()).toBeNull();
  });

  it('asks to choose while no option matches the value', async () => {
    component.value.set(null);
    await fixture.whenStable();
    expect(byName(host, 'button', 'Choisir l’icône')).toBeTruthy();
  });

  it('keeps one Tab stop and the focus when the options shrink under the focused option', async () => {
    component.value.set(null);
    await fixture.whenStable();
    byName(host, 'button', 'Choisir l’icône').click();
    await fixture.whenStable();
    expect(focusedName()).toBe('Message');
    press('End');
    expect(focusedName()).toBe('Pause');

    component.options.set(ICONS.slice(0, 4));
    await fixture.whenStable();

    const grid: HTMLElement | null = listbox();
    if (!grid) throw new Error('No grid');
    const stops: string[] = Array.from(grid.querySelectorAll('[role="option"][tabindex="0"]')).map(
      (option) => option.getAttribute('aria-label') ?? '',
    );
    expect(stops).toEqual(['Message']);
    expect(focusedName()).toBe('Message');
    press('ArrowRight');
    expect(focusedName()).toBe('Réunion');
    press('End');
    expect(focusedName()).toBe('Trajet');
  });

  it('does not report touch when an option blur is followed by focus restoration', async () => {
    byName(host, 'button', 'Icône du message : Message. Changer').click();
    await fixture.whenStable();
    press('End');
    const option: HTMLElement = document.activeElement as HTMLElement;
    option.blur();
    component.options.set(ICONS.slice(0, 4));
    await fixture.whenStable();
    await new Promise<void>((resolve) => setTimeout(resolve));
    expect(focusedName()).toBe('Message');
    expect(component.touches).toBe(0);
  });

  it('reports touch when focus moves outside the picker', async () => {
    byName(host, 'button', 'Icône du message : Message. Changer').click();
    await fixture.whenStable();
    field(host).focus();
    await new Promise<void>((resolve) => setTimeout(resolve));
    expect(component.touches).toBe(1);
  });

  it('follows the focused option to its new position, and falls back to the selected one', async () => {
    byName(host, 'button', 'Icône du message : Message. Changer').click();
    await fixture.whenStable();
    press('End');
    expect(focusedName()).toBe('Pause');

    component.options.set(ICONS.slice(4).concat(ICONS.slice(0, 1)));
    await fixture.whenStable();
    expect(focusedName()).toBe('Pause');
    press('ArrowLeft');
    expect(focusedName()).toBe('Concentration');

    component.options.set([ICONS[1], ICONS[0], ICONS[2]]);
    await fixture.whenStable();
    expect(focusedName()).toBe('Message');
    const grid: HTMLElement | null = listbox();
    if (!grid) throw new Error('No grid');
    expect(byName(grid, 'option', 'Message').getAttribute('tabindex')).toBe('0');
    press('ArrowLeft');
    expect(focusedName()).toBe('Réunion');
  });

  it('closes the open grid when the disabled input turns on', async () => {
    const trigger: HTMLElement = byName(host, 'button', 'Icône du message : Message. Changer');
    trigger.click();
    await fixture.whenStable();
    expect(listbox()).not.toBeNull();

    component.disabled.set(true);
    await fixture.whenStable();
    expect(component.open()).toBe(false);
    expect(listbox()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('CwIconPicker inline', () => {
  let fixture: ComponentFixture<InlineHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(InlineHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('shows the grid named by its label, with one Tab stop on the picked option', () => {
    const grid: HTMLElement = byName(host, 'listbox', 'Icône');
    const initial: HTMLElement = byName(grid, 'option', 'Initiale');
    expect(initial.getAttribute('aria-selected')).toBe('true');
    expect(initial.textContent.trim()).toBe('P');
    expect(initial.getAttribute('tabindex')).toBe('0');
    expect(byName(grid, 'option', 'Fusée').getAttribute('tabindex')).toBe('-1');
    expect(host.querySelector('button')).toBeNull();
  });

  it('picks as the arrows move, and with a click', async () => {
    const grid: HTMLElement = byName(host, 'listbox', 'Icône');
    byName(grid, 'option', 'Initiale').focus();
    press('ArrowRight');
    await fixture.whenStable();
    expect(focusedName()).toBe('Fusée');
    expect(fixture.componentInstance.value()).toBe('rocket');
    expect(byName(grid, 'option', 'Fusée').getAttribute('tabindex')).toBe('0');

    byName(grid, 'option', 'Initiale').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBeNull();
    expect(byName(grid, 'option', 'Initiale').getAttribute('aria-selected')).toBe('true');
  });
});

describe('CwIconPicker texts and forms', () => {
  it('takes its texts from provideCwIconPickerLabels', async () => {
    /**
     * Component LabelsHost
     *
     * @description
     * Hosts a picker without a name under replaced texts.
     */
    @Component({
      imports: [CwIconPicker],
      providers: [
        ICON_PROVIDERS,
        provideCwIconPickerLabels({
          name: 'Icon',
          choose: 'Choose the icon',
          current: (name: string, option: string): string => `${name}: ${option}. Change`,
        }),
      ],
      template: `<cw-icon-picker [options]="options" value="phosphorCarBold" />`,
    })
    class LabelsHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Pictograms offered.
       *
       * @type {readonly CwIconPickerOption[]}
       * @readonly
       */
      public readonly options: readonly CwIconPickerOption[] = ICONS;
      // #endregion
    }

    const fixture: ComponentFixture<LabelsHost> = TestBed.createComponent(LabelsHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const trigger: HTMLElement = byName(
      fixture.nativeElement as HTMLElement,
      'button',
      'Icon: Trajet. Change',
    );
    expect(trigger.getAttribute('title')).toBe('Choose the icon');
    trigger.click();
    await fixture.whenStable();
    expect(listbox()?.getAttribute('aria-label')).toBe('Icon');
    press('Escape');
    await fixture.whenStable();
  });

  it('keeps a reactive control untouched during restoration and touches it on departure', async () => {
    /**
     * Component FocusFormHost
     *
     * @description
     * Hosts a form control whose options can refresh while focused.
     */
    @Component({
      imports: [CwIconPicker, ReactiveFormsModule],
      providers: [ICON_PROVIDERS],
      template: `
        <cw-icon-picker ariaLabel="Icône" [options]="options()" [formControl]="icon" />
        <input aria-label="Message" />
      `,
    })
    class FocusFormHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Options available to the picker.
       *
       * @type {WritableSignal<readonly CwIconPickerOption[]>}
       * @readonly
       */
      public readonly options: WritableSignal<readonly CwIconPickerOption[]> = signal(ICONS);

      /**
       * Property icon
       *
       * @description
       * Form control whose touched state tracks actual departures.
       *
       * @type {FormControl<string | null>}
       * @readonly
       */
      public readonly icon: FormControl<string | null> = new FormControl<string | null>(
        'phosphorChatCircleBold',
      );
      // #endregion
    }

    const formFixture: ComponentFixture<FocusFormHost> = TestBed.createComponent(FocusFormHost);
    formFixture.autoDetectChanges();
    await formFixture.whenStable();
    const formHost: HTMLElement = formFixture.nativeElement as HTMLElement;
    byName(formHost, 'button', 'Icône : Message. Changer').click();
    await formFixture.whenStable();
    press('End');
    (document.activeElement as HTMLElement).blur();
    formFixture.componentInstance.options.set(ICONS.slice(0, 4));
    await formFixture.whenStable();
    await new Promise<void>((resolve) => setTimeout(resolve));
    expect(focusedName()).toBe('Message');
    expect(formFixture.componentInstance.icon.touched).toBe(false);
    field(formHost).focus();
    await new Promise<void>((resolve) => setTimeout(resolve));
    expect(formFixture.componentInstance.icon.touched).toBe(true);
    formFixture.destroy();
  });

  it('commits an updateOn blur value before an outside submit click handler runs', async () => {
    /**
     * Component BlurSubmitHost
     *
     * @description
     * Reads a deferred form value synchronously from an outside submit button.
     */
    @Component({
      imports: [CwIconPicker, ReactiveFormsModule],
      providers: [ICON_PROVIDERS],
      template: `
        <cw-icon-picker
          variant="inline"
          ariaLabel="Icône"
          [options]="options"
          [formControl]="icon"
        />
        <button type="submit" (click)="submitted = icon.value">Envoyer</button>
      `,
    })
    class BlurSubmitHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Choices available to the picker.
       *
       * @type {readonly CwIconPickerOption[]}
       * @readonly
       */
      public readonly options: readonly CwIconPickerOption[] = ICONS;

      /**
       * Property icon
       *
       * @description
       * Form control that commits a pending choice on departure.
       *
       * @type {FormControl<string | null>}
       * @readonly
       */
      public readonly icon: FormControl<string | null> = new FormControl<string | null>(
        'phosphorChatCircleBold',
        { updateOn: 'blur' },
      );

      /**
       * Property submitted
       *
       * @description
       * Value read by the submit click handler.
       *
       * @type {string | null}
       */
      public submitted: string | null = null;
      // #endregion
    }

    const formFixture: ComponentFixture<BlurSubmitHost> = TestBed.createComponent(BlurSubmitHost);
    formFixture.autoDetectChanges();
    await formFixture.whenStable();
    const formHost: HTMLElement = formFixture.nativeElement as HTMLElement;
    byName(formHost, 'option', 'Message').focus();
    press('ArrowRight');
    expect(formFixture.componentInstance.icon.value).toBe('phosphorChatCircleBold');
    const submit: HTMLElement = Array.from(formHost.querySelectorAll('button')).find(
      (button) => button.textContent.trim() === 'Envoyer',
    ) as HTMLElement;
    submit.focus();
    submit.click();
    expect(formFixture.componentInstance.submitted).toBe('phosphorUsersThreeBold');
    expect(formFixture.componentInstance.icon.touched).toBe(true);
    formFixture.destroy();
  });

  it('is the value accessor of a reactive form control', async () => {
    /**
     * Component ReactiveHost
     *
     * @description
     * Hosts a picker bound to a reactive form control.
     */
    @Component({
      imports: [CwIconPicker, ReactiveFormsModule],
      providers: [ICON_PROVIDERS],
      template: `<cw-icon-picker ariaLabel="Icône" [options]="options" [formControl]="icon" />`,
    })
    class ReactiveHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Pictograms offered.
       *
       * @type {readonly CwIconPickerOption[]}
       * @readonly
       */
      public readonly options: readonly CwIconPickerOption[] = ICONS;

      /**
       * Property icon
       *
       * @description
       * Reactive form control bound to the picked pictogram.
       *
       * @type {FormControl<string | null>}
       * @readonly
       */
      public readonly icon: FormControl<string | null> = new FormControl<string | null>(
        'phosphorTrainBold',
      );
      // #endregion
    }

    const fixture: ComponentFixture<ReactiveHost> = TestBed.createComponent(ReactiveHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    byName(element, 'button', 'Icône : Train. Changer').click();
    await fixture.whenStable();
    const grid: HTMLElement | null = listbox();
    if (!grid) throw new Error('No grid');
    byName(grid, 'option', 'Pause').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.icon.value).toBe('phosphorCoffeeBold');

    fixture.componentInstance.icon.disable();
    await fixture.whenStable();
    expect(
      (byName(element, 'button', 'Icône : Pause. Changer') as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('is a Signal Forms value control', async () => {
    /**
     * Component SignalHost
     *
     * @description
     * Hosts a picker bound to a Signal Forms field.
     */
    @Component({
      imports: [CwIconPicker, FormField],
      providers: [ICON_PROVIDERS],
      template: `<cw-icon-picker
        ariaLabel="Icône"
        [options]="options"
        [formField]="status.icon"
      />`,
    })
    class SignalHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Pictograms offered.
       *
       * @type {readonly CwIconPickerOption[]}
       * @readonly
       */
      public readonly options: readonly CwIconPickerOption[] = ICONS;

      /**
       * Property model
       *
       * @description
       * Model holding the picked pictogram.
       *
       * @type {WritableSignal<{ icon: string | null }>}
       * @readonly
       */
      public readonly model: WritableSignal<{ icon: string | null }> = signal<{
        icon: string | null;
      }>({ icon: 'phosphorHouseBold' });

      /**
       * Property status
       *
       * @description
       * Signal Forms tree over the model.
       *
       * @type {FieldTree<{ icon: string | null }>}
       * @readonly
       */
      public readonly status: FieldTree<{ icon: string | null }> = form(this.model);
      // #endregion
    }

    const fixture: ComponentFixture<SignalHost> = TestBed.createComponent(SignalHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    const trigger: HTMLElement = byName(element, 'button', 'Icône : Télétravail. Changer');
    trigger.click();
    await fixture.whenStable();
    press('Home');
    press('Enter');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().icon).toBe('phosphorChatCircleBold');

    trigger.focus();
    trigger.blur();
    await new Promise<void>((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(fixture.componentInstance.status.icon().touched()).toBe(true);
  });

  it('closes the open grid when its Signal Forms field becomes disabled', async () => {
    /**
     * Component LockedHost
     *
     * @description
     * Hosts a picker whose Signal Forms field is disabled while `locked` is on.
     */
    @Component({
      imports: [CwIconPicker, FormField],
      providers: [ICON_PROVIDERS],
      template: `<cw-icon-picker
        ariaLabel="Icône"
        [options]="options"
        [formField]="status.icon"
        [(open)]="open"
      />`,
    })
    class LockedHost {
      // #region Properties
      /**
       * Property options
       *
       * @description
       * Pictograms offered.
       *
       * @type {readonly CwIconPickerOption[]}
       * @readonly
       */
      public readonly options: readonly CwIconPickerOption[] = ICONS;

      /**
       * Property locked
       *
       * @description
       * Whether the field is disabled.
       *
       * @type {WritableSignal<boolean>}
       * @readonly
       */
      public readonly locked: WritableSignal<boolean> = signal(false);

      /**
       * Property open
       *
       * @description
       * Whether the grid is open.
       *
       * @type {WritableSignal<boolean>}
       * @readonly
       */
      public readonly open: WritableSignal<boolean> = signal(false);

      /**
       * Property model
       *
       * @description
       * Model holding the picked pictogram.
       *
       * @type {WritableSignal<{ icon: string | null }>}
       * @readonly
       */
      public readonly model: WritableSignal<{ icon: string | null }> = signal<{
        icon: string | null;
      }>({ icon: 'phosphorTrainBold' });

      /**
       * Property status
       *
       * @description
       * Signal Forms tree over the model, its icon disabled while `locked` is on.
       *
       * @type {FieldTree<{ icon: string | null }>}
       * @readonly
       */
      public readonly status: FieldTree<{ icon: string | null }> = form(this.model, (path) => {
        disabled(path.icon, { when: () => this.locked() });
      });
      // #endregion
    }

    const fixture: ComponentFixture<LockedHost> = TestBed.createComponent(LockedHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement as HTMLElement;
    const trigger: HTMLButtonElement = byName(
      element,
      'button',
      'Icône : Train. Changer',
    ) as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    expect(listbox()).not.toBeNull();

    fixture.componentInstance.locked.set(true);
    await fixture.whenStable();
    expect(trigger.disabled).toBe(true);
    expect(fixture.componentInstance.open()).toBe(false);
    expect(listbox()).toBeNull();
  });
});
