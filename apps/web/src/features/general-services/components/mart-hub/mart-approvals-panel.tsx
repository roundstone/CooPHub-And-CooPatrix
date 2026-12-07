'use client';

import * as React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { MartListing } from './mart-types';

interface MartApprovalsPanelProps {
  pendingListings: MartListing[];
  currencySymbol: string;
  onApproveOrReject: (
    id: string,
    decision: 'Live on Mart Hub' | 'Rejected',
  ) => void;
}

export function MartApprovalsPanel({
  pendingListings,
  currencySymbol,
  onApproveOrReject,
}: MartApprovalsPanelProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <h2 className="text-sm font-bold text-foreground">
        Vendor Onboarding &amp; Listing Approval Queue
      </h2>
      {pendingListings.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          All submitted Mart Hub listings have been reviewed.
        </p>
      ) : (
        <div className="space-y-3">
          {pendingListings.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground">{item.title}</span>
                  <StatusBadge label={item.sector} tone="info" />
                </div>
                <p className="text-muted-foreground">
                  {item.vendorCoop} · Member:{' '}
                  {formatCurrency(item.memberPriceNaira, currencySymbol, 0)} ·
                  Non-Member:{' '}
                  {formatCurrency(item.nonMemberPriceNaira, currencySymbol, 0)} ·
                  Market:{' '}
                  {formatCurrency(item.marketPriceNaira, currencySymbol, 0)} /{' '}
                  {item.unitLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onApproveOrReject(item.id, 'Live on Mart Hub')}
                >
                  <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                  Approve &amp; Publish
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onApproveOrReject(item.id, 'Rejected')}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
