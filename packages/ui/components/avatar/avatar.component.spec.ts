import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwAvatarLabels } from './avatar.providers';
import { CwAvatar } from './avatar.component';
import type { CwAvatarPresence, CwAvatarRing } from './avatar.types';

/**
 * Class Host
 *
 * @description
 * Hosts avatars with controllable image and presence state.
 */
@Component({
  imports: [CwAvatar],
  template: `
    <cw-avatar
      name="Inès Duval"
      [src]="photo()"
      [presence]="presence()"
      [ring]="ring()"
      (imageError)="errors.set(errors() + 1)"
    />
    <cw-avatar />
    <cw-avatar name="Samuel Roux" disabled />
  `,
})
class Host {
  // #region Properties
  /**
   * Property photo
   * @readonly
   *
   * @description
   * Photo source supplied to the first avatar.
   *
   * @type {WritableSignal<string | null>}
   */
  public readonly photo: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property presence
   * @readonly
   *
   * @description
   * Presence supplied to the first avatar.
   *
   * @type {WritableSignal<CwAvatarPresence | null>}
   */
  public readonly presence: WritableSignal<CwAvatarPresence | null> =
    signal<CwAvatarPresence | null>(null);

  /**
   * Property ring
   *
   * @description
   * Surface given to the first avatar.
   *
   * @type {WritableSignal<CwAvatarRing>}
   * @readonly
   */
  public readonly ring: WritableSignal<CwAvatarRing> = signal<CwAvatarRing>('background');

  /**
   * Property errors
   * @readonly
   *
   * @description
   * Number of image error events received.
   *
   * @type {WritableSignal<number>}
   */
  public readonly errors: WritableSignal<number> = signal(0);
  // #endregion
}

/**
 * Function spoken
 *
 * @description
 * Reads the avatar's visually hidden accessible text.
 *
 * @param {Element} element - Avatar element to inspect.
 *
 * @returns {string} Accessible text, or an empty string when absent.
 */
function spoken(element: Element): string {
  const text: Element | undefined = Array.from(element.children).find(
    (child) => !child.hasAttribute('aria-hidden') && child.childElementCount === 0,
  );
  return text?.textContent.trim() ?? '';
}

describe('CwAvatar', () => {
  let host: HTMLElement;
  let component: Host;
  let fixture: ComponentFixture<Host>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  /**
   * Function avatars
   *
   * @description
   * Returns all avatar elements in the fixture.
   *
   * @returns {HTMLElement[]} Avatar hosts in the fixture.
   */
  function avatars(): HTMLElement[] {
    return Array.from(host.querySelectorAll<HTMLElement>('cw-avatar'));
  }

  it('shows hidden initials and names the person in a hidden text and the title', () => {
    const [ines]: HTMLElement[] = avatars();

    expect(ines.querySelector('[aria-hidden="true"]')?.textContent.trim()).toBe('ID');
    expect(spoken(ines)).toBe('Inès Duval');
    expect(ines.getAttribute('title')).toBe('Inès Duval');
  });

  it('names an unknown person and a deactivated account', () => {
    const [, unknown, samuel]: HTMLElement[] = avatars();

    expect(spoken(unknown)).toBe('Utilisateur inconnu');
    expect(samuel.getAttribute('title')).toBe('Samuel Roux (désactivé)');
    expect(samuel.hasAttribute('data-disabled')).toBe(true);
  });

  it('rings the presence dot with the surface the avatar sits on', async () => {
    component.presence.set('online');
    await fixture.whenStable();
    const dot: Element | null = avatars()[0].querySelector(':scope > [aria-hidden="true"]');
    expect(dot?.classList).toContain('ring-background');

    component.ring.set('canvas');
    await fixture.whenStable();
    expect(dot?.classList).toContain('ring-canvas');
    expect(dot?.classList).not.toContain('ring-background');
  });

  it.each<[CwAvatarPresence, string]>([
    ['online', 'bg-jade'],
    ['away', 'bg-balise'],
    ['dnd', 'bg-grenat'],
    ['invisible', 'bg-ink-muted/50'],
  ])('fills the %s dot as the mockup user status (%s)', async (presence, fill) => {
    component.presence.set(presence);
    await fixture.whenStable();
    const dot: Element | null = avatars()[0].querySelector(':scope > [aria-hidden="true"]');
    expect(Array.from(dot?.classList ?? []).filter((name) => /^(bg|border)-/.test(name))).toEqual([
      fill,
    ]);
  });

  it('reads the presence, never by color alone', async () => {
    component.presence.set('online');
    await fixture.whenStable();
    expect(spoken(avatars()[0])).toBe('Inès Duval (en ligne)');

    component.presence.set('away');
    await fixture.whenStable();
    expect(spoken(avatars()[0])).toBe('Inès Duval (absent)');
  });

  it('reads the do-not-disturb and invisible presences', async () => {
    component.presence.set('dnd');
    await fixture.whenStable();
    expect(spoken(avatars()[0])).toBe('Inès Duval (ne pas déranger)');
    expect(avatars()[0].getAttribute('title')).toBe('Inès Duval (ne pas déranger)');

    component.presence.set('invisible');
    await fixture.whenStable();
    expect(spoken(avatars()[0])).toBe('Inès Duval (invisible)');
  });

  it('keeps the initials until the photo loads and comes back to them on error', async () => {
    component.photo.set('/photos/ines.jpg');
    await fixture.whenStable();
    const [ines]: HTMLElement[] = avatars();
    const photo: HTMLImageElement | null = ines.querySelector('img');
    expect(photo?.getAttribute('alt')).toBe('');
    expect(ines.textContent).toContain('ID');

    photo?.dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(ines.textContent).not.toContain('ID');

    component.photo.set('/photos/missing.jpg');
    await fixture.whenStable();
    ines.querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(component.errors()).toBe(1);
    expect(ines.querySelector('img')).toBeNull();
    expect(ines.textContent).toContain('ID');
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('tr-TR')] });
  });

  it('uses Turkish case mapping for initials', () => {
    const fixture: ComponentFixture<CwAvatar> = TestBed.createComponent(CwAvatar);
    fixture.componentRef.setInput('name', 'ilker şahin');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('[aria-hidden="true"]')?.textContent.trim()).toBe('İŞ');
    expect(spoken(host)).toBe('ilker şahin');
  });
});

describe('provideCwAvatarLabels', () => {
  it('uses supplied text in the hosted declarations', () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideCwAvatarLabels({ unknown: 'Unknown user' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Unknown user');
  });

  it('reads provided presence texts', async () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideCwAvatarLabels({ dnd: 'do not disturb', invisible: 'invisible' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.componentInstance.presence.set('dnd');
    fixture.detectChanges();
    await fixture.whenStable();
    const ines: Element | null = (fixture.nativeElement as HTMLElement).querySelector('cw-avatar');
    expect(ines?.getAttribute('title')).toBe('Inès Duval (do not disturb)');
  });
});
