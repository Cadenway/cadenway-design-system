# Domain and integration

[Documentation index](README.md) · [Repository instructions](../AGENTS.md)

**Status:** This page records the target design from repository instructions and skills. Its behavior has not been verified as implemented in this snapshot.

## Consumer contract

The design system owns tokens, icons, reusable Angular bricks and Storybook. The app and public site consume published packages; application domain logic and API calls stay outside the design system. [The mockup copy](maquette/README.md) is a read-only reference. APIs and visual values below are design targets and need verification against the implementation and mockup before release.

## Tokens And Theme

Source: `cw-tokens-and-theme` ([Claude](../.claude/skills/cw-tokens-and-theme/SKILL.md), [Codex](../.codex/skills/cw-tokens-and-theme/SKILL.md)), taken from the [Design System artifact](https://claude.ai/artifact/Xrfx4ccwixnRpFgVYvrCcZ) (`project/tokens.json` version 17, `project/tailwind/cadenway.css`).

- Theme by `data-theme="light|dark"` on the root, never a class.
- Text 13 px base; `text-xs` 12/16, `text-sm` 13/20, `text-base` 14/20, `text-lg` 16/24, `text-2xl` 20/28.
- Radius base 6 px (`rounded-sm` 3, `rounded-md` 4, `rounded-lg` 6, `rounded-xl` 8); 4 px grid; controls 32 px (28 px compact).
- Primary action `bg-foreground text-background`; amethyst (`primary`) as text, icon or focus ring only; hover `bg-accent`, selection `bg-selected`.
- Plus the mockup's 8 hues (cornaline, indigo, azur, lagon, olive, rose, fuchsia, ardoise), absent from the artifact.
- The integration guide's color table and the mockup's compiled `app.css` predate tokens version 17: the artifact wins.
- Light and dark switch: call `cwThemeTransition(document, change, { origin, reducedMotion })` from `@cadenway/ui/core`, where `change` sets `data-theme`. It reveals the new theme by a circle growing from `origin` (viewport pixels, bottom center by default) with an 8 px blur that clears, in 700 ms on `cubic-bezier(0.4, 0, 0.2, 1)` (mockup `App.dc.html`, `themeTransition`). Without View Transitions, on the server, or with reduced motion (`reducedMotion`, `prefers-reduced-motion: reduce` or `data-reduced-motion`), `change` runs at once. `change` applies its effect synchronously and may return a promise only to say when the new theme is rendered: the browser captures the new view once it resolves, so an Angular change that sets a signal resolves it after the next render (`afterNextRender` with the injector), while a change that sets the root attribute itself can stay synchronous. Changes start once each, in call order, the next one as soon as the synchronous part of the previous one has returned, and only the latest one animates. A call made during the synchronous part of a change is rejected at once with an `Error` and changes nothing: apply the new theme in the same change. A call from the change's asynchronous part queues like any other. It needs `@import '@cadenway/tokens/theme.css'` (tokens 0.6.0 or later), whose rules stop the default cross-fade of the root snapshots while the root carries `data-cw-theme-transition`. During the reveal, about 700 ms, the page receives no pointer input: the reveal captures the root element, and the browser takes a captured element and its contents out of hit-testing ([css-view-transitions-1, section 4.2](https://drafts.csswg.org/css-view-transitions-1/#view-transition-painting-order)), so a click, a tap or a hover in that window, a second press on the toggle included, reaches the root element and is lost. `pointer-events` on `::view-transition` does not change it. This is accepted (owner decision of 2026-12-12), as in the webapp.

```ts
import { DOCUMENT, inject } from '@angular/core';
import { cwThemeTransition } from '@cadenway/ui/core';

const document: Document = inject(DOCUMENT);
const toggle = (event: MouseEvent, theme: 'light' | 'dark'): Promise<void> =>
  cwThemeTransition(document, () => document.documentElement.setAttribute('data-theme', theme), {
    origin: { x: event.clientX, y: event.clientY },
  });
```

## Texts and locale

Every text a brick writes by itself (accessible names, button texts, placeholders, empty states,
announcements, keyboard names, date words) is natural English by default, and every `Intl` format
(dates, numbers, file sizes) uses `en-US`. The design system ships no other language: an
application in French, or in any other language, supplies its own texts.

- **Texts.** Each brick with texts exports its complete English defaults as `CW_<ENTRY>_LABELS`
  (data table: `CW_DATA_TABLE_TEXTS`) and a `provideCw<Entry>Labels` provider (data table:
  `provideCwDataTableTexts`) from its entry point. A provider takes some or all keys, or a function
  returning them, which runs once in an injection context (so it can read `$localize` or inject a
  service). It merges over the parent injector's texts, so an application provides its texts once
  and a route or a component can still replace a few. A brick's own text inputs (`placeholder`,
  `emptyText`, `ariaLabel`, `labels`…) keep precedence. Use one provider per injector and per brick.
- **Locale.** `provideCwLocale('fr-FR')` from `@cadenway/ui/core`, or
  `provideCwLocale(() => inject(LOCALE_ID))` in an `@angular/localize` build, sets the formats of
  every brick below that injector. A brick's `locale` input still overrides it.
- **Where to provide.** In the application config for app-wide texts, or in the providers of a
  route or a component for a subtree. Keep the French copy of the mockup in the consumer's i18n
  catalog, not in a design-system locale file.

```ts
import { LOCALE_ID, inject, type ApplicationConfig } from '@angular/core';
import { provideCwDialogLabels } from '@cadenway/ui/components/dialog';
import { provideCwSelectLabels } from '@cadenway/ui/components/select';
import { provideCwLocale } from '@cadenway/ui/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCwLocale(() => inject(LOCALE_ID)),
    provideCwDialogLabels(() => ({ close: $localize`:@@ui.dialog.close:Close` })),
    provideCwSelectLabels(() => ({
      placeholder: $localize`:@@ui.select.placeholder:Select…`,
      emptyText: $localize`:@@ui.select.empty:No options`,
    })),
  ],
};
```

Providers with their keys (59 providers, 528 keys; each entry point's `CW_*_LABELS` constant has
the English values):

| Provider                          | Entry point         | Keys                                                                                                                                                                                                                                                                 |
| --------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provideCwActivityFeedLabels`     | `activity-feed`     | today, yesterday, count, emptyText, loading                                                                                                                                                                                                                          |
| `provideCwAlertLabels`            | `alert`             | close                                                                                                                                                                                                                                                                |
| `provideCwAlertDialogLabels`      | `alert-dialog`      | confirm, more                                                                                                                                                                                                                                                        |
| `provideCwAttachmentLabels`       | `attachment`        | image, file, download, open, retry, cancel, progress, processing, processingShort, uploading, failed, sending, working, done, remove, justNow, preview, closePreview, previous, next, unavailable                                                                    |
| `provideCwAutocompleteLabels`     | `autocomplete`      | loading, empty, aria, results                                                                                                                                                                                                                                        |
| `provideCwAvatarLabels`           | `avatar`            | unknown, online, away, dnd, invisible, disabled, group, othersPrefix, add                                                                                                                                                                                            |
| `provideCwBadgeLabels`            | `badge`             | urgente, haute, moyenne, basse                                                                                                                                                                                                                                       |
| `provideCwBannerLabels`           | `banner`            | close                                                                                                                                                                                                                                                                |
| `provideCwBlockEditorLabels`      | `block-editor`      | toolbar, blockType, blockMenu, mentionMenu, noResults, oneResult, manyResults, choose, insert, up, down, enter, link, linkPanel, linkUrl, linkPlaceholder, linkApply, emptyBlock, check, uncheck, task, placeholder, ariaLabel, blockTypes, inlineMarks              |
| `provideCwBreadcrumbLabels`       | `breadcrumb`        | aria, ellipsis                                                                                                                                                                                                                                                       |
| `provideCwBubbleLabels`           | `bubble`            | info, success, warning, error, addReaction, you                                                                                                                                                                                                                      |
| `provideCwCalendarLabels`         | `calendar`          | previousMonth, nextMonth, monthList, yearList, week, weekShort                                                                                                                                                                                                       |
| `provideCwCalendarViewLabels`     | `calendar-view`     | today, navigation, previousMonth, nextMonth, previousWeek, nextWeek, views, month, week, unscheduled, allDay, hour, moreOne, moreOther, countOne, countOther, createOn, addOn, close, weekGrid, range, grabbed, moved, cancelled, loading, scheduled, ariaLabel      |
| `provideCwChartLabels`            | `chart`             | emptyText, categoryHeader, capacityLabel, othersLabel, marker, showTable, showChart                                                                                                                                                                                  |
| `provideCwChecklistLabels`        | `checklist`         | hideCompleted, showCompleted, progress, progressValue, move, moveHelp, grabbed, nested, unnested, dropped, cancelled, actions, edit, addChild, convert, remove, editField, newItem, enterKey, escapeKey, tabKey, submit, cancel, nest, due, addLabel, addPlaceholder |
| `provideCwCodeBlockLabels`        | `code-block`        | code, lines, copyLabel, copiedLabel, addedLabel, removedLabel                                                                                                                                                                                                        |
| `provideCwComboboxLabels`         | `combobox`          | placeholder, searchPlaceholder, emptyText, createLabel, loadingText, summary, resultsLabel, disabledLabel                                                                                                                                                            |
| `provideCwCommandLabels`          | `command`           | dialogLabel, emptyText, navigateLabel, runLabel, closeLabel, listLabel, loadingLabel, resultsNone, resultsOne, resultsMany                                                                                                                                           |
| `provideCwCommentComposerLabels`  | `comment-composer`  | editor, toolbar, formatting, bold, italic, link, bulletList, code, mention, attach, send, save, cancel, retry, sendKeys, placeholder, disabledText, commands                                                                                                         |
| `provideCwDataTableTexts`         | `data-table`        | selectAll, selectRow, selected, selectAllMatching, allSelected, clearSelection, sortState, sorted, groupToggled, groupAdd, addRow, columnWidth, columnResized, columnMoved, loading, retry, bulkBar, deselect, pagination, range, emptyText                          |
| `provideCwDatePickerLabels`       | `date-picker`       | placeholder, dialog, clear, addTime, time, openCalendar, inputPlaceholder                                                                                                                                                                                            |
| `provideCwDialogLabels`           | `dialog`            | close                                                                                                                                                                                                                                                                |
| `provideCwDropzoneLabels`         | `dropzone`          | title, browse, max, or, browseAria, drop, reject, limit, file, files                                                                                                                                                                                                 |
| `provideCwDropzoneFileLabels`     | `dropzone`          | queued, of, progress, sending, cancel, retry, remove, done                                                                                                                                                                                                           |
| `provideCwFilterBarLabels`        | `filter-bar`        | region, addFirst, add, fields, clear, saveView, noFilter, total, savedFilters, savedGroup, saveCurrent, manageSaved, chip, operator, values, emptyValue, remove, added, removed, cleared                                                                             |
| `provideCwHeatGridLabels`         | `heat-grid`         | rowHeader, totalHeader, available, high, over, placeholderNote, emptyCell, emptyText, loading, more, moreLabel, cell, popoverTitle, popoverSum, meter, moveStart, moveDone, moveCancel                                                                               |
| `provideCwIconPickerLabels`       | `icon-picker`       | name, choose, current                                                                                                                                                                                                                                                |
| `provideCwInlineEditLabels`       | `inline-edit`       | editHint, enterKey, escapeKey, controlKey, submit, cancel, submitMultiline, cancelMultiline, saving, saved, required, readonly                                                                                                                                       |
| `provideCwInputOtpLabels`         | `input-otp`         | ariaLabel                                                                                                                                                                                                                                                            |
| `provideCwKanbanLabels`           | `kanban`            | add, addIn, collapse, expand, column, cell, countOne, countOther, countLimit, overLimit, emptyTitle, emptyDescription, quickAdd, quickAddField, quickAddKey, quickAddHint, selected, instructions, grabbed, position, positionInLane, dropped, cancelled, loading    |
| `provideCwKbdLabels`              | `kbd`               | then, control, controlSpoken, commandSpoken, shift, shiftSpoken, optionSpoken, alt, escape, enter, tab, delete, backspace, space, upSpoken, downSpoken, leftSpoken, rightSpoken                                                                                      |
| `provideCwMarkdownLabels`         | `markdown`          | mention                                                                                                                                                                                                                                                              |
| `provideCwMessageLabels`          | `message`           | edited, sending, failed, retry, remove, actions, react, reply, more, justNow                                                                                                                                                                                         |
| `provideCwMessageThreadLabels`    | `message`           | reply, replies, last, at, justNow                                                                                                                                                                                                                                    |
| `provideCwMessageToneLabels`      | `message`           | info, success, warning, error                                                                                                                                                                                                                                        |
| `provideCwMeterLabels`            | `meter`             | free, unmeasured, threshold                                                                                                                                                                                                                                          |
| `provideCwNumberFieldLabels`      | `number-field`      | decrement, increment                                                                                                                                                                                                                                                 |
| `provideCwPageHeaderLabels`       | `page-header`       | favorite                                                                                                                                                                                                                                                             |
| `provideCwPaginationLabels`       | `pagination`        | first, previous, previousText, next, nextText, last, page, of, hiddenPages, pageSize, ariaLabel                                                                                                                                                                      |
| `provideCwPasswordStrengthLabels` | `password-strength` | meter, levels, met, unmet, minLength, mixedCase, digit, symbol                                                                                                                                                                                                       |
| `provideCwPriorityLabels`         | `priority-icon`     | urgente, haute, moyenne, basse                                                                                                                                                                                                                                       |
| `provideCwPropertyListLabels`     | `property-list`     | emptyFieldsLabel, addFieldLabel, emptyText, readonlyLabel                                                                                                                                                                                                            |
| `provideCwQrCodeLabels`           | `qr-code`           | image                                                                                                                                                                                                                                                                |
| `provideCwQuestionnaireLabels`    | `questionnaire`     | previousLabel, skipLabel, nextLabel, submitLabel, otherPlaceholder, otherLabel, title, label, ofLabel, ariaLabel, errorText                                                                                                                                          |
| `provideCwRelationsLabels`        | `relations`         | title, add, addRelation, empty, actions, open, changeType, copyLink, remove, removed, added, picker, type, search, searchPlaceholder, alreadyLinked, noResult                                                                                                        |
| `provideCwSelectLabels`           | `select`            | placeholder, emptyText                                                                                                                                                                                                                                               |
| `provideCwSheetLabels`            | `sheet`             | close                                                                                                                                                                                                                                                                |
| `provideCwSidebarLabels`          | `sidebar`           | ariaLabel, closeLabel, collapseLabel, expandLabel                                                                                                                                                                                                                    |
| `provideCwSpinnerLabels`          | `spinner`           | loading                                                                                                                                                                                                                                                              |
| `provideCwSplitButtonLabels`      | `split-button`      | menu                                                                                                                                                                                                                                                                 |
| `provideCwStatLabels`             | `stat`              | up, down, flat, refreshing, goalOf                                                                                                                                                                                                                                   |
| `provideCwStatusLabels`           | `status-icon`       | triage, backlog, todo, progress, review, testing, waiting, blocked, done, cancelled                                                                                                                                                                                  |
| `provideCwStepperLabels`          | `stepper`           | step, done, current, todo, error, optional, position, of, ariaLabel                                                                                                                                                                                                  |
| `provideCwTimeTrackerLabels`      | `time-tracker`      | start, stop, resume, pause, stopShort, elapsed, since, paused, total, started, saved, compactStart, compactStop, compactResume, tracked, estimate, meterValue, remaining, over, billable, of, addTime                                                                |
| `provideCwTimeEntryFormLabels`    | `time-tracker`      | title, duration, durationPlaceholder, interpreted, hint, invalid, quick, date, note, notePlaceholder, billable, cancel, submit                                                                                                                                       |
| `provideCwTimeEntryListLabels`    | `time-tracker`      | list, person, date, note, billable, duration, running, noNote, empty, today, yesterday, total, edit, actions, editAction, duplicate, remove                                                                                                                          |
| `provideCwTimelineLabels`         | `timeline`          | range, move, nameHeader, undatedLabel, scheduleLabel, week, weekShort, late, lateLong, conflict, conflictAnnounce, milestone, moved, scale, zoom, percent, durationHeader, duration, milestoneDuration, undatedDuration, reveal, fitted, loading, empty              |
| `provideCwToastLabels`            | `toast`             | undo, close, ariaLabel, older                                                                                                                                                                                                                                        |
| `provideCwToolbarLabels`          | `toolbar`           | overflow                                                                                                                                                                                                                                                             |

File sizes follow the locale's language: French writes `o`, `Ko`, `Mo`, `Go`, every other
language `B`, `KB`, `MB`, `GB`.

## Brick Recipes

Source: `cw-brick-recipes` ([Claude](../.claude/skills/cw-brick-recipes/SKILL.md), [Codex](../.codex/skills/cw-brick-recipes/SKILL.md)), a summary of each brick's sheet in the Design System artifact (`project/components/<Name>/README.md`).

- One secondary entry point per brick (`@cadenway/ui/components/button`, `@cadenway/ui/components/menu`…), folder `packages/ui/components/<entry>/`; shared helpers in `@cadenway/ui/core`.
- Variants and sizes are inputs; no `class` input.
- The native `class` attribute serves layout only. A default a consumer may adjust (gap, padding, margin, width, a field legend's type) sits behind `[:where(&)]:` (specificity 0), so the consumer's class wins without a variant (`cwFieldSet`, `cwFieldLegend`, `cw-card`, `cw-empty`, `cw-empty-media`, `cw-alert`, spaced `cw-toggle-group`, the dialog `bar` header and scrollable footer, `cwSkeleton`); colors, borders and radii stay in variants.
- A badge that reports a state takes `tone` (`success`, `warning`, `error`), optionally `dot` and `shape="pill"` (the mockup's goal health pills, `App.dc.html`), instead of colour classes: `success` is `jade-text` on `jade-soft`, `error` `grenat-text` on `grenat-soft`, `warning` ink on an opaque mix of 10 % `balise` into `surface`, each at least 4.5:1 in both themes on any surface; a tone keeps the variant's non-colour styling (the `link` underline), and a toned link or button shows hover with a border in the tone's hue rather than the veil, so the text keeps its contrast.
- Scope: the bricks the mockup uses, in six waves (primitives and form controls, overlays and pickers, dialogs and feedback, navigation, data blocks, rich text). Artifact components the mockup does not use are not built until a consumer needs them.
- Task-specific parts of the sheets (`CwTaskCard`, status and priority badges with other keys, task defaults in Kanban or DataTable) are adapted to the boundary: generic inputs here, task assembly in `cadenway-webapp`.

### `cw-block-editor`

- Engine: Tiptap, headless (`@tiptap/core` over `@tiptap/pm`). It ships no style: every style is Tailwind over `@cadenway/tokens`. This is the one exception to "Behavior from Angular Aria or the CDK" (`rules/bricks.md`): the editable surface, its schema, selection, history and input rules belong to the engine; the toolbar, menus and popovers around it stay on Aria and the CDK.
- Secondary entry point `@cadenway/ui/block-editor`, with its own `ng-package.json` and `public-api.ts`: a consumer that only displays Markdown never loads the engine. Nothing outside that entry point imports `@tiptap/*` or `prosemirror-*`.
- Extensions: `@tiptap/starter-kit` is the base. In Tiptap 3 it already registers Link and Underline: configure them through `StarterKit.configure({ link, underline })`, never add `@tiptap/extension-link` or `@tiptap/extension-underline` as a dependency or register them a second time. `@tiptap/extension-list` holds the list nodes (bullet, ordered, task), `@tiptap/extensions` the utilities (placeholder, character count, focus, trailing node), and `@tiptap/suggestion` the suggestion menus such as mentions, positioned with `@floating-ui/dom` (its required peer).
- Storage stays Markdown: `@tiptap/markdown` parses `value` and serializes the document back.
- The `@tiptap/*` packages pin each other to one exact version: they move together.

### `cw-markdown`

- `marked` only tokenizes (`marked.lexer`). An Angular template renders the token tree, one branch per token type. No `innerHTML`, no `bypassSecurityTrust*`, no `marked.parse()`: an `html` token is never injected into the page.
- Markdown and Block Editor use the shared grammar in `core/markdown/`. Each creates a parser instance and the editor supplies its instance through `Markdown.configure({ marked })`. `@tiptap/markdown` still depends on an older major of `marked`, which stays installed next to ours until Tiptap moves (the catalog in `pnpm-workspace.yaml` states the range). Its `marked` option is typed against that older major: our instance works at run time but TypeScript refuses it (TS2322), so the editor passes it through one documented cast, in one place, removed when the two majors meet.
- Shared `__underline__` rule: CommonMark reads `__text__` as strong; Cadenway reads and writes it as underline, and bold is `**text**` only. The rule is one `marked` inline extension, defined in `core/markdown/` and given to the editor through `Markdown.configure({ marked })`. Out of the box Tiptap does the opposite on both sides (Underline writes `<u>…</u>`, Bold accepts `__`): the editor overrides both so that what it saves is what `cw-markdown` displays.

## References

[Interactive mockup](https://claude.ai/artifact/KYRM7AnsYLiBLBLKy8i4HE), [integration guide](https://claude.ai/artifact/CpJHVCiFfF9j3KbHQ2S1Et), and [repositories and packages](https://claude.ai/artifact/BPinmYxoF3mbK8w9BMB43N). Use [AGENTS.md](../AGENTS.md) as the local source for ownership and hard limits.
