import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { CwButton } from '@cadenway/ui/components/button';

import { CwKbdGroup } from './kbd-group/kbd-group.directive';
import { CwKbd } from './kbd.directive';

/**
 * Class Host
 * @class Host
 *
 * @description
 * Test host containing individual keyboard keys and a key combination.
 */
@Component({
  imports: [CwKbd, CwKbdGroup],
  template: `
    <p>
      Appuyez sur <kbd cwKbd size="lg">?</kbd> pour afficher tous les raccourcis.
      <kbd cwKbdGroup><kbd cwKbd>Ctrl</kbd><kbd cwKbd>Maj</kbd><kbd cwKbd>P</kbd></kbd>
    </p>
  `,
})
class Host {}

/**
 * Class DialogKeyHost
 * @class DialogKeyHost
 *
 * @description
 * Test host rendering one key of the keyboard shortcuts dialog.
 */
@Component({
  imports: [CwKbd],
  template: `<kbd cwKbd size="xl">?</kbd>`,
})
class DialogKeyHost {}

/**
 * Class ButtonHost
 * @class ButtonHost
 *
 * @description
 * Test host rendering a default key inside a default, a destructive and an outline button, plus an
 * explicit inverse key at each size.
 */
@Component({
  imports: [CwButton, CwKbd],
  template: `
    <button cwButton><kbd cwKbd>Ctrl</kbd></button>
    <button cwButton variant="destructive"><kbd cwKbd>Ctrl</kbd></button>
    <button cwButton variant="outline"><kbd cwKbd>Ctrl</kbd></button>
    <kbd cwKbd variant="inverse" size="sm">K</kbd>
    <kbd cwKbd variant="inverse">K</kbd>
    <kbd cwKbd variant="inverse" size="lg">K</kbd>
    <kbd cwKbd variant="inverse" size="xl">K</kbd>
  `,
})
class ButtonHost {}

describe('CwKbd', () => {
  it('keeps the native kbd element and exposes its size and variant as hooks', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const keys: Element[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('p kbd[cwKbd]'),
    );

    expect(keys.map((key) => key.textContent)).toEqual(['?', 'Ctrl', 'Maj', 'P']);
    expect(keys[0].getAttribute('data-size')).toBe('lg');
    expect(keys[1].getAttribute('data-variant')).toBe('default');
  });

  it('sizes a shortcuts dialog key at 24 px with extra-small text', () => {
    const fixture: ComponentFixture<DialogKeyHost> = TestBed.createComponent(DialogKeyHost);
    fixture.detectChanges();
    const key: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('kbd');
    if (!key) throw new Error('Key missing');

    expect(key.getAttribute('data-size')).toBe('xl');
    expect(key.classList).toContain('h-6');
    expect(key.classList).toContain('min-w-6');
    expect(key.classList).toContain('text-xs');
  });

  it('draws the inverse key of the mockup: a 15 % background tint, no border, a 4 px radius', () => {
    const fixture: ComponentFixture<ButtonHost> = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const inverse: HTMLElement[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        ':scope > kbd[data-variant="inverse"]',
      ),
    );

    expect(inverse.map((key) => key.getAttribute('data-size'))).toEqual([
      'sm',
      'default',
      'lg',
      'xl',
    ]);
    for (const key of inverse) {
      expect(key.classList).toContain('bg-background/15');
      expect(key.classList).toContain('text-background');
      expect(key.classList).toContain('rounded-[4px]');
      expect(key.classList).not.toContain('dark:bg-secondary');
      expect(key.classList).not.toContain('border');
    }
    expect(inverse[1].classList).toContain('h-[18px]');
    expect(inverse[1].classList).toContain('min-w-[18px]');
    expect(inverse[1].classList).toContain('px-1');
    expect(inverse[1].classList).toContain('text-[10px]');
    expect(inverse[3].classList).toContain('h-6');
  });

  it('keeps the default look outside a button and lets a solid button recolor it', () => {
    const fixture: ComponentFixture<ButtonHost> = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const buttons: HTMLElement[] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('button[cwButton]'),
    );
    const keys: HTMLElement[] = buttons.map((button) => {
      const key: HTMLElement | null = button.querySelector('kbd');
      if (!key) throw new Error('Key missing');
      return key;
    });

    for (const button of buttons) {
      expect(button.classList).toContain('group/button');
    }
    expect(keys[0].getAttribute('data-variant')).toBe('default');
    expect(keys[0].classList).toContain('border-line-strong');
    expect(keys[0].classList).toContain('group-data-[variant=default]/button:border-0');
    expect(keys[0].classList).toContain('group-data-[variant=default]/button:bg-background/15');
    expect(keys[0].classList).toContain('group-data-[variant=default]/button:text-background');
    expect(keys[0].classList).toContain('group-data-[variant=default]/button:rounded-[4px]');
    expect(keys[1].classList).toContain('group-data-[variant=destructive]/button:bg-foreground/15');
    expect(keys[1].classList).toContain(
      'dark:group-data-[variant=destructive]/button:text-grenat-text',
    );
    expect(buttons[2].getAttribute('data-variant')).toBe('outline');
  });
});
