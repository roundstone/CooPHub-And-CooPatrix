'use client';

import * as React from 'react';
import { CreditCard, Gift, SlidersHorizontal } from 'lucide-react';

interface LoanWorkspaceTabsProps {
  activeTab: 'loans' | 'policies' | 'grants';
  loansCount: number;
  internalProductsCount: number;
  grantsCount: number;
  onTabChange: (tab: 'loans' | 'policies' | 'grants') => void;
}

export function LoanWorkspaceTabs({
  activeTab,
  loansCount,
  internalProductsCount,
  grantsCount,
  onTabChange,
}: LoanWorkspaceTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="SACCO loans and internal policy tabs"
      className="flex flex-wrap gap-2 border-b border-border pb-3"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'loans'}
        onClick={() => onTabChange('loans')}
        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          activeTab === 'loans'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:bg-muted'
        }`}
      >
        <CreditCard className="h-3.5 w-3.5" />
        Loan Portfolio &amp; Applications ({loansCount})
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'policies'}
        onClick={() => onTabChange('policies')}
        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          activeTab === 'policies'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:bg-muted'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Internal Loan Policies &amp; Products ({internalProductsCount})
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'grants'}
        onClick={() => onTabChange('grants')}
        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
          activeTab === 'grants'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted/60 text-muted-foreground hover:bg-muted'
        }`}
      >
        <Gift className="h-3.5 w-3.5" />
        Grants Received &amp; Tracking ({grantsCount})
      </button>
    </div>
  );
}
