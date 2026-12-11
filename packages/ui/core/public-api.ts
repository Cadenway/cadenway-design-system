/*
 * Public API of @cadenway/ui/core: the behaviors every brick shares.
 *
 * Explicit named exports only (.claude/rules/public-api.md). The `ɵ`-prefixed exports are shared
 * across the entry points of the package and are not public API: no consumer imports them.
 */

export { CwRipple } from './motion/ripple.directive';
export { CwSwap } from './motion/swap.directive';
export { cwThemeTransition } from './motion/theme-transition';
export type {
  CwThemeChange,
  CwThemeTransitionOptions,
  CwThemeTransitionOrigin,
} from './motion/theme-transition';
export { ɵafterExitAnimation } from './motion/exit-animation';
export type { ɵExitAnimationOptions } from './motion/exit-animation';
export { ɵenterDelay } from './motion/enter-delay';
export { ɵFOCUS, ɵFOCUS_FIELD, ɵFOCUS_FIELD_WITHIN, ɵFOCUS_INSET } from './styles/focus.constants';
export { ɵmenuFrom, ɵpanelPositions, ɵplacementOf } from './overlay/overlay-positions';
export { ɵConnectedPanel } from './overlay/connected-panel.service';
export type { ɵConnectedPanelConfig } from './overlay/connected-panel.service';
export { provideCwPhoneSheets, ɵphoneSheet } from './overlay/phone-sheet';
export type { CwPhoneSheetConfig, ɵPhoneSheet } from './overlay/phone-sheet';
export {
  ɵAT_POINT,
  ɵclaimContextMenuHold,
  ɵContextMenuGesture,
} from './overlay/context-menu-gesture';
export type { ɵContextMenuRequest } from './overlay/context-menu-gesture';
export { ɵholdOpeningRelease } from './overlay/opening-release';
export { ɵModalOverlay } from './overlay/modal-overlay.service';
export type { ɵModalOverlayConfig } from './overlay/modal-overlay.service';
export { ɵPanelStack } from './overlay/panel-stack.service';
export type { ɵStackedPanel } from './overlay/panel-stack.service';
export type { ɵAlign, ɵListOrientation, ɵPlacement, ɵSide } from './core.types';
export { ɵcancelKey } from './a11y/cancel-key';
export { ɵnavigateList } from './a11y/list-navigation';
export { ɵfocusFollowsKey, ɵisReplayedEvent } from './a11y/replayed-event';
export { ɵReplayedKeyStart } from './a11y/replayed-key-start';
export { ɵprefersReducedMotion } from './a11y/reduced-motion';
export {
  ɵaddDays,
  ɵaddMonths,
  ɵdayKey,
  ɵdaysBetween,
  ɵdaysInMonth,
  ɵisoWeek,
  ɵsameDay,
  ɵsameMonth,
  ɵstartOfDay,
  ɵstartOfMonth,
  ɵstartOfWeek,
} from './dates/dates';
export { ɵextensionOf, ɵformatFileSize, ɵformatFileSizeIn } from './format/files';
export { provideCwLocale, ɵLOCALE, ɵperLocale } from './locale/locale';
export { ɵfold } from './format/text';
export { ɵlabelsToken, ɵprovideLabels } from './labels/labels';
export type { ɵLabelsOverrides } from './labels/labels';
export { ɵcreateMarkdownLexer, ɵwriteMention } from './markdown/markdown.marked';
export type { ɵMentionToken, ɵUnderlineToken } from './markdown/markdown.marked';
