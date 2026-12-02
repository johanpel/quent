// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import type { EntityTypeValue, GroupPlot } from '@quent/utils';
import { LucideIcon } from 'lucide-react';

export type TreeTableItem<TEntity = EntityTypeValue> = {
  id: string;
  type: string;
  entity: TEntity;
  entityId?: string;
  icon?: LucideIcon;
  children?: TreeTableItem<TEntity>[];
  availableResourceTypes?: string[];
  timeline?: {
    label: string;
    resourceId: string | null;
    groupPlot?: GroupPlot;
  };
  /** The row is not drawn on its own; its parent's row draws its content while the parent is open. */
  rendersInParent?: boolean;
};
