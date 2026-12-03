'use client';

/**
 * Screen IDs: MH-01..MH-04
 * Coopatrix Phase 10 — Cooperators' Virtual Mart Hub (Catalog, Inquiry/Order),
 * Admin Vendor Onboarding & Listing Approval Queue, and Vendor Portal.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Package,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { toast } from 'sonner';

type MartTab = 'catalog' | 'vendor' | 'approvals';

interface MartListing {
  id: string;
  title: string;
  vendorCoop: string;
  sector: 'Produce' | 'Dairy' | 'Crafts';
  unitLabel: string;
  unitPriceNaira: number;
  availableQty: number;
  status: 'Live on Mart Hub' | 'Pending Admin Approval' | 'Rejected';
}

const INITIAL_LISTINGS: MartListing[] = [
  {
    id: 'MKT-01',
    title: 'Grade-A White Maize (Dry-Season Harvest)',
    vendorCoop: 'Zazzau Sunrise Multipurpose Cooperative',
    sector: 'Produce',
    unitLabel: '100kg Bag',
    unitPriceNaira: 68000,
    availableQty: 240,
    status: 'Live on Mart Hub',
  },
  {
    id: 'MKT-02',
    title: 'Pasteurized Fresh Cow Milk (Chilled Bulk)',
    vendorCoop: 'Rigachikun Dairy Cooperative Society',
    sector: 'Dairy',
    unitLabel: 'Litre',
    unitPriceNaira: 1150,
    availableQty: 1800,
    status: 'Live on Mart Hub',
  },
  {
    id: 'MKT-03',
    title: 'Handwoven Raffia & Leather Market Baskets',
    vendorCoop: 'Kaduna Women Enterprise Cooperative',
    sector: 'Crafts',
    unitLabel: 'Unit',
    unitPriceNaira: 7500,
    availableQty: 85,
    status: 'Pending Admin Approval',
  },
];

export function MartHubScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();

  const [activeTab, setActiveTab] = React.useState<MartTab>('catalog');
  const [listings, setListings] =
    React.useState<MartListing[]>(INITIAL_LISTINGS);
  const [sectorFilter, setSectorFilter] = React.useState('ALL');
  const [orderCount, setOrderCount] = React.useState(0);

  // Vendor listing form
  const [title, setTitle] = React.useState('');
  const [sector, setSector] = React.useState<'Produce' | 'Dairy' | 'Crafts'>(
    'Produce',
  );
  const [unitLabel, setUnitLabel] = React.useState('kg');
  const [unitPrice, setUnitPrice] = React.useState('2500');
  const [availableQty, setAvailableQty] = React.useState('100');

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

  const handlePlaceOrder = (listing: MartListing) => {
    setOrderCount((c) => c + 1);
    toast.success(
      `Placed buyer inquiry/order for "${listing.title}" from ${listing.vendorCoop}.`,
    );
  };

  const handleSubmitListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a product title.');
      return;
    }
    const created: MartListing = {
      id: `MKT-0${listings.length + 1}`,
      title: title.trim(),
      vendorCoop: activeCooperativeName,
      sector,
      unitLabel: unitLabel.trim() || 'Unit',
      unitPriceNaira: Math.max(100, Number(unitPrice) || 100),
      availableQty: Math.max(1, Number(availableQty) || 1),
      status: 'Pending Admin Approval',
    };
    setListings((prev) => [created, ...prev]);
    setTitle('');
    toast.success(`Submitted "${created.title}" to Mart Hub Approval Queue.`);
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
          description="Browse domestic and export cooperative produce, dairy, and crafts in countable or uncountable units, submit vendor listings, and approve marketplace onboarding."
          statusLabel={`${liveListings.length} Live Listings · ${orderCount} Orders`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/general-services/extended">
                Hire Purchase, Insurance &amp; CooPHuB Sync
              </Link>
            </Button>
          }
        />

        {/* Tabs */}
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
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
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
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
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
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'approvals'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Admin Approval Queue ({pendingListings.length})
          </button>
        </div>

        {/* Tab 1: Catalog (MH-01..MH-02) */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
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
                  className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge label={item.sector} tone="info" />
                    <span className="font-mono text-xs font-bold text-emerald-700">
                      {formatCurrency(
                        item.unitPriceNaira,
                        activeCountry.currencySymbol,
                      )}{' '}
                      / {item.unitLabel}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {item.vendorCoop} · {item.availableQty.toLocaleString()}{' '}
                      {item.unitLabel}(s) available
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    onClick={() => handlePlaceOrder(item)}
                  >
                    Send Order / Buyer Inquiry
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Vendor Portal (MH-04) */}
        {activeTab === 'vendor' && (
          <form
            onSubmit={handleSubmitListing}
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 max-w-2xl"
          >
            <div className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">
                Publish New Product to Cooperators&apos; Mart Hub
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  onValueChange={(v) =>
                    setSector(v as 'Produce' | 'Dairy' | 'Crafts')
                  }
                >
                  <SelectTrigger aria-label="Product sector" className="mt-1">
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
                  Unit (Countable or Uncountable)
                </Label>
                <Input
                  id="mh-unit"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="mh-price" className="text-xs font-semibold">
                  Unit Price ({activeCountry.currencySymbol})
                </Label>
                <Input
                  id="mh-price"
                  type="number"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="mh-qty" className="text-xs font-semibold">
                  Available Stock Quantity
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
            <Button type="submit" size="sm">
              Submit Listing for Approval
            </Button>
          </form>
        )}

        {/* Tab 3: Admin Approval Queue (MH-03) */}
        {activeTab === 'approvals' && (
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
                        <span className="font-bold text-foreground">
                          {item.title}
                        </span>
                        <StatusBadge label={item.sector} tone="info" />
                      </div>
                      <p className="text-muted-foreground">
                        {item.vendorCoop} ·{' '}
                        {formatCurrency(
                          item.unitPriceNaira,
                          activeCountry.currencySymbol,
                        )}{' '}
                        / {item.unitLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          handleApproval(item.id, 'Live on Mart Hub')
                        }
                      >
                        <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                        Approve &amp; Publish
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleApproval(item.id, 'Rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </RequirePermission>
  );
}
