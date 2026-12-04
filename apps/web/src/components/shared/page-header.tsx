'use client';

import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { StatusBadge } from './workflow/workflow-status-timeline';
import {
  SEED_AREA_OFFICES,
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import type { SemanticStatusTone } from '@/types';

export interface PageHeaderProps {
  screenId: string;
  title: string;
  description?: string;
  statusLabel?: string;
  statusTone?: SemanticStatusTone;
  actions?: React.ReactNode;
  onOpenHelp?: () => void;
}

/**
 * Executive PageHeader (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * Uses pure typographic hierarchy: Jurisdiction eyebrow overline + bold balanced H1 + dot-indicator status pill.
 * Stores `data-screen-id` for automated testing & inspection without polluting the visual header with spec codes.
 */
export function PageHeader({
  screenId,
  title,
  description,
  statusLabel,
  statusTone = 'info',
  actions,
  onOpenHelp,
}: PageHeaderProps) {
  const {
    activePlatform,
    activeCountry,
    activeStateId,
    activeLgaId,
    activeCooperativeName,
    activeCooperativeHierarchy,
  } = useContextScopeStore();

  const stateUnit = SEED_STATES_OR_REGIONS.find(
    (s) => s.id === activeStateId && s.countryId === activeCountry.id,
  );
  const lgaUnit = SEED_AREA_OFFICES.find(
    (l) =>
      l.id === activeLgaId &&
      l.countryId === activeCountry.id &&
      (!stateUnit || l.stateId === stateUnit.id),
  );

  const jurisdictionOverline =
    activePlatform === 'coophub'
      ? [
          activeCountry.name,
          stateUnit
            ? stateUnit.name
            : `All ${activeCountry.addressLabels.level1}s`,
          lgaUnit ? lgaUnit.name : null,
        ]
          .filter(Boolean)
          .join('  ·  ')
      : `${activeCooperativeName}  ·  ${activeCooperativeHierarchy}`;

  return (
    <header
      data-screen-id={screenId}
      className="mb-7 flex flex-col gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {jurisdictionOverline}
          </span>
          {statusLabel && <StatusBadge label={statusLabel} tone={statusTone} />}
        </div>

        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-[26px]">
            {title}
          </h1>
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              title="Open Integrated Help Centre"
              className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="sr-only">Open Help for {title}</span>
            </button>
          )}
        </div>

        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
          {actions}
        </div>
      )}
    </header>
  );
}
