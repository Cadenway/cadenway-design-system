import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { CwTableBody } from './table-body/table-body.directive';
import { CwTableCaption } from './table-caption/table-caption.directive';
import { CwTableCell } from './table-cell/table-cell.directive';
import { CwTableContainer } from './table-container/table-container.component';
import { CwTableEmpty } from './table-empty/table-empty.directive';
import { CwTableFooter } from './table-footer/table-footer.directive';
import { CwTableHead } from './table-head/table-head.directive';
import { CwTableHeader } from './table-header/table-header.directive';
import { CwTableRow } from './table-row/table-row.directive';
import { CwTable } from './table.directive';

/**
 * Class Host
 * @class Host
 *
 * @description
 * Test host with a captioned storage table and a second table showing an empty state.
 */
@Component({
  imports: [
    CwTable,
    CwTableBody,
    CwTableCaption,
    CwTableCell,
    CwTableContainer,
    CwTableEmpty,
    CwTableFooter,
    CwTableHead,
    CwTableHeader,
    CwTableRow,
  ],
  template: `
    <cw-table-container>
      <table cwTable size="sm">
        <caption cwTableCaption>
          Storage by space, as of Nov 12
        </caption>
        <thead cwTableHeader>
          <tr cwTableRow>
            <th cwTableHead>Space</th>
            <th cwTableHead align="end">Attachments</th>
          </tr>
        </thead>
        <tbody cwTableBody>
          <tr cwTableRow>
            <th cwTableHead scope="row">Product</th>
            <td cwTableCell align="end">1.2 GB</td>
          </tr>
        </tbody>
        <tfoot cwTableFooter>
          <tr cwTableRow>
            <td cwTableCell>Total</td>
            <td cwTableCell align="end">1.2 GB</td>
          </tr>
        </tfoot>
      </table>
    </cw-table-container>
    <table cwTable aria-label="Time spent, week 47">
      <tbody cwTableBody>
        <tr cwTableRow>
          <td cwTableEmpty colspan="3">No time logged this week.</td>
        </tr>
      </tbody>
    </table>
  `,
})
class Host {}

describe('CwTable', () => {
  let host: HTMLElement;

  beforeEach(() => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    host = fixture.nativeElement as HTMLElement;
  });

  /**
   * Function headerNamed
   *
   * @description
   * Finds a table header in the fixture by its trimmed visible text.
   *
   * @param {string} name - Exact header text to match.
   *
   * @returns {HTMLTableCellElement} First matching header cell.
   *
   * @throws {Error} When no header has the requested name.
   */
  function headerNamed(name: string): HTMLTableCellElement {
    const found: HTMLTableCellElement | undefined = Array.from(host.querySelectorAll('th')).find(
      (element) => element.textContent.trim() === name,
    );
    if (!found) throw new Error(`No header named ${name}`);
    return found;
  }

  it('keeps the native table semantics and exposes its size', () => {
    const table: HTMLTableElement | null = host.querySelector('table');

    expect(table?.caption?.textContent.trim()).toBe('Storage by space, as of Nov 12');
    expect(table?.tHead?.rows).toHaveLength(1);
    expect(table?.tFoot?.rows).toHaveLength(1);
    expect(table?.dataset['size']).toBe('sm');
  });

  it('scopes headers to their column unless another scope is given', () => {
    expect(headerNamed('Space').getAttribute('scope')).toBe('col');
    expect(headerNamed('Attachments').getAttribute('scope')).toBe('col');
    expect(headerNamed('Product').getAttribute('scope')).toBe('row');
  });

  it('keeps the container out of the tab order while the table fits', () => {
    expect(host.querySelector('cw-table-container')?.hasAttribute('tabindex')).toBe(false);
  });

  it('spans the empty state over the columns', () => {
    const empty: HTMLTableCellElement | undefined = Array.from(host.querySelectorAll('td')).find(
      (cell) => cell.textContent.trim() === 'No time logged this week.',
    );
    expect(empty?.colSpan).toBe(3);
  });
});

/**
 * Class ContainerHost
 * @class ContainerHost
 *
 * @description
 * Test host with a single scrolling frame around a small table.
 */
@Component({
  imports: [CwTable, CwTableBody, CwTableCell, CwTableContainer, CwTableRow],
  template: `
    <cw-table-container>
      <table cwTable aria-label="Releases">
        <tbody cwTableBody>
          <tr cwTableRow>
            <td cwTableCell>1.4.0</td>
          </tr>
        </tbody>
      </table>
    </cw-table-container>
  `,
})
class ContainerHost {}

describe('CwTableContainer tab stop', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Function renderFrame
   *
   * @description
   * Renders the container host and returns its scrolling frame once stable.
   *
   * @returns {Promise<HTMLElement>} The `cw-table-container` element.
   *
   * @throws {Error} When the frame is missing.
   */
  async function renderFrame(): Promise<HTMLElement> {
    const fixture: ComponentFixture<ContainerHost> = TestBed.createComponent(ContainerHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const frame: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      'cw-table-container',
    );
    if (!frame) throw new Error('Table container missing');
    return frame;
  }

  it('is focusable in server rendering, before any measurement', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const frame: HTMLElement = await renderFrame();

    expect(frame.getAttribute('tabindex')).toBe('0');
  });

  it('leaves the tab order once measured as fitting', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(320);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    const frame: HTMLElement = await renderFrame();

    expect(frame.hasAttribute('tabindex')).toBe(false);
  });

  it('stays focusable once measured as overflowing', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(640);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    const frame: HTMLElement = await renderFrame();

    expect(frame.getAttribute('tabindex')).toBe('0');
  });
});
