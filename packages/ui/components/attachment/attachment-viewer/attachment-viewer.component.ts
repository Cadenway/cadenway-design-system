import { _IdGenerator } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
  ViewContainerRef,
  type InputSignal,
  type ModelSignal,
  type OutputEmitterRef,
  type Signal,
  type TemplateRef,
  type WritableSignal,
} from '@angular/core';
import { ɵformatFileSizeIn, ɵLOCALE, ɵModalOverlay } from '@cadenway/ui/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  phosphorCaretLeftBold,
  phosphorCaretRightBold,
  phosphorDownloadSimpleBold,
  phosphorFileBold,
  phosphorFileCsvBold,
  phosphorFileImageBold,
  phosphorFilePdfBold,
  phosphorFileZipBold,
  phosphorLinkSimpleBold,
  phosphorXBold,
} from '@ng-icons/phosphor-icons/bold';

import { ATTACHMENT_LABELS } from '../attachment-labels.token';
import { CW_ATTACHMENT_LABELS } from '../attachment.constants';
import { attachmentMeta, detectType, typeIcon, uploadDetails } from '../attachment.format';
import type {
  CwAttachmentLabels,
  CwAttachmentProvidedLabels,
  CwAttachmentType,
  CwAttachmentViewerItem,
} from '../attachment.types';

/**
 * Constant PANE
 *
 * @description
 * The pane fills the overlay container (`100%`, not `100vw`, which would include the scrollbar the
 * CDK scroll block keeps) and hides the backdrop the dark surface replaces.
 *
 * @type {{ readonly width: string; readonly height: string; readonly maxWidth: string; readonly hideBackdrop: true }}
 */
const PANE: {
  readonly width: string;
  readonly height: string;
  readonly maxWidth: string;
  readonly hideBackdrop: true;
} = { width: '100%', height: '100%', maxWidth: '100%', hideBackdrop: true };

/**
 * Component CwAttachmentViewer
 *
 * @description
 * A dark full-screen viewer that shows the files of an attachment list one at a time (mockup
 * `App.dc.html`, attachment preview). It renders in a CDK Dialog overlay only while `open` and
 * `items` is not empty: `role="dialog"`, modal, named “Preview: <name>”, focus moved inside and
 * trapped, page scroll blocked, the rest of the page hidden from assistive technologies, focus
 * returned on close to the element focused before it opened (the tile that opened it).
 *
 * The header shows the type icon, the name, the size with the uploader and upload time (or the
 * type), the position “2 / 4”, Download and Close preview. The body shows the image of an
 * `image` item from its `src` (`alt` = its name, contained in the frame), a loading placeholder
 * while an image has no `src` yet, and for any other file or an image that fails to load its icon,
 * name, “Preview not available for this file type.” and “Download · <size>”.
 *
 * Previous file and Next file (also ArrowLeft and ArrowRight) move `index` within the
 * list and are disabled at its ends; focus left on a button that becomes disabled moves to the
 * other one. Escape and the close button set `open` to false; `closed` emits once the fade-out
 * ends. `download` emits the shown item from both download actions; with an item `href` they are
 * also links with the `download` attribute. No network call.
 *
 * The surface is the mockup's dark layer (`bg-[#08090b]/90 text-white`, the dark `canvas` at
 * 90 %): the panel scopes the dark theme (`data-theme="dark"`) and draws `bg-canvas/90`, so the
 * value comes from the tokens rather than a hex or pure black. It stays dark in both themes, so
 * its texts and focus rings are white over it, as in the mockup (the amethyst ring of the light
 * theme reads poorly on it). It fades in and out, not under reduced motion.
 */
@Component({
  selector: 'cw-attachment-viewer',
  imports: [NgIcon],
  providers: [
    provideIcons({
      phosphorCaretLeftBold,
      phosphorCaretRightBold,
      phosphorDownloadSimpleBold,
      phosphorFileBold,
      phosphorFileCsvBold,
      phosphorFileImageBold,
      phosphorFilePdfBold,
      phosphorFileZipBold,
      phosphorLinkSimpleBold,
      phosphorXBold,
    }),
    ɵModalOverlay,
  ],
  templateUrl: './attachment-viewer.component.html',
})
export class CwAttachmentViewer<T extends CwAttachmentViewerItem = CwAttachmentViewerItem> {
  // #region Properties
  /**
   * Property open
   * @readonly
   *
   * @description
   * Whether the viewer is shown; set to false by Escape and the close button.
   *
   * @type {ModelSignal<boolean>}
   */
  public readonly open: ModelSignal<boolean> = model(false);

  /**
   * Property items
   * @readonly
   *
   * @description
   * The files, in the list's order. The viewer does not open while it is empty, and closes when it
   * becomes empty.
   *
   * @type {InputSignal<readonly T[]>}
   */
  public readonly items: InputSignal<readonly T[]> = input<readonly T[]>([]);

  /**
   * Property index
   * @readonly
   *
   * @description
   * Position of the shown file in `items`, from zero; read clamped to the list, and moved by the
   * previous and next actions.
   *
   * @type {ModelSignal<number>}
   */
  public readonly index: ModelSignal<number> = model(0);

  /**
   * Property labels
   * @readonly
   *
   * @description
   * Overrides for the provided labels.
   *
   * @type {InputSignal<Partial<CwAttachmentLabels>>}
   */
  public readonly labels: InputSignal<Partial<CwAttachmentLabels>> = input<
    Partial<CwAttachmentLabels>
  >({});

  /**
   * Property download
   * @readonly
   *
   * @description
   * Emits the shown item when one of its download actions is used.
   *
   * @type {OutputEmitterRef<T>}
   */
  public readonly download: OutputEmitterRef<T> = output<T>();

  /**
   * Property closed
   * @readonly
   *
   * @description
   * Emits once the viewer has closed and its fade-out has ended.
   *
   * @type {OutputEmitterRef<void>}
   */
  public readonly closed: OutputEmitterRef<void> = output();

  /**
   * Property labelId
   * @readonly
   *
   * @description
   * Identifier of the hidden text that names the dialog.
   *
   * @type {string}
   */
  protected readonly labelId: string = inject(_IdGenerator).getId('cw-attachment-viewer-label-');

  /**
   * Property state
   * @readonly
   *
   * @description
   * Fade state of the surface: `closed` plays the fade-out before the overlay goes.
   *
   * @type {WritableSignal<'open' | 'closed'>}
   */
  protected readonly state: WritableSignal<'open' | 'closed'> = signal<'open' | 'closed'>('open');

  /**
   * Property providedLabels
   * @readonly
   *
   * @description
   * Texts inherited from the nearest labels provider.
   *
   * @type {CwAttachmentProvidedLabels}
   */
  private readonly providedLabels: CwAttachmentProvidedLabels = inject(ATTACHMENT_LABELS);

  /**
   * Property text
   * @readonly
   *
   * @description
   * Provided labels with the caller's overrides.
   *
   * @type {Signal<Required<CwAttachmentProvidedLabels>>}
   */
  protected readonly text: Signal<Required<CwAttachmentProvidedLabels>> = computed(() => ({
    ...CW_ATTACHMENT_LABELS,
    ...this.providedLabels,
    ...this.labels(),
  }));

  /**
   * Property position
   * @readonly
   *
   * @description
   * `index` clamped to the list.
   *
   * @type {Signal<number>}
   */
  protected readonly position: Signal<number> = computed(() => {
    const last: number = this.items().length - 1;
    return Math.max(0, Math.min(last, Math.trunc(this.index()) || 0));
  });

  /**
   * Property current
   * @readonly
   *
   * @description
   * The shown item, or null while the list is empty.
   *
   * @type {Signal<T | null>}
   */
  protected readonly current: Signal<T | null> = computed(
    () => this.items()[this.position()] ?? null,
  );

  /**
   * Property kind
   * @readonly
   *
   * @description
   * Explicit or detected media type of the shown item.
   *
   * @type {Signal<CwAttachmentType>}
   */
  protected readonly kind: Signal<CwAttachmentType> = computed(() => {
    const item: T | null = this.current();
    if (!item) return 'file';
    return item.type ?? detectType(item.name, item.mimeType ?? '', item.href ?? '');
  });

  /**
   * Property icon
   * @readonly
   *
   * @description
   * Icon of the shown item's type.
   *
   * @type {Signal<string>}
   */
  protected readonly icon: Signal<string> = computed(() =>
    typeIcon(this.kind(), this.current()?.name ?? ''),
  );

  /**
   * Property sizeText
   * @readonly
   *
   * @description
   * Formatted size of the shown item, or an empty string.
   *
   * @type {Signal<string>}
   */
  protected readonly sizeText: Signal<string> = computed(() => {
    const bytes: number | null | undefined = this.current()?.fileSize;
    return bytes === null || bytes === undefined ? '' : ɵformatFileSizeIn(bytes, this.locale);
  });

  /**
   * Property meta
   * @readonly
   *
   * @description
   * Second line of the header, worded as the tile's (“2.4 MB · Inès · yesterday”).
   *
   * @type {Signal<string>}
   */
  protected readonly meta: Signal<string> = computed(() => {
    const item: T | null = this.current();
    if (!item) return '';
    return attachmentMeta(
      this.kind(),
      item.name,
      item.href ?? '',
      this.sizeText(),
      uploadDetails(
        item.uploadedBy ?? '',
        item.uploadedAt ?? null,
        this.text().justNow,
        this.locale,
      ),
      this.text(),
    );
  });

  /**
   * Property imageSrc
   * @readonly
   *
   * @description
   * Address of the shown image, or an empty string for another file or an image without one.
   *
   * @type {Signal<string>}
   */
  protected readonly imageSrc: Signal<string> = computed(() =>
    this.kind() === 'image' ? (this.current()?.src ?? '') : '',
  );

  /**
   * Property failedSrc
   * @readonly
   *
   * @description
   * Address of the last image that failed to load, shown as unavailable while it stays the same.
   *
   * @type {WritableSignal<string | null>}
   */
  protected readonly failedSrc: WritableSignal<string | null> = signal<string | null>(null);

  /**
   * Property showsImage
   * @readonly
   *
   * @description
   * Whether the body draws the shown image.
   *
   * @type {Signal<boolean>}
   */
  protected readonly showsImage: Signal<boolean> = computed(
    () => this.imageSrc() !== '' && this.imageSrc() !== this.failedSrc(),
  );

  /**
   * Property loading
   * @readonly
   *
   * @description
   * Whether the shown item is an image whose address is not provided yet.
   *
   * @type {Signal<boolean>}
   */
  protected readonly loading: Signal<boolean> = computed(
    () => this.kind() === 'image' && !this.current()?.src,
  );

  /**
   * Property hasPrevious
   * @readonly
   *
   * @description
   * Whether a file precedes the shown one.
   *
   * @type {Signal<boolean>}
   */
  protected readonly hasPrevious: Signal<boolean> = computed(() => this.position() > 0);

  /**
   * Property hasNext
   * @readonly
   *
   * @description
   * Whether a file follows the shown one.
   *
   * @type {Signal<boolean>}
   */
  protected readonly hasNext: Signal<boolean> = computed(
    () => this.position() < this.items().length - 1,
  );

  /**
   * Property locale
   * @readonly
   *
   * @description
   * Locale of the sizes and upload times, given by `provideCwLocale` (`en-US` by default).
   *
   * @type {string}
   */
  private readonly locale: string = inject(ɵLOCALE);

  /**
   * Property template
   * @readonly
   *
   * @description
   * Template attached to the modal overlay.
   *
   * @type {Signal<TemplateRef<unknown>>}
   */
  private readonly template: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('panel');

  /**
   * Property viewContainerRef
   * @readonly
   *
   * @description
   * Container used to attach the overlay.
   *
   * @type {ViewContainerRef}
   */
  private readonly viewContainerRef: ViewContainerRef = inject(ViewContainerRef);

  /**
   * Property overlay
   * @readonly
   *
   * @description
   * Modal overlay hosting the viewer.
   *
   * @type {ɵModalOverlay}
   */
  private readonly overlay: ɵModalOverlay = inject(ɵModalOverlay);

  /**
   * Property injector
   * @readonly
   *
   * @description
   * Injector used to move the focus after a step has rendered.
   *
   * @type {Injector}
   */
  private readonly injector: Injector = inject(Injector);

  /**
   * Property document
   * @readonly
   *
   * @description
   * Document whose focused element a step keeps on an enabled button.
   *
   * @type {Document}
   */
  private readonly document: Document = inject(DOCUMENT);

  /**
   * Property focusOrigin
   *
   * @description
   * Input that closed the viewer, given to the CDK focus restoration.
   *
   * @type {'keyboard' | 'mouse' | undefined}
   */
  private focusOrigin: 'keyboard' | 'mouse' | undefined = undefined;
  // #endregion

  // #region Constructor
  /**
   * Constructor
   * @constructor
   *
   * @description
   * Attaches the overlay while open with files, and closes the viewer when its list empties.
   */
  public constructor() {
    effect(() => {
      const open: boolean = this.open();
      const empty: boolean = this.items().length === 0;
      untracked(() => {
        if (open && empty && this.overlay.attached) this.open.set(false);
        else if (open && !empty) this.attach();
        else this.detach();
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.overlay.dispose();
    });
  }
  // #endregion

  // #region Methods
  /**
   * Method step
   *
   * @description
   * Shows the previous or next file, staying within the list. When the focused button becomes
   * disabled at an end of the list, the focus moves to the other one rather than to the page.
   *
   * @param {number} delta - -1 for the previous file, 1 for the next one.
   */
  protected step(delta: number): void {
    const target: number = this.position() + delta;
    if (target < 0 || target >= this.items().length) return;
    const focused: Element | null = this.document.activeElement;
    this.index.set(target);
    afterNextRender(
      () => {
        if (!(focused instanceof HTMLButtonElement) || !focused.disabled) return;
        this.overlay.panel?.querySelector<HTMLButtonElement>('[data-step]:not(:disabled)')?.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * Method close
   *
   * @description
   * Closes the viewer from its close button.
   *
   * @param {MouseEvent} event - Click on the close button; a keyboard activation has no pointer.
   */
  protected close(event: MouseEvent): void {
    this.focusOrigin = event.detail === 0 ? 'keyboard' : 'mouse';
    this.open.set(false);
  }

  /**
   * Method downloaded
   *
   * @description
   * Emits the shown item from a download action.
   *
   * @param {T} item - Item whose download was asked.
   */
  protected downloaded(item: T): void {
    this.download.emit(item);
  }

  /**
   * Method imageFailed
   *
   * @description
   * Shows the unavailable panel for an image that failed to load.
   *
   * @param {string} src - Address that failed.
   */
  protected imageFailed(src: string): void {
    this.failedSrc.set(src);
  }

  /**
   * Method attach
   *
   * @description
   * Attaches the modal overlay, focusing the close button first.
   */
  private attach(): void {
    if (this.overlay.attached) return;
    this.state.set('open');
    this.focusOrigin = undefined;
    this.overlay.attach({
      role: 'dialog',
      template: this.template(),
      viewContainerRef: this.viewContainerRef,
      labelledBy: this.labelId,
      describedBy: null,
      autoFocus: '[data-close]',
      restoreFocus: null,
      ...PANE,
      onKeydown: (event: KeyboardEvent) => {
        this.onKeydown(event);
      },
      onBackdropClick: () => {
        // The surface covers the hidden backdrop: no click reaches it.
      },
      onExternalClose: () => {
        this.open.set(false);
        this.closed.emit();
      },
    });
  }

  /**
   * Method detach
   *
   * @description
   * Fades the surface out, then detaches the overlay and emits `closed`; opens it again when
   * `open` turned true meanwhile (as `cw-sheet` does).
   */
  private detach(): void {
    if (!this.overlay.attached) return;
    this.state.set('closed');
    this.overlay.detach(() => {
      this.closed.emit();
      // Reopened during the exit animation: `open` is true again, but the effect ran while the
      // closing overlay was still attached, so `attach` did nothing then.
      if (this.open() && this.items().length > 0) this.attach();
    }, this.focusOrigin);
  }

  /**
   * Method onKeydown
   *
   * @description
   * Escape closes the viewer, ArrowLeft and ArrowRight move between the files (mockup script
   * `attKey`), unless another handler or an inner popup took the key.
   *
   * @param {KeyboardEvent} event - Keyboard event received by the modal overlay.
   */
  private onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      if (this.overlay.escapeBelongsElsewhere(event)) return;
      event.preventDefault();
      this.focusOrigin = 'keyboard';
      this.open.set(false);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (event.defaultPrevented) return;
      event.preventDefault();
      this.step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
  // #endregion
}
