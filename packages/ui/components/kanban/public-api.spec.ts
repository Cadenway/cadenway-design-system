import * as publicApi from './public-api';

describe('@cadenway/ui/kanban public API', () => {
  // Removing or renaming an export is a major version, after a deprecation in a minor
  // (.claude/rules/public-api.md): the runtime names are pinned here.
  it('exports exactly the pinned names', () => {
    expect(Object.keys(publicApi).sort()).toEqual([
      'CW_KANBAN_LABELS',
      'CwKanban',
      'CwKanbanCardActionsDef',
      'CwKanbanCardDef',
      'CwKanbanColumnMenuDef',
      'CwKanbanEmptyDef',
      'CwKanbanLaneMarkerDef',
      'provideCwKanbanLabels',
    ]);
  });
});
