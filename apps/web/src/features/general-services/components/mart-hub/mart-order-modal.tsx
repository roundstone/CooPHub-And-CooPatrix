'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  BuyerType,
  MartListing,
  MartOrderRecord,
  MartPaymentMethod,
} from './mart-types';

interface MartOrderModalProps {
  listing: MartListing | null;
  currencySymbol: string;
  onClose: () => void;
  onConfirmOrder: (order: MartOrderRecord) => void;
}

export function MartOrderModal({
  listing,
  currencySymbol,
  onClose,
  onConfirmOrder,
}: MartOrderModalProps) {
  const [buyerType, setBuyerType] = React.useState<BuyerType>('MEMBER');
  const [buyerName, setBuyerName] = React.useState('Hajiya Amina Yusuf');
  const [qty, setQty] = React.useState('2');
  const [paymentMethod, setPaymentMethod] =
    React.useState<MartPaymentMethod>('FULL_PAYMENT');
  const [installmentMonths, setInstallmentMonths] = React.useState('3');

  React.useEffect(() => {
    if (buyerType === 'NON_MEMBER' && paymentMethod === 'CREDIT_PAY_LATER') {
      setPaymentMethod('FULL_PAYMENT');
    }
  }, [buyerType, paymentMethod]);

  if (!listing) return null;

  const parsedQty = Math.max(1, Math.min(listing.availableQty, Number(qty) || 1));
  const unitPrice =
    buyerType === 'MEMBER'
      ? listing.memberPriceNaira
      : listing.nonMemberPriceNaira;
  const totalAmount = parsedQty * unitPrice;
  const marketSavings = parsedQty * (listing.marketPriceNaira - unitPrice);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      toast.error('Enter the buyer name.');
      return;
    }
    if (buyerType === 'NON_MEMBER' && paymentMethod === 'CREDIT_PAY_LATER') {
      toast.error('Credit / Pay Later is available for Cooperative Members only.');
      return;
    }

    const order: MartOrderRecord = {
      id: `ORD-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      payeeCooperative: listing.vendorCoop,
      buyerType,
      buyerName: buyerName.trim(),
      quantity: parsedQty,
      unitPriceApplied: unitPrice,
      totalAmountNaira: totalAmount,
      paymentMethod,
      installmentMonths:
        paymentMethod === 'INSTALLMENT' ? Number(installmentMonths) : undefined,
      paymentStatus:
        paymentMethod === 'FULL_PAYMENT'
          ? 'Paid to Cooperative'
          : paymentMethod === 'INSTALLMENT'
            ? 'Installment Plan Active'
            : 'Credit / Pay Later (Member)',
      orderedAt: new Date().toISOString(),
    };
    onConfirmOrder(order);
    toast.success(
      `Order placed (${order.paymentStatus}) — Pay to ${listing.vendorCoop}: ${formatCurrency(totalAmount, currencySymbol, 0)}.`,
    );
    onClose();
  };

  return (
    <Dialog open={Boolean(listing)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Order &amp; Pay to Cooperative</DialogTitle>
          <DialogDescription>
            {listing.title} · Payee: <strong>{listing.vendorCoop}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Buyer Category *</Label>
              <Select
                value={buyerType}
                onValueChange={(v) => setBuyerType(v as BuyerType)}
              >
                <SelectTrigger aria-label="Mart buyer category" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEMBER">Cooperative Member</SelectItem>
                  <SelectItem value="NON_MEMBER">Non-Member Buyer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ord-buyer" className="text-xs font-semibold">
                Buyer Name *
              </Label>
              <Input
                id="ord-buyer"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="h-9 text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ord-qty" className="text-xs font-semibold">
                Quantity ({listing.unitLabel}) *
              </Label>
              <Input
                id="ord-qty"
                type="number"
                min={1}
                max={listing.availableQty}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="h-9 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">
                Payment Method (Pay to Cooperative) *
              </Label>
              <Select
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as MartPaymentMethod)}
              >
                <SelectTrigger aria-label="Mart payment method" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FULL_PAYMENT">
                    Full Payment (To Cooperative)
                  </SelectItem>
                  <SelectItem value="INSTALLMENT">
                    Installment Payment
                  </SelectItem>
                  {buyerType === 'MEMBER' && (
                    <SelectItem value="CREDIT_PAY_LATER">
                      Credit / Pay Later (Members Only)
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {paymentMethod === 'INSTALLMENT' && (
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Installment Plan</Label>
              <Select
                value={installmentMonths}
                onValueChange={setInstallmentMonths}
              >
                <SelectTrigger aria-label="Installment plan months" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 Monthly Installments</SelectItem>
                  <SelectItem value="3">3 Monthly Installments</SelectItem>
                  <SelectItem value="6">6 Monthly Installments</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="rounded-xl border border-border bg-card-subtle/40 p-3 space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Applied Rate ({buyerType === 'MEMBER' ? 'Member' : 'Non-Member'}):
              </span>
              <span className="font-mono font-bold text-foreground">
                {formatCurrency(unitPrice, currencySymbol, 0)} / {listing.unitLabel}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Payable to Cooperative:</span>
              <span className="font-mono font-bold text-primary">
                {formatCurrency(totalAmount, currencySymbol, 0)}
              </span>
            </div>
            {marketSavings > 0 && (
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                Saves {formatCurrency(marketSavings, currencySymbol, 0)} vs. open market price (
                {formatCurrency(listing.marketPriceNaira, currencySymbol, 0)})
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Confirm Order to Cooperative</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
