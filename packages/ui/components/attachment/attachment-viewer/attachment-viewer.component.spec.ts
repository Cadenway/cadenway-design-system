import type { MockInstance } from 'vitest';
import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { provideCwAttachmentLabels } from '../attachment.providers';
import type { CwAttachmentViewerItem } from '../attachment.types';
import { CwAttachmentViewer } from './attachment-viewer.component';

/**
 * Interface StoredFile
 *
 * @description
 * A consumer record with its own identifier, handed back by `download`.
 */
interface StoredFile extends CwAttachmentViewerItem {
  // #region Properties
  /**
   * Property id
   *
   * @description
   * Identifier of the consumer's record.
   *
   * @type {string}
   * @readonly
   */
  readonly id: string;
  // #endregion
}

/**
 * Constant FILES
 *
 * @description
 * An image with its address, a PDF and an image whose address is not known yet.
 *
 * @type {readonly StoredFile[]}
 */
const FILES: readonly StoredFile[] = [
  {
    id: 'a1',
    name: 'maquette-connexion.png',
    src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
    fileSize: 319488,
    uploadedBy: 'Inès',
    uploadedAt: '6 nov.',
  },
  { id: 'a2', name: 'parcours-sso.pdf', fileSize: 2516582, uploadedBy: 'Camille' },
  { id: 'a3', name: 'vue-semaine.png', fileSize: 1258291 },
];

/**
 * Component Host
 *
 * @description
 * Opens the viewer from a button, as the tile of an attachment list would.
 */
@Component({
  imports: [CwAttachmentViewer],
  template: `
    <button type="button" (click)="open.set(true)">Ouvrir l’aperçu</button>
    <cw-attachment-viewer
      [items]="items()"
      [(open)]="open"
      [(index)]="index"
      (download)="downloads.push($event.id)"
      (closed)="closings = closings + 1"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property items
   * @readonly
   *
   * @description
   * Files shown by the viewer.
   *
   * @type {WritableSignal<readonly StoredFile[]>}
   */
  public readonly items: WritableSignal<readonly StoredFile[]> =
    signal<readonly StoredFile[]>(FILES);

  /**
   * Property open
   * @readonly
   *
   * @description
   * Whether the viewer is open.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly open: WritableSignal<boolean> = signal(false);

  /**
   * Property index
   * @readonly
   *
   * @description
   * Position of the shown file.
   *
   * @type {WritableSignal<number>}
   */
  public readonly index: WritableSignal<number> = signal(0);

  /**
   * Property downloads
   * @readonly
   *
   * @description
   * Identifiers of the downloaded records.
   *
   * @type {string[]}
   */
  public readonly downloads: string[] = [];

  /**
   * Property closings
   *
   * @description
   * Number of `closed` emissions.
   *
   * @type {number}
   */
  public closings: number = 0;
  // #endregion
}

/**
 * Function viewer
 *
 * @description
 * Returns the open viewer.
 *
 * @returns {HTMLElement | null} Viewer dialog, or null while closed.
 */
function viewer(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="dialog"]');
}

/**
 * Function nameOf
 *
 * @description
 * Accessible name of the open viewer, from the element its `aria-labelledby` points to.
 *
 * @returns {string} Accessible name, or an empty string while closed.
 */
function nameOf(): string {
  const id: string = viewer()?.getAttribute('aria-labelledby') ?? '';
  return document.getElementById(id)?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

/**
 * Function control
 *
 * @description
 * Finds a button or link by its accessible label or text.
 *
 * @param {ParentNode} scope - Container holding candidate controls.
 * @param {string} name - Expected accessible label or text.
 * @returns {HTMLElement} Matching control.
 *
 * @throws {Error} When no control has the requested name.
 */
function control(scope: ParentNode, name: string): HTMLElement {
  const found: HTMLElement | undefined = Array.from(
    scope.querySelectorAll<HTMLElement>('button, a'),
  ).find(
    (element) =>
      (element.getAttribute('aria-label') ?? element.textContent.replace(/\s+/g, ' ').trim()) ===
      name,
  );
  if (!found) throw new Error(`No control named ${name}`);
  return found;
}

/**
 * Function press
 *
 * @description
 * Dispatches a keyboard event.
 *
 * @param {EventTarget} target - Element receiving the keyboard event.
 * @param {string} key - Keyboard key to dispatch.
 */
function press(target: EventTarget, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('CwAttachmentViewer', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let trigger: HTMLButtonElement;

  /**
   * Function openViewer
   *
   * @description
   * Opens the viewer from the trigger at a position.
   *
   * @param {number} index - Position of the file to show.
   * @returns {Promise<HTMLElement>} Open viewer.
   */
  async function openViewer(index: number = 0): Promise<HTMLElement> {
    host.index.set(index);
    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    const found: HTMLElement | null = viewer();
    if (!found) throw new Error('Viewer not open');
    return found;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.componentInstance;
    trigger = control(fixture.nativeElement as HTMLElement, 'Ouvrir l’aperçu') as HTMLButtonElement;
  });

  it('renders nothing while closed, then a modal named after the shown file', async () => {
    expect(viewer()).toBeNull();

    const window: HTMLElement = await openViewer();

    expect(window.getAttribute('aria-modal')).toBe('true');
    expect(nameOf()).toBe('Aperçu : maquette-connexion.png');
    expect(window.textContent).toContain('312 Ko · Inès · 6 nov.');
    expect(window.textContent).toContain('1 / 3');
    expect(window.querySelector('img')?.getAttribute('alt')).toBe('maquette-connexion.png');
    expect(window.contains(document.activeElement)).toBe(true);
  });

  it('does not open without files', async () => {
    host.items.set([]);
    host.open.set(true);
    await fixture.whenStable();

    expect(viewer()).toBeNull();
  });

  it('disables previous at the start and next at the end, and steps between them', async () => {
    const window: HTMLElement = await openViewer();
    const previous: HTMLElement = control(window, 'Fichier précédent');
    const next: HTMLElement = control(window, 'Fichier suivant');
    expect(previous.hasAttribute('disabled')).toBe(true);
    expect(next.hasAttribute('disabled')).toBe(false);

    next.click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(nameOf()).toBe('Aperçu : parcours-sso.pdf');

    next.click();
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    expect(next.hasAttribute('disabled')).toBe(true);
    expect(previous.hasAttribute('disabled')).toBe(false);
    expect(window.textContent).toContain('3 / 3');
  });

  it('moves with ArrowLeft and ArrowRight, staying within the list', async () => {
    const window: HTMLElement = await openViewer(1);
    const close: HTMLElement = control(window, 'Fermer l’aperçu');

    press(close, 'ArrowRight');
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    press(close, 'ArrowRight');
    await fixture.whenStable();
    expect(host.index()).toBe(2);

    press(close, 'ArrowLeft');
    press(close, 'ArrowLeft');
    press(close, 'ArrowLeft');
    await fixture.whenStable();
    expect(host.index()).toBe(0);
  });

  it('says a file without a preview is unavailable and downloads the consumer record', async () => {
    const window: HTMLElement = await openViewer(1);

    expect(window.textContent).toContain('Aperçu indisponible pour ce type de fichier.');
    control(window, 'Télécharger · 2,4 Mo').click();
    control(window, 'Télécharger parcours-sso.pdf').click();

    expect(host.downloads).toEqual(['a2', 'a2']);
  });

  it('shows a busy placeholder for an image without an address, then the image', async () => {
    const window: HTMLElement = await openViewer(2);

    expect(window.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(window.querySelector('img')).toBeNull();

    host.items.set([
      FILES[0],
      FILES[1],
      { ...FILES[2], src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' },
    ]);
    await fixture.whenStable();
    expect(window.querySelector('[aria-busy="true"]')).toBeNull();
    expect(window.querySelector('img')?.getAttribute('alt')).toBe('vue-semaine.png');
  });

  it('shows the unavailable panel for an image that fails to load', async () => {
    const window: HTMLElement = await openViewer();

    window.querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(window.querySelector('img')).toBeNull();
    expect(window.textContent).toContain('Aperçu indisponible pour ce type de fichier.');
  });

  it('closes on Escape, emits closed and gives the focus back to the trigger', async () => {
    const window: HTMLElement = await openViewer();

    press(control(window, 'Fermer l’aperçu'), 'Escape');
    await fixture.whenStable();

    expect(viewer()).toBeNull();
    expect(host.open()).toBe(false);
    expect(host.closings).toBe(1);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes from its close button', async () => {
    const window: HTMLElement = await openViewer();

    control(window, 'Fermer l’aperçu').click();
    await fixture.whenStable();

    expect(viewer()).toBeNull();
    expect(host.open()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('opens again when reopened before its exit animation ends', async () => {
    const window: HTMLElement = await openViewer();
    const surface: Element | null = window.firstElementChild;
    const computed: typeof globalThis.getComputedStyle =
      globalThis.getComputedStyle.bind(globalThis);
    const style: MockInstance<typeof globalThis.getComputedStyle> = vi
      .spyOn(globalThis, 'getComputedStyle')
      .mockImplementation((element: Element, pseudo?: string | null): CSSStyleDeclaration =>
        element === surface
          ? ({ animationName: 'fade-out' } as CSSStyleDeclaration)
          : computed(element, pseudo),
      );

    host.open.set(false);
    await fixture.whenStable();
    expect(surface?.getAttribute('data-state')).toBe('closed');
    host.open.set(true);
    await fixture.whenStable();
    surface?.dispatchEvent(new Event('animationend'));
    await fixture.whenStable();
    style.mockRestore();

    const reopened: HTMLElement | null = viewer();
    expect(reopened).not.toBeNull();
    expect(host.open()).toBe(true);
    expect(reopened?.firstElementChild?.getAttribute('data-state')).toBe('open');
    expect(host.closings).toBe(1);
  });

  it('closes when its list becomes empty', async () => {
    await openViewer();

    host.items.set([]);
    await fixture.whenStable();

    expect(viewer()).toBeNull();
    expect(host.open()).toBe(false);
  });
});

describe('CwAttachmentViewer labels', () => {
  it('uses the texts of provideCwAttachmentLabels', async () => {
    TestBed.configureTestingModule({
      providers: [provideCwAttachmentLabels({ preview: 'Preview:', closePreview: 'Close' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();

    expect(nameOf()).toBe('Preview: maquette-connexion.png');
    expect(control(viewer() ?? document, 'Close')).toBeTruthy();
    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
  });
});
