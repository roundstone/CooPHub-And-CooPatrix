'use client';

/**
 * Screen ID: SH-05 | Notification centre | Spec Document 1, Section 7
 * Archetype C: Unified Surface Ledger & Inbox (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  NoResultsState,
  PageHeader,
  StatusBadge,
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/use-shared-shell';
import type { NotificationCategory } from '../types/shared-shell.types';

export function NotificationCentreScreen() {
  const {
    data: notifications = [],
    isLoading,
    isError,
    refetch,
  } = useNotifications();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const [readFilter, setReadFilter] = React.useState<'ALL' | 'UNREAD'>('ALL');
  const [categoryFilter, setCategoryFilter] = React.useState<
    NotificationCategory | 'ALL'
  >('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const filteredNotifications = React.useMemo(() => {
    return notifications.filter((item) => {
      if (readFilter === 'UNREAD' && item.isRead) return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q) ||
          item.targetRecordRef.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notifications, readFilter, categoryFilter, searchQuery]);

  if (isLoading) {
    return <LoadingSkeletonState rows={5} showKpiCards={false} />;
  }

  if (isError) {
    return (
      <ErrorRetryState
        title="Unable to load Notification Centre"
        message="Could not retrieve your notification inbox."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        screenId="SH-05"
        title="Notification Centre"
        description="In-app workflow notifications, turnaround time (TAT) escalations, maker-checker approval requests, and backend SMS, Email, and WhatsApp dispatch logs."
        statusLabel={`${unreadCount} Unread`}
        statusTone={unreadCount > 0 ? 'warning' : 'success'}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={unreadCount === 0 || markAllReadMutation.isPending}
            onClick={() => {
              markAllReadMutation.mutate();
              toast.success('All notifications marked as read.');
            }}
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark all as read ({unreadCount})</span>
          </Button>
        }
      />

      {/* Unified Surface Inbox Container (Archetype C — Filter Toolbar + Divided Rows in One Surface) */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
        {/* Integrated Top Filter Bar */}
        <div className="flex flex-col gap-3 border-b border-border bg-card-subtle/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              value={readFilter}
              onValueChange={(v) => setReadFilter(v as 'ALL' | 'UNREAD')}
            >
              <TabsList>
                <TabsTrigger value="ALL">
                  All ({notifications.length})
                </TabsTrigger>
                <TabsTrigger value="UNREAD">
                  Unread ({unreadCount})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Select
              value={categoryFilter}
              onValueChange={(v) =>
                setCategoryFilter(v as NotificationCategory | 'ALL')
              }
            >
              <SelectTrigger
                className="h-9 w-[205px] text-xs"
                aria-label="Filter by module category"
              >
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Module Categories</SelectItem>
                <SelectItem value="REGISTRATION">
                  Registration (CoopReg)
                </SelectItem>
                <SelectItem value="COOPAY">CooPay Levies & Funds</SelectItem>
                <SelectItem value="ACCOUNT_SUBMISSION">
                  Annual Account & TAT
                </SelectItem>
                <SelectItem value="GOVERNANCE">
                  Governance & Due Dates
                </SelectItem>
                <SelectItem value="MAKER_CHECKER">
                  Maker-Checker Approvals
                </SelectItem>
                <SelectItem value="SACCO">SACCO Loans & Stop Orders</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search notifications or ref #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 ps-9"
            />
          </div>
        </div>

        {/* Divided Inbox Rows */}
        {notifications.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No notifications yet"
              description="When applications, levy payments, annual account escalations, or governance countdown alerts arrive, they will appear here."
              icon={<Bell className="h-6 w-6" />}
            />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-8">
            <NoResultsState
              searchQuery={searchQuery}
              onResetFilters={() => {
                setReadFilter('ALL');
                setCategoryFilter('ALL');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredNotifications.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-4 p-5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  item.isRead
                    ? 'bg-card hover:bg-card-subtle/30'
                    : 'bg-primary-muted/15 hover:bg-primary-muted/25'
                }`}
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge
                      label={item.category.replace('_', ' ')}
                      tone={item.priorityTone}
                    />
                    <span className="font-tabular text-xs font-medium text-foreground">
                      {item.targetRecordRef}
                    </span>
                    <span className="text-muted-foreground/40">·</span>
                    <time className="font-tabular text-xs text-muted-foreground">
                      {formatDisplayDate(item.createdAt, 'dd MMM yyyy · HH:mm')}
                    </time>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                    <span>Dispatched via:</span>
                    {item.dispatchedChannels.map((channel) => (
                      <span
                        key={channel}
                        className="rounded-md border border-border bg-card-subtle px-2 py-0.5 font-tabular text-[10px] font-medium text-foreground"
                      >
                        {channel}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  {!item.isRead && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        markReadMutation.mutate(item.id);
                        toast.info('Notification marked as read.');
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Mark as read</span>
                    </Button>
                  )}

                  <Button asChild size="sm">
                    <Link
                      href={item.targetHref}
                      onClick={() => markReadMutation.mutate(item.id)}
                    >
                      <span>Open Related Item</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
