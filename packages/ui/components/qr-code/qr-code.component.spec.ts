import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { CwQrCode } from './qr-code.component';
import { provideCwQrCodeLabels } from './qr-code.providers';
import type { CwQrCodeErrorCorrection } from './qr-code.types';

/**
 * Function image
 *
 * @description
 * Finds the QR code image by its accessible name.
 *
 * @param {HTMLElement} host - Fixture containing the code.
 * @param {string} name - Accessible name of the image.
 *
 * @returns {SVGSVGElement | null} Matching image, or `null` when none is rendered.
 */
function image(host: HTMLElement, name: string): SVGSVGElement | null {
  return host.querySelector<SVGSVGElement>(`svg[role="img"][aria-label="${name}"]`);
}

/**
 * Function paint
 *
 * @description
 * Rebuilds the dark modules an SVG path paints, from the `M x y h n v1 h-n z` runs the brick
 * writes, as rows of `1` (dark) and `0` (light) over the whole view box.
 *
 * @param {string} path - Path data of the dark modules.
 * @param {number} extent - View box width and height in modules.
 *
 * @returns {string[]} Painted rows, top to bottom.
 */
function paint(path: string, extent: number): string[] {
  const grid: string[][] = Array.from({ length: extent }, () =>
    new Array<string>(extent).fill('0'),
  );
  for (const [, x, y, run] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let i: number = 0; i < Number(run); i++) {
      grid[Number(y)][Number(x) + i] = '1';
    }
  }
  return grid.map((row: string[]) => row.join(''));
}

/**
 * Class Host
 * @class Host
 *
 * @description
 * Test host binding every input of one QR code to signals the tests change.
 */
@Component({
  imports: [CwQrCode],
  template: `
    <cw-qr-code
      [value]="value()"
      [errorCorrection]="level()"
      [size]="size()"
      [margin]="margin()"
      [ariaLabel]="label()"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property value
   * @readonly
   *
   * @description
   * Encoded text.
   *
   * @type {WritableSignal<string>}
   */
  public readonly value: WritableSignal<string> = signal('Cadenway');

  /**
   * Property level
   * @readonly
   *
   * @description
   * Error correction level.
   *
   * @type {WritableSignal<CwQrCodeErrorCorrection>}
   */
  public readonly level: WritableSignal<CwQrCodeErrorCorrection> = signal('M');

  /**
   * Property size
   * @readonly
   *
   * @description
   * Image width and height in px.
   *
   * @type {WritableSignal<number>}
   */
  public readonly size: WritableSignal<number> = signal(144);

  /**
   * Property margin
   * @readonly
   *
   * @description
   * Quiet zone in modules.
   *
   * @type {WritableSignal<number>}
   */
  public readonly margin: WritableSignal<number> = signal(4);

  /**
   * Property label
   * @readonly
   *
   * @description
   * Accessible name given by the consumer.
   *
   * @type {WritableSignal<string>}
   */
  public readonly label: WritableSignal<string> = signal('Code QR de configuration');
  // #endregion
}

/**
 * Class DefaultHost
 * @class DefaultHost
 *
 * @description
 * Test host leaving every optional input to its default.
 */
@Component({
  imports: [CwQrCode],
  template: `<cw-qr-code value="otpauth://totp/Cadenway?secret=JBSWY3DPEHPK3PXP" />`,
})
class DefaultHost {}

describe('CwQrCode', () => {
  it('is an image named « Code QR » by default, 144 px wide', () => {
    const fixture: ComponentFixture<DefaultHost> = TestBed.createComponent(DefaultHost);
    fixture.detectChanges();
    const code: SVGSVGElement | null = image(fixture.nativeElement as HTMLElement, 'Code QR');

    expect(code).not.toBeNull();
    expect(code?.getAttribute('width')).toBe('144');
    expect(code?.getAttribute('height')).toBe('144');
    expect(code?.getAttribute('shape-rendering')).toBe('crispEdges');
    expect(code?.querySelectorAll('path')).toHaveLength(1);
  });

  it('takes its name from provideCwQrCodeLabels', () => {
    TestBed.configureTestingModule({
      providers: [provideCwQrCodeLabels({ image: 'Code de l’application' })],
    });
    const fixture: ComponentFixture<DefaultHost> = TestBed.createComponent(DefaultHost);
    fixture.detectChanges();

    expect(image(fixture.nativeElement as HTMLElement, 'Code de l’application')).not.toBeNull();
  });

  it('takes its name from ariaLabel over the provided text', () => {
    TestBed.configureTestingModule({ providers: [provideCwQrCodeLabels({ image: 'Ignoré' })] });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();

    expect(image(fixture.nativeElement as HTMLElement, 'Code QR de configuration')).not.toBeNull();
  });

  it('paints the dark modules of the symbol inside the quiet zone', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const code: SVGSVGElement | null = image(
      fixture.nativeElement as HTMLElement,
      'Code QR de configuration',
    );
    const painted: string[] = paint(code?.querySelector('path')?.getAttribute('d') ?? '', 29);

    expect(code?.getAttribute('viewBox')).toBe('0 0 29 29');
    expect(painted.slice(0, 4).every((row: string) => !row.includes('1'))).toBe(true);
    expect(painted[4]).toBe('0000' + '111111101000101111111' + '0000');
    expect(painted[24]).toBe('0000' + '111111101010001001001' + '0000');
  });

  it('follows the size, the margin and the error correction level', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.size.set(200);
    fixture.componentInstance.margin.set(2);
    fixture.componentInstance.level.set('H');
    await fixture.whenStable();
    const code: SVGSVGElement | null = image(root, 'Code QR de configuration');

    expect(code?.getAttribute('width')).toBe('200');
    expect(code?.getAttribute('viewBox')).toBe('0 0 29 29');
    expect(root.querySelector('cw-qr-code')?.getAttribute('data-version')).toBe('2');
  });

  it('paints black modules on its own white ground, quiet zone included, with no theme color', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const code: SVGSVGElement | null = image(
      fixture.nativeElement as HTMLElement,
      'Code QR de configuration',
    );
    const ground: SVGRectElement | null | undefined = code?.querySelector('rect');

    expect(ground?.getAttribute('class')).toBe('fill-white');
    expect([ground?.getAttribute('x'), ground?.getAttribute('y')]).toEqual(['0', '0']);
    expect([ground?.getAttribute('width'), ground?.getAttribute('height')]).toEqual(['29', '29']);
    expect(code?.firstElementChild).toBe(ground);
    expect(code?.querySelector('path')?.getAttribute('class')).toBe('fill-black');
    expect(code?.parentElement?.className).toContain('bg-white');
  });

  it('renders nothing for an empty value or one beyond version 40, without an error', async () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.value.set('');
    await fixture.whenStable();

    expect(root.querySelector('[role="img"]')).toBeNull();

    fixture.componentInstance.value.set('a'.repeat(2332));
    await fixture.whenStable();

    expect(root.querySelector('[role="img"]')).toBeNull();

    fixture.componentInstance.value.set('a'.repeat(2331));
    await fixture.whenStable();

    expect(image(root, 'Code QR de configuration')?.getAttribute('viewBox')).toBe('0 0 185 185');
  });
});
