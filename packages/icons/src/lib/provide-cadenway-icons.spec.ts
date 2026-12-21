import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgIcon } from '@ng-icons/core';

import { CADENWAY_ICON_NAMES, provideCadenwayIcons } from './provide-cadenway-icons';

/* A consumer template: the icons are named, so they are exposed as images instead of being hidden. */
@Component({
  imports: [NgIcon],
  template: `
    <ng-icon name="phosphorCheckBold" role="img" aria-label="Check" aria-hidden="false" />
    <ng-icon name="svglGithubLight" role="img" aria-label="GitHub" aria-hidden="false" />
  `,
})
class Host {}

function render(): HTMLElement {
  TestBed.configureTestingModule({ providers: [provideCadenwayIcons()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('provideCadenwayIcons', () => {
  it('lets ng-icon render an icon of the registered set', () => {
    const host = render();

    expect(host.querySelector('[aria-label="Check"] svg')).toBeTruthy();
  });

  it('draws the GitHub logo in the text color', () => {
    const host = render();
    const svg = host.querySelector('[aria-label="GitHub"] svg');

    // Integration guide, "Icons": the GitHub logo follows the text color.
    expect(svg?.getAttribute('fill')).toBe('currentColor');
  });

  // The set is every icon of the mockup (docs/maquette/source): a change to it is made on purpose.
  it('registers the mockup set, sorted', () => {
    const count = (pattern: RegExp): number =>
      CADENWAY_ICON_NAMES.filter((name) => pattern.test(name)).length;

    expect(CADENWAY_ICON_NAMES).toHaveLength(289);
    expect(count(/^phosphor.*Bold$/)).toBe(220);
    expect(count(/^phosphor.*Fill$/)).toBe(58);
    expect(count(/^svgl/)).toBe(7);
    expect(count(/^flag/)).toBe(4);
    expect([...CADENWAY_ICON_NAMES].sort()).toEqual(CADENWAY_ICON_NAMES);
  });

  it('registers the outline icons used for playback and invoice status', () => {
    expect(CADENWAY_ICON_NAMES).toEqual(
      expect.arrayContaining(['phosphorPlayBold', 'phosphorStopBold', 'phosphorMinusCircleBold']),
    );
  });

  it('registers the Fill twin of the inbox tray', () => {
    expect(CADENWAY_ICON_NAMES).toContain('phosphorTrayBold');
    expect(CADENWAY_ICON_NAMES).toContain('phosphorTrayFill');
  });
});
