'use client';

import * as React from 'react';
import { Pencil, Plus } from 'lucide-react';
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
import type { MartListing } from './mart-types';

interface MartVendorPanelProps {
  listings: MartListing[];
  activeCooperativeName: string;
  currencySymbol: string;
  onAddListing: (listing: MartListing) => void;
  onUpdateListing: (id: string, patch: Partial<MartListing>) => void;
}

export function MartVendorPanel({
  listings,
  activeCooperativeName,
  currencySymbol,
  onAddListing,
  onUpdateListing,
}: MartVendorPanelProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [sector, setSector] = React.useState<'Produce' | 'Dairy' | 'Crafts'>(
    'Produce',
  );
  const [unitLabel, setUnitLabel] = React.useState('kg');
  const [marketPrice, setMarketPrice] = React.useState('3500');
  const [nonMemberPrice, setNonMemberPrice] = React.useState('3000');
  const [memberPrice, setMemberPrice] = React.useState('2500');
  const [availableQty, setAvailableQty] = React.useState('100');

  const startEdit = (item: MartListing) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSector(item.sector);
    setUnitLabel(item.unitLabel);
    setMarketPrice(String(item.marketPriceNaira));
    setNonMemberPrice(String(item.nonMemberPriceNaira));
    setMemberPrice(String(item.memberPriceNaira));
    setAvailableQty(String(item.availableQty));
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setMarketPrice('3500');
    setNonMemberPrice('3000');
    setMemberPrice('2500');
    setAvailableQty('100');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a product title.');
      return;
    }
    const mkt = Math.max(100, Number(marketPrice) || 0);
    const nonMem = Math.max(100, Number(nonMemberPrice) || 0);
    const mem = Math.max(100, Number(memberPrice) || 0);
    if (mem >= nonMem || nonMem >= mkt) {
      toast.error(
        'Pricing rule: Member Price must be less than Non-Member Price, and both must be less than Market Price.',
      );
      return;
    }

    if (editingId) {
      onUpdateListing(editingId, {
        title: title.trim(),
        sector,
        unitLabel: unitLabel.trim() || 'Unit',
        marketPriceNaira: mkt,
        nonMemberPriceNaira: nonMem,
        memberPriceNaira: mem,
        availableQty: Math.max(1, Number(availableQty) || 1),
      });
      toast.success(`Updated vendor product "${title.trim()}".`);
      resetForm();
      return;
    }

    const created: MartListing = {
      id: `MKT-${Date.now()}`,
      title: title.trim(),
      vendorCoop: activeCooperativeName,
      sector,
      unitLabel: unitLabel.trim() || 'Unit',
      marketPriceNaira: mkt,
      nonMemberPriceNaira: nonMem,
      memberPriceNaira: mem,
      availableQty: Math.max(1, Number(availableQty) || 1),
      status: 'Pending Admin Approval',
    };
    onAddListing(created);
    toast.success(`Submitted "${created.title}" to Mart Hub Approval Queue.`);
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              {editingId ? 'Edit Vendor Product' : 'Set Up New Vendor Product'}
            </h2>
          </div>
          {editingId && (
            <Button type="button" variant="outline" size="sm" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="mh-title" className="text-xs font-semibold">
              Product / Commodity Title *
            </Label>
            <Input
              id="mh-title"
              placeholder="e.g., Cold-Pressed Groundnut Oil (20L Jerrycans)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-9 text-xs"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Sector</Label>
            <Select
              value={sector}
              onValueChange={(v) => setSector(v as 'Produce' | 'Dairy' | 'Crafts')}
            >
              <SelectTrigger aria-label="Product sector" className="mt-1 h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Produce">Produce</SelectItem>
                <SelectItem value="Dairy">Dairy</SelectItem>
                <SelectItem value="Crafts">Crafts</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="mh-unit" className="text-xs font-semibold">
              Unit Measure
            </Label>
            <Input
              id="mh-unit"
              value={unitLabel}
              onChange={(e) => setUnitLabel(e.target.value)}
              className="mt-1 h-9 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="mh-member-price" className="text-xs font-semibold">
              Member Price ({currencySymbol}) *
            </Label>
            <Input
              id="mh-member-price"
              type="number"
              value={memberPrice}
              onChange={(e) => setMemberPrice(e.target.value)}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
          <div>
            <Label htmlFor="mh-nonmember-price" className="text-xs font-semibold">
              Non-Member Price ({currencySymbol}) *
            </Label>
            <Input
              id="mh-nonmember-price"
              type="number"
              value={nonMemberPrice}
              onChange={(e) => setNonMemberPrice(e.target.value)}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
          <div>
            <Label htmlFor="mh-market-price" className="text-xs font-semibold">
              Market Price ({currencySymbol}) *
            </Label>
            <Input
              id="mh-market-price"
              type="number"
              value={marketPrice}
              onChange={(e) => setMarketPrice(e.target.value)}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
          <div>
            <Label htmlFor="mh-qty" className="text-xs font-semibold">
              Available Stock
            </Label>
            <Input
              id="mh-qty"
              type="number"
              value={availableQty}
              onChange={(e) => setAvailableQty(e.target.value)}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
        </div>
        <Button type="submit" size="sm" className="w-full">
          {editingId ? 'Save Product Updates' : 'Submit Product for Approval'}
        </Button>
      </form>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3 lg:col-span-7">
        <h2 className="text-sm font-bold text-foreground">
          Manage Vendor Products ({listings.length})
        </h2>
        <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
          {listings.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground">{item.title}</span>
                  <StatusBadge
                    label={item.status}
                    tone={
                      item.status === 'Live on Mart Hub'
                        ? 'success'
                        : item.status === 'Rejected'
                          ? 'danger'
                          : 'warning'
                    }
                  />
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  Member: {formatCurrency(item.memberPriceNaira, currencySymbol, 0)} · Non-Member:{' '}
                  {formatCurrency(item.nonMemberPriceNaira, currencySymbol, 0)} · Market:{' '}
                  {formatCurrency(item.marketPriceNaira, currencySymbol, 0)} · Stock: {item.availableQty}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 px-2.5 text-[11px]"
                onClick={() => startEdit(item)}
              >
                <Pencil className="me-1 h-3 w-3" />
                Edit
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
