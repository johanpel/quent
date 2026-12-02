// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { useCallback, useMemo, useState } from 'react';
import type { EntityRef, FiniteStateMachine, QueryBundle, ZoomRange } from '@quent/utils';
import { EntityDetailDrawer } from '@/components/EntityDetailDrawer';
import { useNvtxTreeModel } from './NvtxTree';
import { createLongEntitiesTimelineSubRow, createOperatorGanttTimelineSubRow } from './sub-rows';
import {
  useTimelineTreeViewModel,
  type ResourceTimelineSubRow,
  type SiblingPinning,
} from './TimelineTree';
import { TimelineTreeTable, useTimelineTreeSetup } from './TimelineTreeTable';
import { useFullDurationZeroUtilizationResourceIds } from './useFullDurationZeroUtilizationResourceIds';

export interface QueryTimelineTreeProps {
  engineId: string;
  queryBundle: QueryBundle<EntityRef>;
  resourceSubRows?: readonly ResourceTimelineSubRow[];
  initialZoomRange?: ZoomRange;
  seedRootExpanded?: boolean;
}

export function QueryTimelineTree({
  queryBundle,
  engineId,
  resourceSubRows,
  initialZoomRange,
  seedRootExpanded = true,
}: QueryTimelineTreeProps) {
  const { durationSeconds, isDark } = useTimelineTreeSetup(queryBundle, initialZoomRange);
  const { entities } = queryBundle;

  const [drawerFsm, setDrawerFsm] = useState<FiniteStateMachine | null>(null);
  const toggleDrawerFsm = useCallback(
    (fsm: FiniteStateMachine) =>
      setDrawerFsm(selectedFsm => (selectedFsm?.id === fsm.id ? null : fsm)),
    []
  );
  const closeDrawer = useCallback(() => setDrawerFsm(null), []);

  const resourceLabel = useCallback(
    (id: string) => {
      const resource = entities.resources[id];
      return resource ? `${resource.instance_name} (${resource.type_name})` : id;
    },
    [entities.resources]
  );
  const operatorLabel = useCallback(
    (id: string) => {
      const operator = entities.operators[id];
      return operator ? (operator.instance_name ?? operator.operator_type_name ?? id) : id;
    },
    [entities.operators]
  );

  const operatorGanttSubRow = useMemo(
    () => createOperatorGanttTimelineSubRow({ queryBundle, isDark }),
    [isDark, queryBundle]
  );
  const zeroUtilizationResourceIds = useFullDurationZeroUtilizationResourceIds(
    engineId,
    queryBundle.query_id,
    queryBundle.duration_s,
    entities,
    resourceSubRows === undefined
  );
  const longEntitiesSubRow = useMemo(
    () =>
      createLongEntitiesTimelineSubRow({
        engineId,
        queryBundle,
        isDark,
        onEntitySelect: toggleDrawerFsm,
        selectedEntityId: drawerFsm?.id,
        onBackgroundClick: closeDrawer,
        zeroUtilizationResourceIds,
      }),
    [
      closeDrawer,
      drawerFsm?.id,
      engineId,
      isDark,
      queryBundle,
      toggleDrawerFsm,
      zeroUtilizationResourceIds,
    ]
  );
  const defaultResourceSubRows = useMemo(
    () => [operatorGanttSubRow, longEntitiesSubRow],
    [longEntitiesSubRow, operatorGanttSubRow]
  );
  const nvtxTree = useNvtxTreeModel({ engineId, queryBundle, isDark });
  // NVTX rows share the timeline tree's pinned section and "pin all" button.
  const nvtxPinning = useMemo<SiblingPinning>(
    () => ({
      fullRoots: nvtxTree.fullTree ? [nvtxTree.fullTree] : [],
      displayedRoots: nvtxTree.trees,
      matchIds: nvtxTree.pinnableMatchIds,
    }),
    [nvtxTree.fullTree, nvtxTree.pinnableMatchIds, nvtxTree.trees]
  );
  const timelineTree = useTimelineTreeViewModel({
    engineId,
    queryBundle,
    isDark,
    subRows: resourceSubRows ?? defaultResourceSubRows,
    seedRootExpanded,
    siblingPinning: nvtxPinning,
  });
  const highlightedItemIds = new Set([
    ...(timelineTree.highlightedItemIds ?? []),
    ...(nvtxTree.highlightedItemIds ?? []),
  ]);
  const indicatorItemIds = new Set([
    ...(timelineTree.indicatorItemIds ?? []),
    ...(nvtxTree.indicatorItemIds ?? []),
  ]);
  const hasFilterMatches = timelineTree.filterMatchCount + nvtxTree.filterMatchCount > 0;
  const trees =
    timelineTree.isFilterActive && timelineTree.showOthers && !hasFilterMatches
      ? []
      : [timelineTree, nvtxTree];

  return (
    <TimelineTreeTable
      durationSeconds={durationSeconds}
      isDark={isDark}
      trees={trees}
      controls={{ ...timelineTree, highlightedItemIds, indicatorItemIds }}
    >
      <EntityDetailDrawer
        fsm={drawerFsm}
        resourceLabel={resourceLabel}
        operatorLabel={operatorLabel}
        onClose={closeDrawer}
        queryBundle={queryBundle}
      />
    </TimelineTreeTable>
  );
}
