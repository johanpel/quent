// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { Group, Resource, cn, EntityTypeKey, type FsmTypeSelection } from '@quent/utils';
import { TreeTableItem } from './types';
import { GroupRow } from './GroupRow';
import { ResourceRow } from './ResourceRow';

type ResourceColumnProps = {
  item: TreeTableItem;
  selectedType: string;
  onTypeChange: (itemId: string, type: string) => void;
  availableFsmTypes?: FsmTypeSelection[];
  selectedFsmType?: string | null;
  onFsmChange?: (itemId: string, fsmType: string | null) => void;
  className?: string;
  verbose?: boolean;
  /** Extra line shown under the name, type and FSM. */
  description?: React.ReactNode;
};

/** Tree table column cell showing either a GroupRow or ResourceRow. */
export function ResourceColumn({
  item,
  selectedType,
  onTypeChange,
  availableFsmTypes,
  selectedFsmType,
  onFsmChange,
  className,
  description,
}: ResourceColumnProps): React.ReactNode {
  const isGroup = item.timeline ? item.type !== EntityTypeKey.Resource : !!item.children?.length;
  const entity = item.timeline
    ? { ...item.entity, instance_name: item.timeline.label }
    : item.entity;
  return (
    <div className={cn('text-foreground flex truncate items-center', className)}>
      <div className="shrink-0">{item.icon && <item.icon className="h-4 w-4 shrink-0 mr-4" />}</div>
      <div className="min-w-0">
        {isGroup ? (
          <GroupRow
            group={entity as Group}
            id={item.id}
            availableResourceTypes={item.availableResourceTypes}
            selectedType={selectedType}
            onTypeChange={onTypeChange}
            availableFsmTypes={availableFsmTypes}
            selectedFsmType={selectedFsmType}
            onFsmChange={onFsmChange}
          />
        ) : (
          <ResourceRow resource={entity as Resource} />
        )}
        {description != null && (
          <div className="mt-1 text-[11px] font-normal leading-none text-muted-foreground">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}
