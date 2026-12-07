'use client';

import * as React from 'react';
import { Palette, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { CraftRegistration, ProduceDelivery } from './sector-types';

interface ProduceCraftsPanelProps {
  deliveries: ProduceDelivery[];
  crafts: CraftRegistration[];
  currencySymbol: string;
  onAddDelivery: (commodity: string, weightKg: number) => void;
  onSettleDelivery: (id: string) => void;
  onRegisterCraft: (craft: Omit<CraftRegistration, 'id' | 'itemCode'>) => void;
}

export function ProduceCraftsPanel({
  deliveries,
  crafts,
  currencySymbol,
  onAddDelivery,
  onSettleDelivery,
  onRegisterCraft,
}: ProduceCraftsPanelProps) {
  const [commodityInput, setCommodityInput] = React.useState('');
  const [weightInput, setWeightInput] = React.useState('250');

  const [craftMember, setCraftMember] = React.useState('Hajiya Zainab Umar');
  const [craftMemberId, setCraftMemberId] = React.useState('ZSM-2026-009');
  const [craftPhone, setCraftPhone] = React.useState('+234 803 551 0922');
  const [craftProduct, setCraftProduct] = React.useState('');
  const [craftSize, setCraftSize] = React.useState('45cm × 30cm');
  const [craftPrice, setCraftPrice] = React.useState('8500');

  const handleRecordDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commodityInput.trim()) {
      toast.error('Please enter the delivered commodity.');
      return;
    }
    onAddDelivery(commodityInput.trim(), Math.max(10, Number(weightInput) || 100));
    setCommodityInput('');
  };

  const handleAddCraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!craftProduct.trim()) {
      toast.error('Enter the craft or natural resource product name.');
      return;
    }
    onRegisterCraft({
      memberName: craftMember.trim(),
      memberIdNumber: craftMemberId.trim(),
      contactPhone: craftPhone.trim(),
      productName: craftProduct.trim(),
      dimensionsOrSize: craftSize.trim() || 'Standard',
      estimatedPriceNaira: Math.max(500, Number(craftPrice) || 500),
    });
    setCraftProduct('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleRecordDelivery}
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              Record Member Produce Delivery
            </h2>
          </div>
          <div>
            <Label htmlFor="prd-commodity" className="text-xs font-semibold">
              Commodity / Lot *
            </Label>
            <Input
              id="prd-commodity"
              placeholder="e.g., Dried Split Ginger"
              value={commodityInput}
              onChange={(e) => setCommodityInput(e.target.value)}
              className="mt-1 h-9 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="prd-weight" className="text-xs font-semibold">
              Delivered Weight (kg)
            </Label>
            <Input
              id="prd-weight"
              type="number"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="mt-1 h-9 font-mono text-xs"
            />
          </div>
          <Button type="submit" size="sm" className="w-full">
            Tag &amp; Weigh Delivery
          </Button>
        </form>

        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-foreground">
            Member Produce Commission &amp; Net Payout Ledger
          </h2>
          <div className="space-y-3">
            {deliveries.map((d) => {
              const net = d.grossSaleNaira - d.deductionsNaira;
              return (
                <div
                  key={d.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">
                        {d.tagNumber}
                      </span>
                      <span className="font-bold text-foreground">
                        {d.commodity} ({d.weightKg}kg · {d.grade})
                      </span>
                      <StatusBadge
                        label={d.status}
                        tone={d.status === 'Payout Settled' ? 'success' : 'warning'}
                      />
                    </div>
                    <p className="text-muted-foreground">
                      Member: {d.memberName} · Gross:{' '}
                      {formatCurrency(d.grossSaleNaira, currencySymbol)} · Net
                      Payout: {formatCurrency(net, currencySymbol)}
                    </p>
                  </div>
                  {d.status === 'Pending Sale' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onSettleDelivery(d.id)}
                    >
                      Settle Payout
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleAddCraft}
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3"
        >
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              Register Arts, Crafts &amp; Natural Resources
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="col-span-2">
              <Label htmlFor="crf-name" className="text-[11px] font-semibold">
                Product Name *
              </Label>
              <Input
                id="crf-name"
                placeholder="e.g., Handwoven Raffia Basket"
                value={craftProduct}
                onChange={(e) => setCraftProduct(e.target.value)}
                className="mt-1 h-8 text-xs"
              />
            </div>
            <div>
              <Label htmlFor="crf-member" className="text-[11px] font-semibold">
                Member Name *
              </Label>
              <Input
                id="crf-member"
                value={craftMember}
                onChange={(e) => setCraftMember(e.target.value)}
                className="mt-1 h-8 text-xs"
              />
            </div>
            <div>
              <Label htmlFor="crf-id" className="text-[11px] font-semibold">
                Member ID
              </Label>
              <Input
                id="crf-id"
                value={craftMemberId}
                onChange={(e) => setCraftMemberId(e.target.value)}
                className="mt-1 h-8 font-mono text-xs"
              />
            </div>
            <div>
              <Label htmlFor="crf-phone" className="text-[11px] font-semibold">
                Contact Phone
              </Label>
              <Input
                id="crf-phone"
                value={craftPhone}
                onChange={(e) => setCraftPhone(e.target.value)}
                className="mt-1 h-8 text-xs"
              />
            </div>
            <div>
              <Label htmlFor="crf-size" className="text-[11px] font-semibold">
                Size / Dimensions
              </Label>
              <Input
                id="crf-size"
                value={craftSize}
                onChange={(e) => setCraftSize(e.target.value)}
                className="mt-1 h-8 text-xs"
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="crf-price" className="text-[11px] font-semibold">
                Reserve Price ({currencySymbol})
              </Label>
              <Input
                id="crf-price"
                type="number"
                value={craftPrice}
                onChange={(e) => setCraftPrice(e.target.value)}
                className="mt-1 h-8 font-mono text-xs"
              />
            </div>
          </div>
          <Button type="submit" size="sm" className="w-full">
            Register &amp; Generate Code
          </Button>
        </form>

        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
          <h2 className="text-sm font-bold text-foreground">
            Registered Crafts &amp; Natural Resource Items ({crafts.length})
          </h2>
          <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
            {crafts.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div>
                  <span className="font-mono font-bold text-primary">
                    {c.itemCode}
                  </span>{' '}
                  · <strong className="text-foreground">{c.productName}</strong> ({c.dimensionsOrSize})
                  <p className="text-[11px] text-muted-foreground">
                    {c.memberName} ({c.memberIdNumber}) · {c.contactPhone}
                  </p>
                </div>
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(c.estimatedPriceNaira, currencySymbol, 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
