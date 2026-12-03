'use client';

/**
 * Screen IDs: FM-05..FM-22
 * Coopatrix Phase 8 — Fixed Assets & Depreciation, Procurement & LPOs,
 * Warehouse Stock & GRN, AP/AR Vouchers & Imprest, Bank Reconciliation & Budgeting.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Building,
  CheckCircle2,
  Landmark,
  PackageCheck,
  Plus,
  Printer,
  Receipt,
  Scale,
  ShoppingCart,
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
import {
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { toast } from 'sonner';

type FinanceOpsTab = 'assets' | 'procurement' | 'vouchers' | 'reconciliation';

interface FixedAssetItem {
  id: string;
  assetCode: string;
  name: string;
  category: string;
  method: 'Straight Line' | 'Reducing Balance';
  costNaira: number;
  accumulatedDepNaira: number;
  annualRatePercent: number;
}

interface PurchaseOrderItem {
  id: string;
  lpoNumber: string;
  supplierName: string;
  itemName: string;
  quantity: number;
  totalNaira: number;
  status: 'LPO Issued' | 'Goods Received (GRN)';
}

interface StockItem {
  id: string;
  sku: string;
  name: string;
  quantityOnHand: number;
  reorderLevel: number;
}

interface VoucherRecord {
  id: string;
  voucherNo: string;
  type: 'AP Payment Voucher' | 'AR Receipt Voucher' | 'Petty Cash Imprest';
  partyName: string;
  amountNaira: number;
  status: 'Pending Approval' | 'Posted to GL';
}

const INITIAL_ASSETS: FixedAssetItem[] = [
  {
    id: 'AST-01',
    assetCode: 'FA-KD-001',
    name: 'Solar-Powered Cold Storage Unit (5-Ton)',
    category: 'Plant & Cold-Chain Equipment',
    method: 'Straight Line',
    costNaira: 12500000,
    accumulatedDepNaira: 1250000,
    annualRatePercent: 10,
  },
  {
    id: 'AST-02',
    assetCode: 'FA-KD-002',
    name: 'Cooperative Delivery Hilux Van',
    category: 'Motor Vehicles',
    method: 'Reducing Balance',
    costNaira: 18000000,
    accumulatedDepNaira: 3600000,
    annualRatePercent: 20,
  },
];

const INITIAL_LPOS: PurchaseOrderItem[] = [
  {
    id: 'LPO-01',
    lpoNumber: 'LPO-2026-041',
    supplierName: 'Zaria Agro-Inputs & Fertilizers Ltd',
    itemName: 'NPK 15:15:15 Fertilizer (50kg Bags)',
    quantity: 120,
    totalNaira: 4200000,
    status: 'LPO Issued',
  },
];

const INITIAL_STOCK: StockItem[] = [
  {
    id: 'STK-01',
    sku: 'AG-NPK-50',
    name: 'NPK 15:15:15 Fertilizer (50kg Bags)',
    quantityOnHand: 35,
    reorderLevel: 50,
  },
  {
    id: 'STK-02',
    sku: 'DA-CAN-25',
    name: 'Stainless Milk Churns (25L)',
    quantityOnHand: 64,
    reorderLevel: 20,
  },
];

const INITIAL_VOUCHERS: VoucherRecord[] = [
  {
    id: 'VCH-01',
    voucherNo: 'PV-2026-108',
    type: 'AP Payment Voucher',
    partyName: 'Zaria Agro-Inputs & Fertilizers Ltd',
    amountNaira: 4200000,
    status: 'Pending Approval',
  },
  {
    id: 'VCH-02',
    voucherNo: 'IMP-2026-019',
    type: 'Petty Cash Imprest',
    partyName: 'Head Office Operations Float',
    amountNaira: 150000,
    status: 'Posted to GL',
  },
];

export function FinanceOperationsScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();

  const [activeTab, setActiveTab] = React.useState<FinanceOpsTab>('assets');
  const [assets, setAssets] = React.useState<FixedAssetItem[]>(INITIAL_ASSETS);
  const [lpos, setLpos] = React.useState<PurchaseOrderItem[]>(INITIAL_LPOS);
  const [stockItems, setStockItems] = React.useState<StockItem[]>(INITIAL_STOCK);
  const [vouchers, setVouchers] =
    React.useState<VoucherRecord[]>(INITIAL_VOUCHERS);

  // Asset creation form
  const [assetName, setAssetName] = React.useState('');
  const [assetCost, setAssetCost] = React.useState('3500000');
  const [assetMethod, setAssetMethod] = React.useState<
    'Straight Line' | 'Reducing Balance'
  >('Straight Line');

  // LPO creation form
  const [lpoSupplier, setLpoSupplier] = React.useState(
    'Zaria Agro-Inputs & Fertilizers Ltd',
  );
  const [lpoQty, setLpoQty] = React.useState('50');
  const [lpoTotal, setLpoTotal] = React.useState('1750000');

  // Bank recon state
  const [bankReconciled, setBankReconciled] = React.useState(false);

  const [printableVoucher, setPrintableVoucher] =
    React.useState<PrintableArtifactMetadata | null>(null);

  const handleRegisterAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) {
      toast.error('Please enter a fixed asset description.');
      return;
    }
    const created: FixedAssetItem = {
      id: `AST-0${assets.length + 1}`,
      assetCode: `FA-KD-00${assets.length + 1}`,
      name: assetName.trim(),
      category: 'Office & Operational Equipment',
      method: assetMethod,
      costNaira: Math.max(1000, Number(assetCost) || 0),
      accumulatedDepNaira: 0,
      annualRatePercent: 15,
    };
    setAssets((prev) => [created, ...prev]);
    setAssetName('');
    toast.success(`Registered fixed asset ${created.assetCode}.`);
  };

  const handleRunDepreciation = () => {
    setAssets((prev) =>
      prev.map((a) => {
        const nbv = Math.max(0, a.costNaira - a.accumulatedDepNaira);
        const monthlyDep =
          a.method === 'Straight Line'
            ? Math.round((a.costNaira * (a.annualRatePercent / 100)) / 12)
            : Math.round((nbv * (a.annualRatePercent / 100)) / 12);
        return {
          ...a,
          accumulatedDepNaira: Math.min(
            a.costNaira,
            a.accumulatedDepNaira + monthlyDep,
          ),
        };
      }),
    );
    toast.success('Posted monthly depreciation run to Fixed Asset Register.');
  };

  const handleIssueLpo = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(lpoQty) || 1);
    const total = Math.max(1000, Number(lpoTotal) || 1000);
    const created: PurchaseOrderItem = {
      id: `LPO-0${lpos.length + 1}`,
      lpoNumber: `LPO-2026-04${lpos.length + 1}`,
      supplierName: lpoSupplier.trim(),
      itemName: 'NPK 15:15:15 Fertilizer (50kg Bags)',
      quantity: qty,
      totalNaira: total,
      status: 'LPO Issued',
    };
    setLpos((prev) => [created, ...prev]);
    toast.success(`Issued Purchase Order ${created.lpoNumber}.`);
  };

  const handleReceiveGrn = (lpo: PurchaseOrderItem) => {
    setLpos((prev) =>
      prev.map((p) =>
        p.id === lpo.id ? { ...p, status: 'Goods Received (GRN)' } : p,
      ),
    );
    setStockItems((prev) =>
      prev.map((s) =>
        s.name === lpo.itemName
          ? { ...s, quantityOnHand: s.quantityOnHand + lpo.quantity }
          : s,
      ),
    );
    toast.success(
      `Posted GRN for ${lpo.lpoNumber}; added ${lpo.quantity} units to warehouse stock.`,
    );
  };

  const handlePostVoucher = (id: string) => {
    setVouchers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'Posted to GL' } : v)),
    );
    toast.success('Voucher approved and posted to General Ledger.');
  };

  const openVoucherPrint = (v: VoucherRecord) => {
    setPrintableVoucher({
      title: v.type,
      subtitle: 'Authorized Cooperative Treasury Voucher',
      documentType: 'COOPERATOR_RESPONSE',
      serialNumber: v.voucherNo,
      controlNumber: `GL-${v.voucherNo}`,
      issuedDate: formatDisplayDate(new Date().toISOString()),
      issuedBy: activeCooperativeName,
      recipientName: v.partyName,
      fields: [
        { label: 'Voucher Number', value: v.voucherNo, isMono: true },
        { label: 'Voucher Type', value: v.type },
        { label: 'Payee / Counterparty', value: v.partyName },
        {
          label: 'Amount',
          value: formatCurrency(v.amountNaira, activeCountry.currencySymbol),
          isMono: true,
        },
        { label: 'Ledger Status', value: v.status },
      ],
    });
  };

  return (
    <RequirePermission anyPermissions={['finance.manage', 'accounts.submit']}>
      <div className="space-y-6" data-screen-id="FM-05">
        <PageHeader
          screenId="FM-05"
          title="Fixed Assets, Procurement, Inventory, Vouchers & Reconciliation"
          description="Manage fixed asset depreciation, purchase orders and warehouse goods received notes, AP/AR vouchers, bank reconciliation, and departmental budgets."
          statusLabel={`${assets.length} Assets · ${lpos.length} LPOs`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/finance">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Financial Statements
              </Link>
            </Button>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Finance operations tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assets'}
            onClick={() => setActiveTab('assets')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'assets'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Building className="h-3.5 w-3.5" />
            Fixed Assets &amp; Depreciation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'procurement'}
            onClick={() => setActiveTab('procurement')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'procurement'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Procurement, LPOs &amp; Warehouse
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vouchers'}
            onClick={() => setActiveTab('vouchers')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'vouchers'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Receipt className="h-3.5 w-3.5" />
            AP/AR Vouchers &amp; Imprest
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reconciliation'}
            onClick={() => setActiveTab('reconciliation')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'reconciliation'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            Bank Reconciliation &amp; Budgets
          </button>
        </div>

        {/* Tab 1: Fixed Assets (FM-05..FM-06) */}
        {activeTab === 'assets' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleRegisterAsset}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Register Fixed Asset
                </h2>
              </div>
              <div>
                <Label htmlFor="asset-name" className="text-xs font-semibold">
                  Asset Description *
                </Label>
                <Input
                  id="asset-name"
                  placeholder="e.g., Grain Moisture Analyzer"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="asset-cost" className="text-xs font-semibold">
                  Acquisition Cost ({activeCountry.currencySymbol})
                </Label>
                <Input
                  id="asset-cost"
                  type="number"
                  value={assetCost}
                  onChange={(e) => setAssetCost(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">
                  Depreciation Method
                </Label>
                <Select
                  value={assetMethod}
                  onValueChange={(v) =>
                    setAssetMethod(v as 'Straight Line' | 'Reducing Balance')
                  }
                >
                  <SelectTrigger
                    aria-label="Depreciation method"
                    className="mt-1"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Straight Line">Straight Line</SelectItem>
                    <SelectItem value="Reducing Balance">
                      Reducing Balance
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" size="sm" className="w-full">
                Add to Asset Register
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-foreground">
                  Fixed Asset Register &amp; Net Book Value
                </h2>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRunDepreciation}
                >
                  Run Monthly Depreciation
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Code
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Asset
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Cost
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Accum. Dep.
                      </th>
                      <th className="py-2.5 text-end font-semibold">
                        Net Book Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {assets.map((asset) => {
                      const nbv = Math.max(
                        0,
                        asset.costNaira - asset.accumulatedDepNaira,
                      );
                      return (
                        <tr key={asset.id}>
                          <td className="py-3 pe-4 font-mono text-[11px] font-semibold text-primary">
                            {asset.assetCode}
                          </td>
                          <td className="py-3 pe-4 font-medium text-foreground">
                            {asset.name}
                            <span className="block text-[11px] text-muted-foreground">
                              {asset.method} ({asset.annualRatePercent}% p.a.)
                            </span>
                          </td>
                          <td className="py-3 pe-4 font-mono tabular-nums">
                            {formatCurrency(
                              asset.costNaira,
                              activeCountry.currencySymbol,
                            )}
                          </td>
                          <td className="py-3 pe-4 font-mono tabular-nums text-amber-700">
                            {formatCurrency(
                              asset.accumulatedDepNaira,
                              activeCountry.currencySymbol,
                            )}
                          </td>
                          <td className="py-3 text-end font-mono tabular-nums font-semibold text-emerald-700">
                            {formatCurrency(nbv, activeCountry.currencySymbol)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Procurement, LPOs & Warehouse GRN (FM-07..FM-13) */}
        {activeTab === 'procurement' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <form
                onSubmit={handleIssueLpo}
                className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
              >
                <h2 className="text-sm font-bold text-foreground">
                  Issue Local Purchase Order (LPO)
                </h2>
                <div>
                  <Label
                    htmlFor="lpo-supplier"
                    className="text-xs font-semibold"
                  >
                    Approved Supplier
                  </Label>
                  <Input
                    id="lpo-supplier"
                    value={lpoSupplier}
                    onChange={(e) => setLpoSupplier(e.target.value)}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="lpo-qty" className="text-xs font-semibold">
                      Quantity (Bags)
                    </Label>
                    <Input
                      id="lpo-qty"
                      type="number"
                      value={lpoQty}
                      onChange={(e) => setLpoQty(e.target.value)}
                      className="mt-1 h-9 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="lpo-total"
                      className="text-xs font-semibold"
                    >
                      Total ({activeCountry.currencySymbol})
                    </Label>
                    <Input
                      id="lpo-total"
                      type="number"
                      value={lpoTotal}
                      onChange={(e) => setLpoTotal(e.target.value)}
                      className="mt-1 h-9 font-mono text-xs"
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" className="w-full">
                  Issue LPO
                </Button>
              </form>

              <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
                <h2 className="text-sm font-bold text-foreground">
                  Purchase Orders &amp; Goods Received Notes (GRN)
                </h2>
                <div className="space-y-3">
                  {lpos.map((lpo) => (
                    <div
                      key={lpo.id}
                      className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-primary">
                            {lpo.lpoNumber}
                          </span>
                          <span className="font-bold text-foreground">
                            {lpo.itemName} ({lpo.quantity} units)
                          </span>
                          <StatusBadge
                            label={lpo.status}
                            tone={
                              lpo.status === 'Goods Received (GRN)'
                                ? 'success'
                                : 'warning'
                            }
                          />
                        </div>
                        <p className="text-muted-foreground">
                          Supplier: {lpo.supplierName} · Value:{' '}
                          {formatCurrency(
                            lpo.totalNaira,
                            activeCountry.currencySymbol,
                          )}
                        </p>
                      </div>
                      {lpo.status === 'LPO Issued' && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleReceiveGrn(lpo)}
                        >
                          <PackageCheck className="me-1.5 h-3.5 w-3.5" />
                          Receive Goods (GRN)
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-foreground">
                Warehouse Stock &amp; Re-order Level Monitor
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {stockItems.map((item) => {
                  const low = item.quantityOnHand < item.reorderLevel;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-background p-4 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {item.sku}
                        </span>
                        <p className="font-bold text-foreground">{item.name}</p>
                        <p className="text-muted-foreground">
                          Re-order Level: {item.reorderLevel}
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
            </div>
          </div>
        )}

        {/* Tab 3: AP/AR Vouchers & Imprest (FM-14..FM-20) */}
        {activeTab === 'vouchers' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-foreground">
              Accounts Payable, Receipts &amp; Imprest Vouchers
            </h2>
            <div className="space-y-3">
              {vouchers.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">
                        {v.voucherNo}
                      </span>
                      <span className="font-bold text-foreground">
                        {v.partyName}
                      </span>
                      <StatusBadge label={v.type} tone="info" />
                      <StatusBadge
                        label={v.status}
                        tone={
                          v.status === 'Posted to GL' ? 'success' : 'warning'
                        }
                      />
                    </div>
                    <p className="font-mono font-semibold text-foreground">
                      {formatCurrency(
                        v.amountNaira,
                        activeCountry.currencySymbol,
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {v.status === 'Pending Approval' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handlePostVoucher(v.id)}
                      >
                        <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                        Approve &amp; Post Voucher
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openVoucherPrint(v)}
                    >
                      <Printer className="me-1.5 h-3.5 w-3.5" />
                      Print Voucher
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Bank Reconciliation & Budgeting (FM-18, FM-21) */}
        {activeTab === 'reconciliation' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-bold text-foreground">
                    Daily Bank &amp; Cashbook Reconciliation
                  </h2>
                </div>
                <StatusBadge
                  label={bankReconciled ? 'Reconciled' : 'Pending Sign-Off'}
                  tone={bankReconciled ? 'success' : 'warning'}
                />
              </div>
              <div className="space-y-2 rounded-xl bg-muted/40 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Bank Statement Closing Balance
                  </span>
                  <span className="font-mono font-semibold">
                    {formatCurrency(18450000, activeCountry.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Coopatrix Cashbook Balance
                  </span>
                  <span className="font-mono font-semibold">
                    {formatCurrency(18450000, activeCountry.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-bold">
                  <span>Unreconciled Variance</span>
                  <span className="font-mono text-emerald-700">
                    {formatCurrency(0, activeCountry.currencySymbol)}
                  </span>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setBankReconciled(true);
                  toast.success('Bank & Cashbook reconciliation signed off.');
                }}
              >
                Confirm &amp; Lock Reconciliation
              </Button>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Annual Operating Budget vs. Actuals
              </h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background p-3">
                  <span>Agro-Inputs &amp; Warehouse Procurement</span>
                  <span className="font-mono font-semibold">
                    4.2M / 12.0M (35% utilized)
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background p-3">
                  <span>Staff Payroll &amp; Statutory Pension</span>
                  <span className="font-mono font-semibold">
                    9.8M / 14.5M (68% utilized)
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background p-3">
                  <span>Capital Expenditure (Cold-Chain &amp; Fleet)</span>
                  <span className="font-mono font-semibold">
                    30.5M / 35.0M (87% utilized)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {printableVoucher && (
          <PrintableDocumentModal
            open={Boolean(printableVoucher)}
            onOpenChange={(open) => {
              if (!open) setPrintableVoucher(null);
            }}
            artifact={printableVoucher}
          />
        )}
      </div>
    </RequirePermission>
  );
}
