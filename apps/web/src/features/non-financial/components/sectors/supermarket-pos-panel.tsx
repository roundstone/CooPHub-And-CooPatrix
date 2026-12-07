'use client';

import * as React from 'react';
import { Lock, PackagePlus } from 'lucide-react';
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
import type { PosReceipt } from './sector-types';

const MEMBER_CREDIT_LIMIT_NAIRA = 250000;

interface SupermarketPosPanelProps {
  receipts: PosReceipt[];
  currencySymbol: string;
  onCompleteSale: (sale: Omit<PosReceipt, 'id' | 'receiptNo'>) => void;
}

export function SupermarketPosPanel({
  receipts,
  currencySymbol,
  onCompleteSale,
}: SupermarketPosPanelProps) {
  const [posItemName, setPosItemName] = React.useState(
    '5L Cold-Pressed Groundnut Oil',
  );
  const [posQty, setPosQty] = React.useState('3');
  const [posUnitPrice, setPosUnitPrice] = React.useState('14500');
  const [posMode, setPosMode] = React.useState<'Cash' | 'Member Credit'>('Cash');
  const [tillClosed, setTillClosed] = React.useState(false);

  const cashTotal = receipts
    .filter((r) => r.paymentMode === 'Cash')
    .reduce((s, r) => s + r.totalNaira, 0);
  const creditTotal = receipts
    .filter((r) => r.paymentMode === 'Member Credit')
    .reduce((s, r) => s + r.totalNaira, 0);
  const totalLoyaltyPts = receipts.reduce(
    (s, r) => s + r.loyaltyPointsAwarded,
    0,
  );

  const handleSubmitSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (tillClosed) {
      toast.error('Daily till is closed for reconciliation.');
      return;
    }
    const qty = Math.max(1, Number(posQty) || 1);
    const price = Math.max(100, Number(posUnitPrice) || 100);
    const total = qty * price;
    if (posMode === 'Member Credit' && total > MEMBER_CREDIT_LIMIT_NAIRA) {
      toast.error(
        `Member Credit sale exceeds limit (${formatCurrency(MEMBER_CREDIT_LIMIT_NAIRA, currencySymbol, 0)}).`,
      );
      return;
    }
    onCompleteSale({
      itemName: posItemName.trim() || 'Cooperative Retail Item',
      quantity: qty,
      totalNaira: total,
      loyaltyPointsAwarded: Math.floor(total / 1000),
      paymentMode: posMode,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmitSale}
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-foreground">
              Cashier POS Terminal
            </h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              onClick={() =>
                toast.success('Submitted supermarket stock re-order request.')
              }
            >
              <PackagePlus className="me-1 h-3 w-3" />
              Re-order Stock
            </Button>
          </div>
          <div>
            <Label htmlFor="pos-item" className="text-xs font-semibold">
              Product / Barcode Item
            </Label>
            <Input
              id="pos-item"
              value={posItemName}
              onChange={(e) => setPosItemName(e.target.value)}
              className="mt-1 h-9 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="pos-qty" className="text-xs font-semibold">
                Qty
              </Label>
              <Input
                id="pos-qty"
                type="number"
                value={posQty}
                onChange={(e) => setPosQty(e.target.value)}
                className="mt-1 h-9 font-mono text-xs"
              />
            </div>
            <div>
              <Label htmlFor="pos-price" className="text-xs font-semibold">
                Unit Price ({currencySymbol})
              </Label>
              <Input
                id="pos-price"
                type="number"
                value={posUnitPrice}
                onChange={(e) => setPosUnitPrice(e.target.value)}
                className="mt-1 h-9 font-mono text-xs"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs font-semibold">
              Tender Mode (Credit Limit:{' '}
              {formatCurrency(MEMBER_CREDIT_LIMIT_NAIRA, currencySymbol, 0)})
            </Label>
            <Select
              value={posMode}
              onValueChange={(v) => setPosMode(v as 'Cash' | 'Member Credit')}
            >
              <SelectTrigger aria-label="POS payment mode" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Member Credit">Member Credit</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            type="submit"
            size="sm"
            className="w-full"
            disabled={tillClosed}
          >
            Complete POS Sale &amp; Award Points
          </Button>
        </form>

        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-foreground">
              Till Roll, Loyalty &amp; Close-of-Business Reconciliation
            </h2>
            <Button
              type="button"
              size="sm"
              variant={tillClosed ? 'outline' : 'default'}
              onClick={() => {
                setTillClosed((prev) => !prev);
                toast.success(
                  tillClosed
                    ? 'Re-opened supermarket till.'
                    : 'Closed daily till & posted Z-Report reconciliation.',
                );
              }}
            >
              <Lock className="me-1.5 h-3.5 w-3.5" />
              {tillClosed ? 'Re-open Till' : 'Close of Business Till'}
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
              <span className="text-[11px] text-muted-foreground">Cash Sales</span>
              <p className="font-mono font-bold text-foreground">
                {formatCurrency(cashTotal, currencySymbol, 0)}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
              <span className="text-[11px] text-muted-foreground">Member Credit</span>
              <p className="font-mono font-bold text-foreground">
                {formatCurrency(creditTotal, currencySymbol, 0)}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
              <span className="text-[11px] text-muted-foreground">Loyalty Awarded</span>
              <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                +{totalLoyaltyPts} Pts
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {receipts.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-primary">
                    {r.receiptNo}
                  </span>{' '}
                  · <span className="font-bold">{r.itemName}</span> (x
                  {r.quantity})
                  <p className="text-muted-foreground">
                    Payment: {r.paymentMode} · Total:{' '}
                    {formatCurrency(r.totalNaira, currencySymbol)}
                  </p>
                </div>
                <StatusBadge
                  label={`+${r.loyaltyPointsAwarded} Loyalty Pts`}
                  tone="success"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
