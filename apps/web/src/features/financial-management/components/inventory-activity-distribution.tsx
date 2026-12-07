'use client';

import * as React from 'react';
import { PackageCheck } from 'lucide-react';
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
import type { KadunaCooperativeRecord } from '@/stores/use-kaduna-demo-store';

export const COOPERATIVE_ACTIVITIES = [
  'Agro-Processing & Cold-Chain',
  'Produce Aggregation & Warehousing',
  'Fertilizer & Dry-Season Input Distribution',
  'Livestock & Dairy Operations',
  'Crafts & Artisan Production',
  'Super-Mart Hub & Logistics',
  'General Cooperative Administration',
] as const;

export interface StockItem {
  id: string;
  sku: string;
  name: string;
  quantityOnHand: number;
  reorderLevel: number;
  linkedActivity: string;
  beneficiaryCooperative: string;
}

export interface StockDistributionRecord {
  id: string;
  sku: string;
  itemName: string;
  quantity: number;
  linkedActivity: string;
  beneficiaryCooperative: string;
  distributedAt: string;
}

interface InventoryActivityDistributionProps {
  stockItems: StockItem[];
  cooperatives: KadunaCooperativeRecord[];
  distributions: StockDistributionRecord[];
  onDistributeStock: (payload: {
    stockId: string;
    quantity: number;
    linkedActivity: string;
    beneficiaryCooperative: string;
  }) => void;
}

export function InventoryActivityDistribution({
  stockItems,
  cooperatives,
  distributions,
  onDistributeStock,
}: InventoryActivityDistributionProps) {
  const [selectedStockId, setSelectedStockId] = React.useState(
    stockItems[0]?.id ?? '',
  );
  const [distQty, setDistQty] = React.useState('10');
  const [distActivity, setDistActivity] = React.useState<string>(
    COOPERATIVE_ACTIVITIES[2],
  );
  const [distCoopName, setDistCoopName] = React.useState(
    cooperatives[0]?.name ?? 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
  );

  const selectedItem =
    stockItems.find((s) => s.id === selectedStockId) ?? stockItems[0];

  const handleDistribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const qty = Math.max(1, Number(distQty) || 0);
    if (qty > selectedItem.quantityOnHand) {
      toast.error(
        `Only ${selectedItem.quantityOnHand} units of ${selectedItem.name} available in stock.`,
      );
      return;
    }
    onDistributeStock({
      stockId: selectedItem.id,
      quantity: qty,
      linkedActivity: distActivity,
      beneficiaryCooperative: distCoopName,
    });
    toast.success(
      `Issued ${qty} units of ${selectedItem.name} to ${distCoopName} (${distActivity}).`,
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      <div>
        <h2 className="text-sm font-bold text-foreground">
          Warehouse Stock, Re-order Monitor &amp; Cooperative Activity Distribution
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Link non-financial inventory (fertilizers, dairy cans, inputs) to
          beneficiary cooperatives and specific sector activities.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stockItems.map((item) => {
          const low = item.quantityOnHand < item.reorderLevel;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-border/70 bg-background p-4 text-xs"
            >
              <div className="space-y-0.5">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {item.sku}
                </span>
                <p className="font-bold text-foreground">{item.name}</p>
                <p className="text-[11px] text-primary font-medium">
                  Activity: {item.linkedActivity}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Beneficiary: {item.beneficiaryCooperative} · Re-order:{' '}
                  {item.reorderLevel}
                </p>
              </div>
              <div className="text-end">
                <p className="font-mono text-lg font-bold text-foreground">
                  {item.quantityOnHand}
                </p>
                <StatusBadge
                  label={low ? 'Below Re-order' : 'Healthy Stock'}
                  tone={low ? 'warning' : 'success'}
                />
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleDistribute}
        className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-border bg-card-subtle/40 p-4 text-xs sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-3 space-y-1">
          <Label className="text-[11px] font-semibold">Inventory Item</Label>
          <Select value={selectedStockId} onValueChange={setSelectedStockId}>
            <SelectTrigger aria-label="Distribution stock item" className="h-8 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stockItems.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name} ({item.quantityOnHand})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2 space-y-1">
          <Label htmlFor="dist-stock-qty" className="text-[11px] font-semibold">
            Qty Issued
          </Label>
          <Input
            id="dist-stock-qty"
            type="number"
            min={1}
            value={distQty}
            onChange={(e) => setDistQty(e.target.value)}
            className="h-8 bg-card font-mono text-xs"
          />
        </div>

        <div className="sm:col-span-3 space-y-1">
          <Label className="text-[11px] font-semibold">
            Linked Cooperative Activity
          </Label>
          <Select value={distActivity} onValueChange={setDistActivity}>
            <SelectTrigger aria-label="Distribution linked activity" className="h-8 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COOPERATIVE_ACTIVITIES.map((act) => (
                <SelectItem key={act} value={act}>
                  {act}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2 space-y-1">
          <Label className="text-[11px] font-semibold">
            Beneficiary Cooperative
          </Label>
          <Select value={distCoopName} onValueChange={setDistCoopName}>
            <SelectTrigger aria-label="Beneficiary cooperative" className="h-8 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cooperatives.map((c) => (
                <SelectItem key={c.id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2">
          <Button type="submit" size="sm" className="h-8 w-full text-xs">
            <PackageCheck className="me-1 h-3.5 w-3.5" />
            Issue Stock
          </Button>
        </div>
      </form>

      {distributions.length > 0 && (
        <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
          {distributions.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3"
            >
              <div>
                <span className="font-mono font-bold text-primary">{d.sku}</span>{' '}
                <strong className="text-foreground">
                  {d.quantity}× {d.itemName}
                </strong>
                <p className="text-[11px] text-muted-foreground">
                  Beneficiary: {d.beneficiaryCooperative} · Activity:{' '}
                  {d.linkedActivity}
                </p>
              </div>
              <StatusBadge label="Distributed to Activity" tone="success" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
