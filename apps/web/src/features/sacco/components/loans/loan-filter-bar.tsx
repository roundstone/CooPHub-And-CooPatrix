'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface LoanFilterBarProps {
  searchQuery: string;
  sourceFilter: string;
  statusFilter: string;
  onSearchChange: (val: string) => void;
  onSourceChange: (val: string) => void;
  onStatusChange: (val: string) => void;
}

export function LoanFilterBar({
  searchQuery,
  sourceFilter,
  statusFilter,
  onSearchChange,
  onSourceChange,
  onStatusChange,
}: LoanFilterBarProps) {
  return (
    <search
      aria-label="Filter Member Loans"
      className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search loan number (ZSM-LN-...), member name, or loan product..."
            className="h-9 ps-9 text-xs"
          />
        </div>
        <div className="sm:col-span-3">
          <Select value={sourceFilter} onValueChange={onSourceChange}>
            <SelectTrigger aria-label="Filter by Funding Source" className="h-9 text-xs">
              <SelectValue placeholder="All Funding Sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Funding Sources</SelectItem>
              <SelectItem value="INTERNAL">Internal Cooperative Fund</SelectItem>
              <SelectItem value="EXTERNAL">External / Intervention Fund</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-4">
          <Select value={statusFilter} onValueChange={onStatusChange}>
            <SelectTrigger aria-label="Filter Loans by Status" className="h-9 text-xs">
              <SelectValue placeholder="All Loan Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Loan Statuses</SelectItem>
              <SelectItem value="Submitted — Pending Credit Committee">
                Submitted — Pending Credit Committee
              </SelectItem>
              <SelectItem value="Approved by Credit Committee">
                Approved by Credit Committee
              </SelectItem>
              <SelectItem value="Disbursed & Active">Disbursed &amp; Active</SelectItem>
              <SelectItem value="Fully Repaid">Fully Repaid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </search>
  );
}
