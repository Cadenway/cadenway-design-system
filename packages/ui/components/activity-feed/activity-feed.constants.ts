import type { CwActivityFeedLabels } from './activity-feed.types';

/**
 * Constant CW_ACTIVITY_FEED_LABELS
 *
 * @description
 * The English default texts of `cw-activity-feed` (mockup `App.dc.html`, list activity), in one place; an application in another language replaces them with `provideCwActivityFeedLabels`.
 *
 * @type {CwActivityFeedLabels}
 */
export const CW_ACTIVITY_FEED_LABELS: CwActivityFeedLabels = {
  today: 'Today',
  yesterday: 'Yesterday',
  count: (count: number): string => `· ${String(count)}`,
  emptyText: 'No matching activity',
  loading: 'Loading activity',
};
