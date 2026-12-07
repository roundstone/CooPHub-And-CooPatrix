'use client';

/**
 * Screen IDs: MH-01..MH-04
 * Coopatrix Phase 10 — Cooperators' Virtual Mart Hub (3-tier Member/Non-Member/Market pricing,
 * Pay-to-Cooperative checkout with Installments & Member-only Credit/Pay Later),
 * Admin Vendor Onboarding & Listing Approval Queue, and Vendor Product Management.
 */

import * as React from 'react';
import Link from 'next/link';
import { Package, ShoppingBag, Store } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  INITIAL_MART_LISTINGS,
  type MartListing,
  type MartOrderRecord,
  type MartTab,
} from './mart-hub/mart-types';
import { MartOrderModal } from './mart-hub/mart-order-modal';
import { MartVendorPanel } from './mart-hub/mart-vendor-panel';
import { MartApprovalsPanel } from './mart-hub/mart-approvals-panel';

export function MartHubScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();

  const [activeTab, setActiveTab] = React.useState<MartTab>('catalog');
  const [listings, setListings] = React.useState<MartListing[]>(
    INITIAL_MART_LISTINGS,
  );
  const [sectorFilter, setSectorFilter] = React.useState('ALL');
  const [orders, setOrders] = React.useState<MartOrderRecord[]>([]);
  const [orderingListing, setOrderingListing] =
    React.useState<MartListing | null>(null);

  const liveListings = React.useMemo(
    () =>
      listings.filter(
        (l) =>
          l.status === 'Live on Mart Hub' &&
          (sectorFilter === 'ALL' || l.sector === sectorFilter),
      ),
    [listings, sectorFilter],
  );

  const pendingListings = React.useMemo(
    () => listings.filter((l) => l.status === 'Pending Admin Approval'),
    [listings],
  );

  const handleConfirmOrder = (order: MartOrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setListings((prev) =>
      prev.map((l) =>
        l.id === order.listingId
          ? { ...l, availableQty: Math.max(0, l.availableQty - order.quantity) }
          : l,
      ),
    );
  };

  const handleApproval = (
    id: string,
    decision: 'Live on Mart Hub' | 'Rejected',
  ) => {
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: decision } : l)),
    );
    toast.success(
      decision === 'Live on Mart Hub'
        ? 'Listing approved and published to Cooperators Mart Hub.'
        : 'Listing rejected.',
    );
  };

  return (
    <RequirePermission anyPermissions={['mart_hub.approve', 'mart_hub.vendor']}>
      <div className="space-y-6" data-screen-id="MH-01">
        <PageHeader
          screenId="MH-01"
          title="Cooperators' Virtual Mart Hub & Vendor Marketplace"
          description="Sell to members and non-members with 3-tier pricing (Member < Non-Member < Market), pay to the cooperative via full payment, installments, or member-only credit/pay later."
          statusLabel={`${liveListings.length} Live Listings · ${orders.length} Orders`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/general-services/extended">
                Hire Purchase, Insurance &amp; CooPHuB Sync
              </Link>
            </Button>
          }
        />

        <div
          role="tablist"
          aria-label="Cooperators Mart Hub tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Virtual Mart Catalog
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vendor'}
            onClick={() => setActiveTab('vendor')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'vendor'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Vendor Portal &amp; Listings
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'approvals'}
            onClick={() => setActiveTab('approvals')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'approvals'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Admin Approval Queue ({pendingListings.length})
          </button>
        </div>

        {activeTab === 'catalog' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
              <span className="text-xs font-semibold text-foreground">
                Filter Marketplace by Sector
              </span>
              <div className="w-48">
                <Select value={sectorFilter} onValueChange={setSectorFilter}>
                  <SelectTrigger aria-label="Filter mart listings by sector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Sectors</SelectItem>
                    <SelectItem value="Produce">Produce</SelectItem>
                    <SelectItem value="Dairy">Dairy</SelectItem>
                    <SelectItem value="Crafts">Crafts</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {liveListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <StatusBadge label={item.sector} tone="info" />
                      <span className="text-[11px] text-muted-foreground line-through font-mono">
                        Market: {formatCurrency(item.marketPriceNaira, activeCountry.currencySymbol, 0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {item.vendorCoop} · {item.availableQty.toLocaleString()} {item.unitLabel}(s)
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-card-subtle/40 p-2.5 text-[11px]">
                      <div>
                        <span className="text-muted-foreground">Member Rate</span>
                        <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(item.memberPriceNaira, activeCountry.currencySymbol, 0)} / {item.unitLabel}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Non-Member Rate</span>
                        <p className="font-mono font-semibold text-foreground">
                          {formatCurrency(item.nonMemberPriceNaira, activeCountry.currencySymbol, 0)} / {item.unitLabel}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    disabled={item.availableQty <= 0}
                    onClick={() => setOrderingListing(item)}
                  >
                    Order &amp; Pay to Cooperative
                  </Button>
                </div>
              ))}
            </div>

            {orders.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
                <h2 className="text-sm font-bold text-foreground">
                  Cooperative Mart Orders &amp; Payment Ledger ({orders.length})
                </h2>
                <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
                  {orders.map((ord) => (
                    <div key={ord.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                      <div>
                        <span className="font-bold text-foreground">
                          {ord.quantity}× {ord.listingTitle}
                        </span>
                        <p className="text-[11px] text-muted-foreground">
                          Buyer: {ord.buyerName} ({ord.buyerType === 'MEMBER' ? 'Member' : 'Non-Member'}) · Payee: {ord.payeeCooperative}
                        </p>
                      </div>
                      <div className="text-end space-y-1">
                        <p className="font-mono font-bold text-foreground">
                          {formatCurrency(ord.totalAmountNaira, activeCountry.currencySymbol, 0)}
                        </p>
                        <StatusBadge label={ord.paymentStatus} tone="success" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'vendor' && (
          <MartVendorPanel
            listings={listings}
            activeCooperativeName={activeCooperativeName}
            currencySymbol={activeCountry.currencySymbol}
            onAddListing={(created) => setListings((prev) => [created, ...prev])}
            onUpdateListing={(id, patch) =>
              setListings((prev) =>
                prev.map((l) => (l.id === id ? { ...l, ...patch } : l)),
              )
            }
          />
        )}

        {activeTab === 'approvals' && (
          <MartApprovalsPanel
            pendingListings={pendingListings}
            currencySymbol={activeCountry.currencySymbol}
            onApproveOrReject={handleApproval}
          />
        )}

        <MartOrderModal
          listing={orderingListing}
          currencySymbol={activeCountry.currencySymbol}
          onClose={() => setOrderingListing(null)}
          onConfirmOrder={handleConfirmOrder}
        />
      </div>
    </RequirePermission>
  );
}
