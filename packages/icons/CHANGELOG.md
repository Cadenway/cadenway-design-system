# @cadenway/icons

## 0.5.0

### Minor Changes

- 8cbae6f: Register the outline Play, Stop and MinusCircle icons for timer controls and void invoices.

## 0.4.1

### Patch Changes

- fadb29d: Keep the @ng-icons icon sets on the minor of the @ng-icons/core the application installs.
  
  An @ng-icons icon set requires the core of its own minor (`@ng-icons/phosphor-icons@36.2.0` wants
  `@ng-icons/core@^36.2.0`). The caret ranges let a fresh install take a newer icon set than the
  application's core, an unmet peer. `@cadenway/icons` now depends on `@ng-icons/flag-icons`,
  `@ng-icons/phosphor-icons` and `@ng-icons/svgl` `~36.1.0`, and `@cadenway/ui` on
  `@ng-icons/phosphor-icons` `~36.1.0`. Their `@ng-icons/core` peer becomes `^36.1.0`, the floor the
  36.1 icon sets already required (the webapp and the public site declare `^36.1.0`).

## 0.4.0

### Minor Changes

- 2929a60: Register `phosphorTrayFill`, the active twin of the inbox tray, so a current inbox item draws the Fill weight as the other applications do.

## 0.3.0

### Minor Changes

- 1f32819: `provideCadenwayIcons()` registers every icon of the mockup: 217 Phosphor Bold, 57 Phosphor Fill,
  7 svgl logos (the GitHub logo follows the text color) and 4 flags.

## 0.2.0

### Minor Changes

- c1141b2: Declare the third-party dependencies the bricks are built on. `@cadenway/ui` now requires `@angular/cdk`, `@angular/aria`, `@angular/forms` and `@ng-icons/core` as peer dependencies, and depends on Tiptap (`@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-list`, `@tiptap/extensions`, `@tiptap/suggestion`, `@tiptap/markdown`), `@floating-ui/dom` and `marked` for the future `cw-block-editor` and `cw-markdown` bricks. `@cadenway/icons` depends on `@ng-icons/svgl` and `@ng-icons/flag-icons` for logos and flags. `@cadenway/tokens` takes the Inter and Geist Mono variable fonts from Fontsource as development dependencies; what it publishes is unchanged.

## 0.1.0

### Minor Changes

- 85a4d03: Bootstrap the three packages: `@cadenway/tokens` ships the structure of `tokens.css` and `theme.css` without values yet, `@cadenway/icons` exports `provideCadenwayIcons()`, and `@cadenway/ui` is an Angular library whose public API is still empty.
