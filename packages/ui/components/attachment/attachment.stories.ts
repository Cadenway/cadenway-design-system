import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { CwAttachmentViewer } from './attachment-viewer/attachment-viewer.component';
import { CwAttachment } from './attachment.component';
import type { CwAttachmentViewerItem } from './attachment.types';

/**
 * Constant meta
 *
 * @description
 * Attachment, every state of its sheet in the Design System artifact, in the light and the dark
 * theme. Copy from the mockup (`App.dc.html`, attachments tab and comments).
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Attachment',
  decorators: [moduleMetadata({ imports: [CwAttachment, CwAttachmentViewer] })],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for the attachment examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Returns the light-theme story container.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme scopes.
 * @returns {HTMLElement} Container for the light theme.
 *
 * @throws {Error} When the light-theme container is missing.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Function tokenColor
 *
 * @description
 * Resolves a design token to the `rgb()` color it paints inside a scope, so an icon color can be
 * compared with the token it is meant to show.
 *
 * @param {HTMLElement} scope - Themed container the token is resolved in.
 * @param {string} token - Token name without the leading dashes, such as `jade`.
 *
 * @returns {string} Computed `rgb()` value of the token.
 */
function tokenColor(scope: HTMLElement, token: string): string {
  const probe: HTMLSpanElement = document.createElement('span');
  probe.style.color = `var(--${token})`;
  scope.append(probe);
  const color: string = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/**
 * Function colorOf
 *
 * @description
 * Reads the computed `color` of an element the story expects to exist.
 *
 * @param {Element | null} element - Element to read, typically an `ng-icon`.
 *
 * @returns {string} Computed `rgb()` color of the element.
 *
 * @throws {Error} When the element is missing.
 */
function colorOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).color;
} /** The four types as cards: image, PDF, file (icon by extension), link (domain). */
export const Types: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-2xl grid-cols-2 gap-3">
        <cw-attachment name="capture-excel.png" [fileSize]="319488" href="#capture" />
        <cw-attachment name="specs-export.pdf" [fileSize]="2516582" href="#specs" />
        <cw-attachment name="export-taches.csv" [fileSize]="49152" href="#export" />
        <cw-attachment name="PR #412 · Forcer l'UTF-8" type="link" href="https://github.com/cadenway/web/pull/412" />
      </div>`,
  }),
};

/** Upload states: progress and cancel, preview generation, error with retry and remove. */
export const UploadStates: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-3xl grid-cols-3 gap-3">
        <cw-attachment name="export-sprint-14.csv" state="uploading" [progress]="64" />
        <cw-attachment name="guide-installation.pdf" state="processing" />
        <cw-attachment name="demo-import.mp4" state="error" error="Trop volumineux (max. 50 Mo)" />
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const destructive: string = tokenColor(scope, 'destructive');
    const icons: HTMLElement[] = Array.from(
      scope.querySelectorAll<HTMLElement>('cw-attachment[data-state="error"] ng-icon'),
    );
    await expect(icons.length).toBeGreaterThan(0);
    await expect(icons.map((icon) => colorOf(icon))).toContain(destructive);
  },
};

/** Compact chips of the composer, in every type and state. */
export const Compact: Story = {
  render: () => ({
    template: `
      <div class="flex max-w-2xl flex-wrap gap-2">
        <cw-attachment size="sm" name="capture-excel.png" [fileSize]="319488" />
        <cw-attachment size="sm" name="specs-export.pdf" [fileSize]="2516582" />
        <cw-attachment size="sm" name="export-taches.csv" [fileSize]="49152" />
        <cw-attachment size="sm" name="PR #412" type="link" href="https://github.com/cadenway/web/pull/412" />
        <cw-attachment size="sm" name="export-sprint-14.csv" state="uploading" [progress]="64" />
        <cw-attachment size="sm" name="guide-installation.pdf" state="processing" />
        <cw-attachment size="sm" name="demo-import.mp4" state="error" />
      </div>`,
  }),
};

/** Thumbnails (`orientation="vertical"`): files, link, upload and error. */
export const Thumbnails: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-3">
        <cw-attachment orientation="vertical" name="maquette-calendrier.png" [fileSize]="1258291" />
        <cw-attachment orientation="vertical" name="specs-export.pdf" [fileSize]="2516582" />
        <cw-attachment orientation="vertical" name="export-taches.csv" [fileSize]="49152" />
        <cw-attachment orientation="vertical" name="PR #412 · Forcer l'UTF-8" type="link" href="https://github.com/cadenway/web/pull/412" />
        <cw-attachment orientation="vertical" name="vue-semaine.png" state="uploading" [progress]="40" />
        <cw-attachment orientation="vertical" name="demo-import.mp4" state="error" error="Trop volumineux" />
      </div>`,
  }),
};

/**
 * Thumbnails with their uploader and upload time after the size (mockup `App.dc.html`, attachments
 * of a task: « 312 Ko · Inès · 6 nov. »); a `Date` is worded in the provided locale.
 */
export const Uploader: Story = {
  render: () => ({
    props: { justNow: new Date(), yesterday: new Date(Date.now() - 86_400_000) },
    template: `
      <div class="flex flex-wrap gap-3">
        <cw-attachment orientation="vertical" name="maquette-connexion.png" [fileSize]="319488" uploadedBy="Inès" uploadedAt="6 nov." />
        <cw-attachment orientation="vertical" name="parcours-sso.pdf" [fileSize]="2516582" uploadedBy="Camille" [uploadedAt]="yesterday" />
        <cw-attachment orientation="vertical" name="captures-erreurs.zip" [fileSize]="4194304" uploadedBy="Inès" [uploadedAt]="justNow" />
        <cw-attachment class="w-72" name="specs-oidc.docx" [fileSize]="88064" uploadedBy="Hugo" uploadedAt="3 nov." />
      </div>`,
  }),
};

/**
 * Constant SCREENSHOT
 *
 * @description
 * Neutral landscape picture standing for an uploaded screenshot in the viewer stories.
 *
 * @type {string}
 */
const SCREENSHOT: string = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>" +
    "<rect width='800' height='600' fill='hsl(250 30% 75%)'/>" +
    "<rect x='250' y='130' width='300' height='340' rx='16' fill='hsl(0 0% 100%)'/>" +
    "<rect x='280' y='165' width='90' height='10' rx='5' fill='hsl(250 60% 70%)'/>" +
    "<rect x='280' y='190' width='170' height='16' rx='4' fill='hsl(240 6% 25%)'/>" +
    "<rect x='280' y='235' width='240' height='34' rx='6' fill='none' stroke='hsl(240 6% 88%)'/>" +
    "<rect x='280' y='285' width='240' height='34' rx='6' fill='none' stroke='hsl(240 6% 88%)'/>" +
    "<rect x='280' y='405' width='240' height='34' rx='6' fill='hsl(240 6% 10%)'/>" +
    '</svg>',
)}`;

/**
 * Constant FILES
 *
 * @description
 * The attachments of the mockup's task CAD-482 (`App.dc.html`, `FILES_INIT`), as viewer items.
 *
 * @type {readonly CwAttachmentViewerItem[]}
 */
const FILES: readonly CwAttachmentViewerItem[] = [
  {
    name: 'maquette-connexion.png',
    src: SCREENSHOT,
    fileSize: 319488,
    uploadedBy: 'Inès',
    uploadedAt: '6 nov.',
  },
  { name: 'parcours-sso.pdf', fileSize: 2516582, uploadedBy: 'Camille', uploadedAt: '5 nov.' },
  { name: 'captures-erreurs.zip', fileSize: 4194304, uploadedBy: 'Inès', uploadedAt: 'hier' },
  { name: 'specs-oidc.docx', fileSize: 88064, uploadedBy: 'Hugo', uploadedAt: '3 nov.' },
];

/**
 * Constant VIEWER
 *
 * @description
 * Tiles that open the viewer on their file, as the attachments of a task do. The viewer renders in
 * an overlay on the page body, outside the theme scopes, and looks the same in both themes.
 *
 * @type {string}
 */
const VIEWER: string = `
  <ul class="flex flex-wrap gap-3">
    @for (file of files; track file.name; let i = $index) {
      <li>
        <cw-attachment
          orientation="vertical"
          [name]="file.name"
          [fileSize]="file.fileSize"
          [uploadedBy]="file.uploadedBy"
          [uploadedAt]="file.uploadedAt"
          [removable]="false"
          (open)="viewer.index.set(i); viewer.open.set(true)"
        />
      </li>
    }
  </ul>
  <cw-attachment-viewer #viewer [items]="files" />`;

/**
 * Function openViewer
 *
 * @description
 * Opens the viewer from the light-theme tile of a file and returns it.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme scopes.
 * @param {string} name - Name of the file to show.
 * @returns {Promise<HTMLElement>} The open viewer.
 */
async function openViewer(canvasElement: HTMLElement, name: string): Promise<HTMLElement> {
  await userEvent.click(within(light(canvasElement)).getByRole('button', { name }));
  return within(document.body).findByRole('dialog', { name: `Aperçu : ${name}` });
}

/** Viewer on an image: header with size, uploader, time, position and download; image contained. */
export const ViewerImage: Story = {
  render: () => ({ props: { files: FILES }, template: VIEWER }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const viewer: HTMLElement = await openViewer(canvasElement, 'maquette-connexion.png');
    await expect(
      within(viewer).getByRole('img', { name: 'maquette-connexion.png' }),
    ).toBeInTheDocument();
    await expect(within(viewer).getByRole('button', { name: 'Fichier précédent' })).toBeDisabled();
  },
};

/** Viewer on a file it cannot draw: icon, name, unavailable text and « Télécharger · 2,4 Mo ». */
export const ViewerFile: Story = {
  render: () => ({ props: { files: FILES }, template: VIEWER }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const viewer: HTMLElement = await openViewer(canvasElement, 'parcours-sso.pdf');
    await expect(
      within(viewer).getByText('Aperçu indisponible pour ce type de fichier.'),
    ).toBeInTheDocument();
    await expect(
      within(viewer).getByRole('button', { name: 'Télécharger · 2,4 Mo' }),
    ).toBeInTheDocument();
  },
};

/**
 * Viewer keyboard: ArrowRight and ArrowLeft move between the files and stop at the ends, Escape
 * closes and the focus returns to the tile that opened it.
 */
export const ViewerKeyboard: Story = {
  render: () => ({ props: { files: FILES }, template: VIEWER }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const tile: HTMLElement = within(light(canvasElement)).getByRole('button', {
      name: 'captures-erreurs.zip',
    });
    const viewer: HTMLElement = await openViewer(canvasElement, 'captures-erreurs.zip');
    await waitFor(() =>
      expect(within(viewer).getByRole('button', { name: 'Fermer l’aperçu' })).toHaveFocus(),
    );

    await userEvent.keyboard('{ArrowRight}');
    await expect(within(viewer).getByText('4 / 4')).toBeInTheDocument();
    await expect(within(viewer).getByRole('button', { name: 'Fichier suivant' })).toBeDisabled();
    await userEvent.keyboard('{ArrowRight}');
    await expect(within(viewer).getByText('4 / 4')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    await expect(within(viewer).getByText('1 / 4')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull());
    await expect(tile).toHaveFocus();
  },
};

/** Keyboard: Tab reaches the name, then the actions that appear with the focus. */
export const Keyboard: Story = {
  render: () => ({
    template: `<cw-attachment class="max-w-xs" name="specs-export.pdf" [fileSize]="2516582" href="#specs" />`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string }) => HTMLElement;
    } = within(light(canvasElement));
    await userEvent.tab();
    await expect(scope.getByRole('link', { name: 'specs-export.pdf' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('link', { name: 'Télécharger specs-export.pdf' })).toHaveFocus();
    await userEvent.tab();
    await expect(scope.getByRole('button', { name: 'Retirer specs-export.pdf' })).toHaveFocus();
  },
};
