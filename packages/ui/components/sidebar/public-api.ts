/*
 * Public API of @cadenway/ui/sidebar (Sidebar sheet of the Design System artifact).
 *
 * Explicit named exports only (.claude/rules/public-api.md).
 */

export { CwSidebar } from './sidebar.component';
export { CwSidebarFooter } from './sidebar-footer/sidebar-footer.component';
export { CwSidebarGroup } from './sidebar-group/sidebar-group.component';
export { CwSidebarHeader } from './sidebar-header/sidebar-header.component';
export { CwSidebarItem } from './sidebar-item/sidebar-item.component';
export { CwSidebarItemBadge } from './sidebar-item-badge/sidebar-item-badge.directive';
export { CwSidebarSpace } from './sidebar-space/sidebar-space.component';
export { CwSidebarSpaceBadge } from './sidebar-space-badge/sidebar-space-badge.directive';
export { CwSidebarToggle } from './sidebar-toggle/sidebar-toggle.directive';
export type {
  CwSidebarBackdrop,
  CwSidebarCollapsible,
  CwSidebarOverlayBelow,
  CwSidebarSpaceColor,
  CwSidebarState,
} from './sidebar.types';

export { CW_SIDEBAR_LABELS } from './sidebar.constants';
export { provideCwSidebarLabels } from './sidebar.providers';
export type { CwSidebarLabels } from './sidebar.types';
