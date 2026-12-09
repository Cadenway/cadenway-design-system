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
      '# Goal\n\n## Steps\n\n### Detail\n\nFirst line\nsecond line',
    );
    expect(root.querySelector('h1')?.textContent.trim()).toBe('Goal');
    expect(root.querySelector('h2')?.textContent.trim()).toBe('Steps');
    expect(root.querySelector('h3')?.textContent.trim()).toBe('Detail');
    const paragraph: HTMLParagraphElement | null = root.querySelector('p');
    expect(paragraph?.querySelector('br')).not.toBeNull();
    expect(paragraph?.textContent).toBe('First linesecond line');
  });

  it('renders the inline marks of the Cadenway grammar without extra spaces', async () => {
    const root: HTMLElement = await render(
      'The **bold**, *italic*, __underlined__, ~~struck~~ and `code`.',
    );
    const paragraph: HTMLElement = root.querySelector('p') as HTMLElement;
    expect(paragraph.textContent).toBe('The bold, italic, underlined, struck and code.');
    expect(paragraph.querySelector('strong')?.textContent).toBe('bold');
    expect(paragraph.querySelector('em')?.textContent).toBe('italic');
    expect(paragraph.querySelector('u')?.textContent).toBe('underlined');
    expect(paragraph.querySelector('del')?.textContent).toBe('struck');
    expect(paragraph.querySelector('code')?.textContent).toBe('code');
  });

  it('reads __text__ as underline, never as bold', async () => {
    const root: HTMLElement = await render('__underlined__ and **bold**');
    expect(root.querySelectorAll('strong')).toHaveLength(1);
    expect(root.querySelector('u')?.textContent).toBe('underlined');
  });

  it('keeps safe links and drops dangerous addresses', async () => {
    const root: HTMLElement = await render(
      '[Spec](https://cadenway.fr/spec) [Trap](javascript:alert(1)) [Data](data:text/html,x) [Relative](/tasks/CAD-482)',
    );
    const links: HTMLAnchorElement[] = Array.from(root.querySelectorAll('a'));
    expect(links.map((link) => link.textContent)).toEqual(['Spec', 'Relative']);
    expect(links[0].getAttribute('href')).toBe('https://cadenway.fr/spec');
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[0].getAttribute('rel')).toBe('noopener noreferrer');
    expect(root.textContent).toContain('Trap');
    expect(root.textContent).toContain('Data');
  });

  it('never injects HTML: markup shows as text', async () => {
    const root: HTMLElement = await render(
      '<img src=x onerror="alert(1)">\n\nText <b>bold</b> & <script>x</script>',
    );
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('b')).toBeNull();
    expect(root.querySelector('script')).toBeNull();
    expect(root.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(root.textContent).toContain('<b>bold</b>');
  });

  it('decodes the entities the editor writes', async () => {
    const root: HTMLElement = await render('a &lt; b &amp;&amp; c &gt; d');
    expect(root.querySelector('p')?.textContent).toBe('a < b && c > d');
  });

  it('renders bullet, numbered and task lists', async () => {
    const root: HTMLElement = await render(
      '- one\n- two\n\n3. three\n4. four\n\n- [ ] to do\n- [x] done',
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
        ['to do', false, true],
        ['done', true, true],
      ],
    );
  });

  it('renders quotes, separators and code blocks through cw-code-block', async () => {
    const root: HTMLElement = await render('> Quote\n\n---\n\n```ts\nconst a = 1 < 2;\n```');
    expect(root.querySelector('blockquote')?.textContent.trim()).toBe('Quote');
    expect(root.querySelector('hr')).not.toBeNull();
    const code: Element | null = root.querySelector('cw-code-block');
    expect(code).not.toBeNull();
    expect(code?.textContent).toContain('const a = 1 < 2;');
  });

  it('renders mentions, read as “mention” and the name', async () => {
    const root: HTMLElement = await render(`Thanks ${ɵwriteMention('u-1', 'Karim Benali')}!`);
    const mention: Element | null = root.querySelector('[data-mention]');
    expect(mention?.textContent).toBe('mention @Karim Benali');
    expect(mention?.getAttribute('data-id')).toBe('u-1');
  });

  it('updates when the source changes', async () => {
    let root: HTMLElement = await render('Before');
    expect(root.textContent.trim()).toBe('Before');
    root = await render('After');
    expect(root.textContent.trim()).toBe('After');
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
    const boxes: (name: string) => HTMLInputElement[] = await render('- [ ] Review', false);
    const box: HTMLInputElement = boxes('Review')[0];
    expect(box.disabled).toBe(true);
    box.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([]);
    expect(fixture.componentInstance.source()).toBe('- [ ] Review');
  });

  it('enables the boxes, named by the task text, and emits the flipped source', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render(
      '- [ ] Review the **spec**\n- [x] Done',
    );
    const review: HTMLInputElement = boxes('Review the spec')[0];
    expect(review.disabled).toBe(false);
    review.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      { source: '- [x] Review the **spec**\n- [x] Done', index: 0, checked: true },
    ]);
    expect(boxes('Review the spec')[0].checked).toBe(true);

    boxes('Done')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[1]).toEqual({
      source: '- [x] Review the **spec**\n- [ ] Done',
      index: 1,
      checked: false,
    });
  });

  it('toggles a task of a nested list and leaves its parent and indentation alone', async () => {
    const source: string = '- [ ] Parent\n    - [ ] Child\n    - [x] Other\n- [ ] Next';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    boxes('Child')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      {
        source: '- [ ] Parent\n    - [x] Child\n    - [x] Other\n- [ ] Next',
        index: 1,
        checked: true,
      },
    ]);
    expect(boxes('Parent')[0].checked).toBe(false);
    expect(boxes('Child')[0].checked).toBe(true);
  });

  it('gives each task of a list mixing tasks and plain items its box, ordered or not', async () => {
    const source: string = '- Note\n- [ ] Review\n- [x] Done\n\n1. Prepare\n2. [ ] Send';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    const root: HTMLElement = fixture.nativeElement as HTMLElement;

    expect(root.querySelectorAll('input[type="checkbox"]')).toHaveLength(3);
    expect(boxes('Review')[0].checked).toBe(false);
    expect(boxes('Done')[0].checked).toBe(true);
    expect(root.querySelector('ul')?.textContent).toContain('Note');
    expect(root.querySelector('ol')?.querySelector('input[type="checkbox"]')).toBe(
      boxes('Send')[0],
    );

    boxes('Send')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toEqual([
      {
        source: '- Note\n- [ ] Review\n- [x] Done\n\n1. Prepare\n2. [x] Send',
        index: 2,
        checked: true,
      },
    ]);
    boxes('Done')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe(
      '- Note\n- [ ] Review\n- [ ] Done\n\n1. Prepare\n2. [x] Send',
    );
    expect(boxes('Send')[0].checked).toBe(true);
  });

  it('keeps the boxes of a mixed list disabled without interactiveTasks', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render('- Note\n- [x] Done', false);

    expect(boxes('Done')[0].disabled).toBe(true);
    expect(boxes('Done')[0].checked).toBe(true);
  });

  it('toggles the clicked one of several identical tasks', async () => {
    const boxes: (name: string) => HTMLInputElement[] = await render(
      '- [ ] Test\n- [ ] Test\n\n> - [ ] Test',
    );
    expect(boxes('Test')).toHaveLength(3);
    boxes('Test')[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe('- [ ] Test\n- [x] Test\n\n> - [ ] Test');
    boxes('Test')[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.source()).toBe('- [ ] Test\n- [x] Test\n\n> - [x] Test');
    expect(fixture.componentInstance.toggles.map((toggle) => toggle.index)).toEqual([1, 2]);
  });

  it('keeps CRLF line endings and skips look-alike lines in code blocks', async () => {
    const source: string =
      '```\r\n- [ ] Not a task\r\n```\r\n\r\n- [ ] A task\r\n- [X] Finished\r\n';
    const boxes: (name: string) => HTMLInputElement[] = await render(source);
    boxes('A task')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[0].source).toBe(
      '```\r\n- [ ] Not a task\r\n```\r\n\r\n- [x] A task\r\n- [X] Finished\r\n',
    );
    boxes('Finished')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles[1]).toEqual({
      source: '```\r\n- [ ] Not a task\r\n```\r\n\r\n- [x] A task\r\n- [ ] Finished\r\n',
      index: 1,
      checked: false,
    });
  });

  it('shows the source it is given: a refused change leaves the box as it was', async () => {
    fixture.componentInstance.accept.set(false);
    const boxes: (name: string) => HTMLInputElement[] = await render('- [ ] Review');
    boxes('Review')[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.toggles).toHaveLength(1);
    expect(boxes('Review')[0].checked).toBe(false);

    fixture.componentInstance.source.set(fixture.componentInstance.toggles[0].source);
    await fixture.whenStable();
    expect(boxes('Review')[0].checked).toBe(true);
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
