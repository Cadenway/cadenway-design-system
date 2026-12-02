import type { Mock } from 'vitest';
import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { provideCwLocale } from '@cadenway/ui/core';

import { provideCwAttachmentLabels } from './attachment.providers';
import { CwAttachment } from './attachment.component';
import type { CwAttachmentSize, CwAttachmentState } from './attachment.types';

/**
 * Component Host
 *
 * @description
 * Exercises attachment states, actions and media detection.
 */
@Component({
  imports: [CwAttachment],
  template: `
    <cw-attachment
      name="specs-export.pdf"
      href="/fichiers/specs-export.pdf"
      [fileSize]="2516582"
      [state]="state()"
      [progress]="64"
      [error]="error()"
      [size]="size()"
      (open)="$event.preventDefault(); events.set([...events(), 'open'])"
      (remove)="events.set([...events(), 'remove'])"
      (retry)="events.set([...events(), 'retry'])"
      (cancel)="events.set([...events(), 'cancel'])"
    />
    <cw-attachment
      name="PR #412 · Forcer l'UTF-8"
      href="https://github.com/cadenway/web/pull/412"
    />
    <cw-attachment name="capture-excel.png" [fileSize]="319488" [removable]="false" />
    <cw-attachment name="export" mimeType="text/csv" [fileSize]="49152" />
  `,
})
class Host {
  // #region Properties
  /**
   * Property state
   * @readonly
   *
   * @description
   * Upload state of the first attachment.
   *
   * @type {WritableSignal<CwAttachmentState>}
   */
  public readonly state: WritableSignal<CwAttachmentState> = signal<CwAttachmentState>('done');

  /**
   * Property error
   * @readonly
   *
   * @description
   * Upload error displayed by the first attachment.
   *
   * @type {WritableSignal<string>}
   */
  public readonly error: WritableSignal<string> = signal('');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Presentation size of the first attachment.
   *
   * @type {WritableSignal<CwAttachmentSize>}
   */
  public readonly size: WritableSignal<CwAttachmentSize> = signal<CwAttachmentSize>('default');

  /**
   * Property events
   * @readonly
   *
   * @description
   * Actions emitted by the first attachment.
   *
   * @type {WritableSignal<string[]>}
   */
  public readonly events: WritableSignal<string[]> = signal<string[]>([]);
  // #endregion
}

/**
 * Function named
 *
 * @description
 * Finds an element by its accessible label or text.
 *
 * @param {HTMLElement} host - Container in which to search.
 * @param {string} selector - Selector identifying candidate elements.
 * @param {string} name - Expected accessible label or text.
 * @returns {HTMLElement} First matching element.
 *
 * @throws {Error} When no candidate has the requested name.
 */
function named(host: HTMLElement, selector: string, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    host.querySelectorAll<HTMLElement>(selector),
  ).find((element) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
  if (!found) throw new Error(`No ${selector} named ${name}`);
  return found;
}

describe('CwAttachment', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('shows the size and type, a named download and a remove action', () => {
    expect(host.textContent).toContain('2,4 Mo · PDF');
    const download: HTMLElement = named(host, 'a', 'Télécharger specs-export.pdf');
    expect(download.getAttribute('href')).toBe('/fichiers/specs-export.pdf');
    expect(download.hasAttribute('download')).toBe(true);

    named(host, 'button', 'Retirer specs-export.pdf').click();
    expect(component.events()).toEqual(['remove']);
  });

  it('emits open from the name link, which the consumer can keep on the page', () => {
    named(host, 'a', 'specs-export.pdf').click();

    expect(component.events()).toEqual(['open']);
  });

  it('detects links, images and files, and their second line', () => {
    const link: HTMLElement = named(host, 'a', "Ouvrir PR #412 · Forcer l'UTF-8");

    expect(link.getAttribute('target')).toBe('_blank');
    expect(host.textContent).toContain('github.com');
    expect(host.textContent).toContain('312 Ko · Image');
    expect(host.textContent).toContain('48 Ko · Fichier');
    expect(() => named(host, 'button', 'Retirer capture-excel.png')).toThrow();
  });

  it('shows a named progress bar and a cancel action while uploading', async () => {
    component.state.set('uploading');
    await fixture.whenStable();

    const bar: Element | null = host.querySelector('[role="progressbar"]');
    expect(bar?.getAttribute('aria-label')).toBe('Envoi de specs-export.pdf');
    expect(bar?.getAttribute('aria-valuenow')).toBe('64');
    named(host, 'button', "Annuler l'envoi de specs-export.pdf").click();
    expect(component.events()).toEqual(['cancel']);
  });

  it('shows the error in text, offers retry and announces it', async () => {
    const announce: Mock<LiveAnnouncer['announce']> = vi.spyOn(
      TestBed.inject(LiveAnnouncer),
      'announce',
    );
    component.error.set('Trop volumineux (max. 50 Mo)');
    component.state.set('error');
    await fixture.whenStable();

    expect(host.querySelector('cw-attachment')?.getAttribute('data-state')).toBe('error');
    expect(host.textContent).toContain('Trop volumineux (max. 50 Mo)');
    expect(announce).toHaveBeenCalledWith('Trop volumineux (max. 50 Mo)');
    named(host, 'button', "Réessayer l'envoi de specs-export.pdf").click();
    expect(component.events()).toEqual(['retry']);
  });

  it('removes a compact chip with Delete', async () => {
    component.size.set('sm');
    await fixture.whenStable();

    named(host, 'a', 'specs-export.pdf').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );

    expect(component.events()).toEqual(['remove']);
  });
});

/**
 * Component UploaderHost
 *
 * @description
 * Exercises the uploader and the upload time on the second line.
 */
@Component({
  imports: [CwAttachment],
  template: `
    <cw-attachment
      orientation="vertical"
      name="maquette-connexion.png"
      [fileSize]="319488"
      [uploadedBy]="uploadedBy()"
      [uploadedAt]="uploadedAt()"
    />
    <cw-attachment
      size="sm"
      name="parcours-sso.pdf"
      [fileSize]="2516582"
      uploadedBy="Camille"
      uploadedAt="5 nov."
    />
  `,
})
class UploaderHost {
  // #region Properties
  /**
   * Property uploadedBy
   * @readonly
   *
   * @description
   * Uploader shown by the thumbnail.
   *
   * @type {WritableSignal<string>}
   */
  public readonly uploadedBy: WritableSignal<string> = signal('Inès');

  /**
   * Property uploadedAt
   * @readonly
   *
   * @description
   * Upload time shown by the thumbnail.
   *
   * @type {WritableSignal<Date | string | null>}
   */
  public readonly uploadedAt: WritableSignal<Date | string | null> = signal<Date | string | null>(
    null,
  );
  // #endregion
}

describe('CwAttachment uploader and upload time', () => {
  let fixture: ComponentFixture<UploaderHost>;
  let host: HTMLElement;
  let component: UploaderHost;

  beforeEach(() => {
    fixture = TestBed.createComponent(UploaderHost);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  it('shows the uploader after the size instead of the type', () => {
    expect(host.textContent).toContain('312 Ko · Inès');
    expect(host.textContent).not.toContain('312 Ko · Image');
  });

  it('words a Date upload time in the provided locale', async () => {
    component.uploadedAt.set(new Date(Date.now() - 5 * 60_000));
    await fixture.whenStable();
    // ICU separates the number from its unit with a no-break space, which `\s` matches.
    expect(host.textContent.replace(/\s+/g, ' ')).toContain('312 Ko · Inès · il y a 5 min');

    component.uploadedAt.set(new Date());
    await fixture.whenStable();
    expect(host.textContent).toContain('312 Ko · Inès · à l’instant');

    const yesterday: Date = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(12, 0, 0, 0);
    component.uploadedAt.set(yesterday);
    await fixture.whenStable();
    expect(host.textContent).toContain('312 Ko · Inès · hier');
  });

  it('shows a string upload time as it is, with or without an uploader', async () => {
    component.uploadedBy.set('');
    component.uploadedAt.set('6 nov.');
    await fixture.whenStable();

    expect(host.textContent).toContain('312 Ko · 6 nov.');
  });

  it('keeps the compact chip to its size', () => {
    const chip: Element = host.querySelectorAll('cw-attachment').item(1);

    expect(chip.textContent).toContain('2,4 Mo');
    expect(chip.textContent).not.toContain('Camille');
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('en-US')] });
  });

  it('formats attachment sizes in English', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('2.4 MB · PDF');
    expect(host.textContent).toContain('312 KB · Image');
  });
});

describe('provideCwAttachmentLabels', () => {
  it('uses supplied text in the hosted declarations', () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideCwAttachmentLabels({ download: 'Download' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[aria-label="Download specs-export.pdf"]')).not.toBeNull();
  });
});
