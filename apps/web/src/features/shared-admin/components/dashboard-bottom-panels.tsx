'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StatusBadge } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { formatDisplayDate } from '@/lib/utils/formatters';
import type { NotificationItem } from '../types/shared-shell.types';

interface DashboardShortcut {
  id: string;
  title: string;
  description: string;
  href: string;
}

interface DashboardBottomPanelsProps {
  shortcuts: DashboardShortcut[];
  recentNotifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
}

/** Shared bottom grid: Active Workspace Directory + Recent Notifications & Escalations. */
export function DashboardBottomPanels({
  shortcuts,
  recentNotifications,
  onMarkNotificationRead,
}: DashboardBottomPanelsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 7 Cols: Architectural Module Directory */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7">
        <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Domain Modules
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              Active Workspace Directory
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {shortcuts.map((sc) => (
            <Link
              key={sc.id}
              href={sc.href}
              className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card-subtle/40 p-4 transition-all hover:border-primary/50 hover:bg-card hover:shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                    {sc.title}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {sc.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Right 5 Cols: Recent Notifications & Escalations Stream */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-5">
        <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Action Required
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              Recent Notifications & Escalations
            </h2>
          </div>
          <Button asChild variant="outline" size="sm" className="h-7 text-xs">
            <Link href="/notifications">View All</Link>
          </Button>
        </div>

        <div className="divide-y divide-border">
          {recentNotifications.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  label={item.category.replace('_', ' ')}
                  tone={item.priorityTone}
                />
                <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                  {formatDisplayDate(item.createdAt, 'dd MMM · HH:mm')}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-foreground">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {item.message}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs">
                <Link
                  href={item.targetHref}
                  onClick={() => onMarkNotificationRead(item.id)}
                  className="font-semibold text-primary hover:underline"
                >
                  Inspect {item.targetRecordRef} →
                </Link>
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => onMarkNotificationRead(item.id)}
                    className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
