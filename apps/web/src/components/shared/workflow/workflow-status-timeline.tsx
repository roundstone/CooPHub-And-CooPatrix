'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import {
  calculateCountdown,
  formatDisplayDate,
} from '@/lib/utils/formatters';
import type { SemanticStatusTone, WorkflowTimelineEntry } from '@/types';

/**
 * Refined Dot-Indicator Status Pill (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * Uses a 6px semantic glowing dot + sentence-case label inside a crisp 1px tinted border.
 */
export function StatusBadge({
  label,
  tone = 'info',
  className,
}: {
  label: string;
  tone?: SemanticStatusTone;
  className?: string;
}) {
  const toneStyles: Record<SemanticStatusTone, string> = {
    success:
      'bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-fg)]',
    warning:
      'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-fg)]',
    danger:
      'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-fg)]',
    info:
      'bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--status-info-fg)]',
    locked:
      'bg-[var(--status-locked-bg)] border-[var(--status-locked-border)] text-[var(--status-locked-fg)]',
    offline:
      'bg-[var(--status-offline-bg)] border-[var(--status-offline-border)] text-[var(--status-offline-fg)]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        toneStyles[tone],
        className,
      )}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

/**
 * Turnaround Time (TAT) & Governance Due-Date Countdown Pill (AS-03, AS-04, GV-01, GV-04)
 */
export function TurnaroundCountdownBadge({
  dueDateIso,
  prefixLabel,
  dueSoonThresholdDays = 30,
}: {
  dueDateIso: string;
  prefixLabel?: string;
  dueSoonThresholdDays?: number;
}) {
  const status = calculateCountdown(dueDateIso, dueSoonThresholdDays);

  return (
    <StatusBadge
      tone={status.tone}
      label={`${prefixLabel ? `${prefixLabel} · ` : ''}${status.label}`}
      className="font-tabular"
    />
  );
}

/**
 * Approval & Workflow Status History Timeline (Doc 1, Section 8)
 */
export function WorkflowStatusTimeline({
  title = 'Approval & Status History',
  entries,
}: {
  title?: string;
  entries: WorkflowTimelineEntry[];
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="mb-4 border-b border-border/70 pb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Immutable Audit Ledger
        </span>
        <h3 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>
      </div>

      <ol className="relative ms-2.5 border-s border-border space-y-5">
        {entries.map((entry) => (
          <li key={entry.id} className="ms-5">
            <span className="absolute -start-[7px] mt-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-primary bg-card" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge label={entry.statusLabel} tone={entry.tone} />
              <time className="font-tabular text-xs text-muted-foreground">
                {formatDisplayDate(entry.timestamp, 'dd MMM yyyy · HH:mm')}
              </time>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-foreground">
              {entry.actorName}{' '}
              <span className="font-normal text-muted-foreground">
                · {entry.actorRole}
              </span>
            </p>
            {entry.comment && (
              <p className="mt-1.5 rounded-lg border border-border/60 bg-card-subtle px-3 py-2 text-xs text-muted-foreground leading-relaxed">
                {entry.comment}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
