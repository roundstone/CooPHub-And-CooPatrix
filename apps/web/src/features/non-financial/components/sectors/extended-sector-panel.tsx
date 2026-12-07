'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import {
  EXTENDED_SECTOR_TYPES,
  type ExtendedSectorLog,
} from './sector-types';

interface ExtendedSectorPanelProps {
  logs: ExtendedSectorLog[];
  currencySymbol: string;
  onAddLog: (log: ExtendedSectorLog) => void;
}

export function ExtendedSectorPanel({
  logs,
  currencySymbol,
  onAddLog,
}: ExtendedSectorPanelProps) {
  const [selectedSector, setSelectedSector] = React.useState<string>(
    EXTENDED_SECTOR_TYPES[0],
  );
  const [activity, setActivity] = React.useState('');
  const [amount, setAmount] = React.useState('450000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) {
      toast.error('Please enter an operational activity summary.');
      return;
    }
    const created: ExtendedSectorLog = {
      id: `EXT-${Date.now()}`,
      sectorType: selectedSector,
      activitySummary: activity.trim(),
      amountNaira: Math.max(0, Number(amount) || 0),
      recordedAt: new Date().toISOString(),
    };
    onAddLog(created);
    setActivity('');
    toast.success(`Recorded ${created.sectorType} entry.`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
      >
        <h2 className="text-sm font-bold text-foreground">
          Log Extended Sector Activity
        </h2>
        <div>
          <Label className="text-xs font-semibold">
            Cooperative Sector Vertical
          </Label>
          <Select value={selectedSector} onValueChange={setSelectedSector}>
            <SelectTrigger
              aria-label="Select extended sector vertical"
              className="mt-1"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXTENDED_SECTOR_TYPES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="ext-activity" className="text-xs font-semibold">
            Activity / Batch / Wet-Stock Dip Summary *
          </Label>
          <Input
            id="ext-activity"
            placeholder="e.g., Fresh Tilapia Harvest — 350kg"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="mt-1 h-9 text-xs"
          />
        </div>
        <div>
          <Label htmlFor="ext-amount" className="text-xs font-semibold">
            Valuation ({currencySymbol})
          </Label>
          <Input
            id="ext-amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 h-9 font-mono text-xs"
          />
        </div>
        <Button type="submit" size="sm" className="w-full">
          Record Sector Operation
        </Button>
      </form>

      <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-foreground">
          Extended Sector Operations Ledger (11 Verticals)
        </h2>
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs"
            >
              <div className="space-y-1">
                <StatusBadge label={log.sectorType} tone="info" />
                <p className="font-bold text-foreground">
                  {log.activitySummary}
                </p>
              </div>
              <span className="font-mono font-semibold text-foreground">
                {formatCurrency(log.amountNaira, currencySymbol)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
