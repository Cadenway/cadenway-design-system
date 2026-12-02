import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { ɵwriteMention } from '@cadenway/ui/core';

import { provideCwMarkdownLabels } from './markdown.providers';
import { CwMarkdown } from './markdown.component';
import type { CwMarkdownTaskToggle } from './markdown.types';

/**
 * Component Host
 *
 * @description
 * Supplies Markdown source to the renderer under test.
 */
@Component({
  imports: [CwMarkdown],
  template: `<cw-markdown [source]="source()" />`,
})
class Host {
  // #region Properties
  /**
   * Property source
   * @readonly
   *
   * @description
   * Markdown source rendered in the test.
   *
   * @type {WritableSignal<string>}
   */
  public readonly source: WritableSignal<string> = signal('');
  // #endregion
}

describe('CwMarkdown', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;

  /**
   * Function render
   *
   * @description
   * Renders source and returns the Markdown root.
   *
   * @param {string} source - Markdown source to render.
   *
   * @returns {Promise<HTMLElement>} Rendered Markdown root after the fixture stabilizes.
   */
  async function render(source: string): Promise<HTMLElement> {
    fixture.componentInstance.source.set(source);
    await fixture.whenStable();
    const root: HTMLElement | null = host.querySelector<HTMLElement>('cw-markdown');
    if (!root) throw new Error('cw-markdown missing');
    return root;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
  });

  it('renders headings, paragraphs and line breaks', async () => {
    const root: HTMLElement = await render(
      '# Objectif\n\n## Étapes\n\n### Détail\n\nPremière ligne\nseconde ligne',
    );
    expect(root.querySelector('h1')?.textContent.trim()).toBe('Objectif');
    expect(root.querySelector('h2')?.textContent.trim()).toBe('Étapes');
    expect(root.querySelector('h3')?.textContent.trim()).toBe('Détail');
    const paragraph: HTMLParagraphElement | null = root.querySelector('p');
    expect(paragraph?.querySelector('br')).not.toBeNull();
    expect(paragraph?.textContent).toBe('Première ligneseconde ligne');
  });

  it('renders the inline marks of the Cadenway grammar without extra spaces', async () => {
    const root: HTMLElement = await render(
      'Le **gras**, *italique*, __souligné__, ~~barré~~ et `code`.',
    );
    const paragraph: HTMLElement = root.querySelector('p') as HTMLElement;
    expect(paragraph.textContent).toBe('Le gras, italique, souligné, barré et code.');
    expect(paragraph.querySelector('strong')?.textContent).toBe('gras');
    expect(paragraph.querySelector('em')?.textContent).toBe('italique');
    expect(paragraph.querySelector('u')?.textContent).toBe('souligné');
    expect(paragraph.querySelector('del')?.textContent).toBe('barré');
    expect(paragraph.querySelector('code')?.textContent).toBe('code');
  });

  it('reads __text__ as underline, never as bold', async () => {
    const root: HTMLElement = await render('__souligné__ et **gras**');
    expect(root.querySelectorAll('strong')).toHaveLength(1);
    expect(root.querySelector('u')?.textContent).toBe('souligné');
  });

  it('keeps safe links and drops dangerous addresses', async () => {
    const root: HTMLElement = await render(
      '[Spec](https://cadenway.fr/spec) [Piège](javascript:alert(1)) [Données](data:text/html,x) [Relatif](/taches/CAD-482)',
    );
    const links: HTMLAnchorElement[] = Array.from(root.querySelectorAll('a'));
    expect(links.map((link) => link.textContent)).toEqual(['Spec', 'Relatif']);
    expect(links[0].getAttribute('href')).toBe('https://cadenway.fr/spec');
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[0].getAttribute('rel')).toBe('noopener noreferrer');
    expect(root.textContent).toContain('Piège');
    expect(root.textContent).toContain('Données');
  });

  it('never injects HTML: markup shows as text', async () => {
    const root: HTMLElement = await render(
      '<img src=x onerror="alert(1)">\n\nTexte <b>gras</b> & <script>x</script>',
    );
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('b')).toBeNull();
    expect(root.querySelector('script')).toBeNull();
    expect(root.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(root.textContent).toContain('<b>gras</b>');
  });

  it('decodes the entities the editor writes', async () => {
    const root: HTMLElement = await render('a &lt; b &amp;&amp; c &gt; d');
    expect(root.querySelector('p')?.textContent).toBe('a < b && c > d');
  });

  it('renders bullet, numbered and task lists', async () => {
    const root: HTMLElement = await render(
      '- un\n- deux\n\n3. trois\n4. quatre\n\n- [ ] à faire\n- [x] fait',
    );
    const lists: NodeListOf<Element> = root.querySelectorAll('ul, ol');
    expect(lists).toHaveLength(3);
    expect(lists[0].tagName).toBe('UL');
    expect(lists[0].querySelectorAll('li')).toHaveLength(2);
    expect(lists[1].tagName).toBe('OL');
    expect(lists[1].getAttribute('start')).toBe('3');

    const boxes: HTMLInputElement[] = Array.from(
      lists[2].querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    expect(boxes.map((box) => [box.getAttribute('aria-label'), box.checked, box.disabled])).toEqual(
      [
        ['à faire', false, true],
        ['fait', true, true],
      ],
    );
  });

  it('renders quotes, separators and code blocks through cw-code-block', async () => {
    const root: HTMLElement = await render('> Citation\n\n---\n\n```ts\nconst a = 1 < 2;\n```');
    expect(root.querySelector('blockquote')?.textContent.trim()).toBe('Citation');
    expect(root.querySelector('hr')).not.toBeNull();
    const code: Element | null = root.querySelector('cw-code-block');
    expect(code).not.toBeNull();
    expect(code?.textContent).toContain('const a = 1 < 2;');
  });

  it('renders mentions, read as « mention » and the name', async () => {
    const root: HTMLElement = await render(`Merci ${ɵwriteMention('u-1', 'Karim Benali')} !`);
    const mention: Element | null = root.querySelector('[data-mention]');
    expect(mention?.textContent).toBe('mention @Karim Benali');
    expect(mention?.getAttribute('data-id')).toBe('u-1');
  });

  it('updates when the source changes', async () => {
    let root: HTMLElement = await render('Avant');
    expect(root.textContent.trim()).toBe('Avant');
    root = await render('Après');
    expect(root.textContent.trim()).toBe('Après');
  });
});

/**
 * Component TaskHost
 *
 * @description
 * Renders Markdown with clickable tasks and records what `taskToggle` emits, passing the new source
 * back only when `accept` is on, as a consumer saving the change would.
 */
@Component({
  imports: [CwMarkdown],
  template: `<cw-markdown
    [source]="source()"
    [interactiveTasks]="interactive()"
    (taskToggle)="onToggle($event)"
  />`,
})
class TaskHost {
  // #region Properties
  /**
   * Property source
   * @readonly
   *
   * @description
   * Markdown source rendered in the test.
   *
   * @type {WritableSignal<string>}
   */
  public readonly source: WritableSignal<string> = signal('');

  /**
   * Property interactive
   * @readonly
   *
   * @description
   * Value bound to `interactiveTasks`.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly interactive: WritableSignal<boolean> = signal(true);

  /**
   * Property accept
   * @readonly
   *
   * @description
   * Whether an emitted source is passed back as `source`.
   *
   * @type {WritableSignal<boolean>}
   */
  public readonly accept: WritableSignal<boolean> = signal(true);

  /**
   * Property toggles
   * @readonly
   *
   * @description
   * Every `taskToggle` emission, in order.
   *
   * @type {CwMarkdownTaskToggle[]}
   */
  public readonly toggles: CwMarkdownTaskToggle[] = [];
  // #endregion

  // #region Methods
  /**
   * Method onToggle
   *
   * @description
   * Records an emission and saves its source when `accept` is on.
   *
   * @param {CwMarkdownTaskToggle} toggle - The emitted change.
   */
  public onToggle(toggle: CwMarkdownTaskToggle): void {
    this.toggles.push(toggle);
    if (this.accept()) this.source.set(toggle.source);
  }
  // #endregion
}

describe('CwMarkdown interactive tasks', () => {
  let fixture: ComponentFixture<TaskHost>;

  /**
   * Function render
   *
   * @description
   * Renders a source with the given interactivity and returns its task boxes by accessible name.
   *
   * @param {string} source - Markdown source to render.
   * @param {boolean} interactive - Value of `interactiveTasks`.
   *
   * @returns {Promise<(name: string) => HTMLInputElement[]>} Lookup of the checkboxes named `name`.
   */
  async function render(
    source: string,
    interactive: boolean = true,
  ): Promise<(name: string) => HTMLInputElement[]> {
    fixture.componentInstance.source.set(source);
    fixture.componentInstance.interactive.set(interactive);
    await fixture.whenStable();
    return (name: string) =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
          'input[type="checkbox"]',
        ),
      ).filter((box) => box.getAttribute('aria-label') === name);
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(TaskHost);
    fixture.autoDetectChanges();
  });

  it('keeps the boxes disabled and silent by default', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render('- [ ] Relire', false);
    const box: HTMLInputElement = boxes('Relire')[0];
    expect(box.disabled).toBe(true);
    box.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([]);
    expect(fixture.componentInstance.source()).toBe('- [ ] Relire');
  });

  it('enables the boxes, named by the task text, and emits the flipped source', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render(
      '- [ ] Relire la **spec**\n- [x] Fait',
    );
    const review: HTMLInputElement = boxes('Relire la spec')[0];
    expect(review.disabled).toBe(false);
    review.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      { source: '- [x] Relire la **spec**\n- [x] Fait', index: 0, checked: true },
    ]);
    expect(boxes('Relire la spec')[0].checked).toBe(true);

    boxes('Fait')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[1]).toEqual({
      source: '- [x] Relire la **spec**\n- [ ] Fait',
      index: 1,
      checked: false,
    });
  });

  it('toggles a task of a nested list and leaves its parent and indentation alone', async () => {
    const source: string = '- [ ] Parent\n    - [ ] Enfant\n    - [x] Autre\n- [ ] Suivant';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    boxes('Enfant')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      {
        source: '- [ ] Parent\n    - [x] Enfant\n    - [x] Autre\n- [ ] Suivant',
        index: 1,
        checked: true,
      },
    ]);
    expect(boxes('Parent')[0].checked).toBe(false);
    expect(boxes('Enfant')[0].checked).toBe(true);
  });

  it('gives each task of a list mixing tasks and plain items its box, ordered or not', async () => {
    const source: string = '- Note\n- [ ] Relire\n- [x] Fait\n\n1. Préparer\n2. [ ] Envoyer';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    const root: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(root.querySelectorAll('input[type="checkbox"]')).toHaveLength(3);
    expect(boxes('Relire')[0].checked).toBe(false);
    expect(boxes('Fait')[0].checked).toBe(true);
    expect(root.querySelector('ul')?.textContent).toContain('Note');
    expect(root.querySelector('ol')?.querySelector('input[type="checkbox"]')).toBe(
      boxes('Envoyer')[0],
    );

    boxes('Envoyer')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      {
        source: '- Note\n- [ ] Relire\n- [x] Fait\n\n1. Préparer\n2. [x] Envoyer',
        index: 2,
        checked: true,
      },
    ]);
    boxes('Fait')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe(
      '- Note\n- [ ] Relire\n- [ ] Fait\n\n1. Préparer\n2. [x] Envoyer',
    );
    expect(boxes('Envoyer')[0].checked).toBe(true);
  });

  it('keeps the boxes of a mixed list disabled without interactiveTasks', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render('- Note\n- [x] Fait', false);

    expect(boxes('Fait')[0].disabled).toBe(true);
    expect(boxes('Fait')[0].checked).toBe(true);
  });

  it('toggles the clicked one of several identical tasks', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render(
      '- [ ] Tester\n- [ ] Tester\n\n> - [ ] Tester',
    );
    expect(boxes('Tester')).toHaveLength(3);
    boxes('Tester')[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe('- [ ] Tester\n- [x] Tester\n\n> - [ ] Tester');
    boxes('Tester')[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe('- [ ] Tester\n- [x] Tester\n\n> - [x] Tester');
    expect(fixture.componentInstance.toggles.map((toggle) => toggle.index)).toEqual([1, 2]);
  });

  it('keeps CRLF line endings and skips look-alike lines in code blocks', async () => {
    const source: string =
      '```\r\n- [ ] Pas une tâche\r\n```\r\n\r\n- [ ] Une tâche\r\n- [X] Finie\r\n';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    boxes('Une tâche')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[0].source).toBe(
      '```\r\n- [ ] Pas une tâche\r\n```\r\n\r\n- [x] Une tâche\r\n- [X] Finie\r\n',
    );
    boxes('Finie')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[1]).toEqual({
      source: '```\r\n- [ ] Pas une tâche\r\n```\r\n\r\n- [x] Une tâche\r\n- [ ] Finie\r\n',
      index: 1,
      checked: false,
    });
  });

  it('shows the source it is given: a refused change leaves the box as it was', async () => {
    fixture.componentInstance.accept.set(false);
    const boxes: (name: string) => HTMLInputElement[] = await render('- [ ] Relire');
    boxes('Relire')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toHaveLength(1);
    expect(boxes('Relire')[0].checked).toBe(false);

    fixture.componentInstance.source.set(fixture.componentInstance.toggles[0].source);
    await fixture.whenStable();
    expect(boxes('Relire')[0].checked).toBe(true);
  });
});

describe('provideCwMarkdownLabels', () => {
  it('renders provided text', () => {
    TestBed.configureTestingModule({
      providers: [provideCwMarkdownLabels({ mention: 'mentioned' })],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.componentInstance.source.set('@[Karim Benali](u-1)');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('mentioned @Karim Benali');
  });
});
