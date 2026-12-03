'use client';

/**
 * Screen IDs: NF-01..NF-35
 * Coopatrix Phase 11 — Non-Financial Cooperative Sector Verticals:
 * Produce & Crafts Marketing, Livestock/AMCU/Meat Commission, Dairy Plant Operations,
 * Supermarket Retail POS & Digital Loyalty, and Consultancy Services.
 */

import * as React from 'react';
import {
  Award,
  Beef,
  Briefcase,
  CheckCircle2,
  Milk,
  Plus,
  Printer,
  ShoppingBasket,
  Wheat,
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
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type SectorTab =
  | 'produce'
  | 'livestock'
  | 'dairy'
  | 'pos'
  | 'consultancy'
  | 'extended';

const EXTENDED_SECTOR_TYPES = [
  'Forestry',
  'Fishery',
  'Filling Station (Wet-Stock Dips)',
  'Housing',
  'Bakery',
  'Truck Hire',
  'Butchery',
  'Manufacturing',
  'Tourism',
  'Entertainment',
  "Members' Deposits",
] as const;

interface ExtendedSectorLog {
  id: string;
  sectorType: string;
  activitySummary: string;
  amountNaira: number;
  recordedAt: string;
}

interface ProduceDelivery {
  id: string;
  tagNumber: string;
  memberName: string;
  commodity: string;
  weightKg: number;
  grade: 'Grade A' | 'Grade B';
  grossSaleNaira: number;
  deductionsNaira: number;
  status: 'Payout Settled' | 'Pending Sale';
}

interface LivestockLot {
  id: string;
  earTag: string;
  ownerName: string;
  species: string;
  vetPermitNo: string;
  quarantineStatus: '21-Day Quarantine Cleared' | 'In Quarantine (Day 12)';
  estimatedProceedsNaira: number;
}

interface DairyMilkBatch {
  id: string;
  collectionCentre: string;
  litresAccepted: number;
  butterfatPct: number;
  byProductOutput: string;
  status: 'Chilled & Logged' | 'UHT Processed';
}

interface PosReceipt {
  id: string;
  receiptNo: string;
  itemName: string;
  quantity: number;
  totalNaira: number;
  loyaltyPointsAwarded: number;
  paymentMode: 'Cash' | 'Member Credit';
}

export function NonFinancialSectorsScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const { members } = useKadunaDemoStore();

  const [activeTab, setActiveTab] = React.useState<SectorTab>('produce');

  // NF-01..06 Produce
  const [deliveries, setDeliveries] = React.useState<ProduceDelivery[]>([
    {
      id: 'PRD-01',
      tagNumber: 'TAG-ZSM-881',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      commodity: 'White Maize (Dried)',
      weightKg: 1200,
      grade: 'Grade A',
      grossSaleNaira: 816000,
      deductionsNaira: 96000,
      status: 'Pending Sale',
    },
  ]);
  const [commodityInput, setCommodityInput] = React.useState('');
  const [weightInput, setWeightInput] = React.useState('500');

  // NF-07..16 Livestock
  const [livestockLots] = React.useState<LivestockLot[]>([
    {
      id: 'LVS-01',
      earTag: 'NG-KD-CAT-4092',
      ownerName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      species: 'Bunaji Cattle (3 Head)',
      vetPermitNo: 'VET-KD-2026-114',
      quarantineStatus: '21-Day Quarantine Cleared',
      estimatedProceedsNaira: 2250000,
    },
  ]);

  // NF-20..26 Dairy
  const [dairyBatches, setDairyBatches] = React.useState<DairyMilkBatch[]>([
    {
      id: 'DRY-01',
      collectionCentre: 'Rigachikun Milk Cooling Hub',
      litresAccepted: 640,
      butterfatPct: 4.2,
      byProductOutput: '320L Pasteurized Milk · 85kg Yoghurt',
      status: 'Chilled & Logged',
    },
  ]);

  // NF-27..31 Supermarket POS & Loyalty
  const [posReceipts, setPosReceipts] = React.useState<PosReceipt[]>([
    {
      id: 'POS-01',
      receiptNo: 'POS-2026-501',
      itemName: '50kg Cooperative Parboiled Rice',
      quantity: 2,
      totalNaira: 156000,
      loyaltyPointsAwarded: 156,
      paymentMode: 'Cash',
    },
  ]);
  const [posItemName, setPosItemName] = React.useState(
    '5L Cold-Pressed Groundnut Oil',
  );
  const [posQty, setPosQty] = React.useState('3');
  const [posUnitPrice, setPosUnitPrice] = React.useState('14500');
  const [posMode, setPosMode] = React.useState<'Cash' | 'Member Credit'>('Cash');

  // NF-32..35 Consultancy
  const [consultancyStatus, setConsultancyStatus] = React.useState<
    'Proposal Submitted' | 'Tender Awarded'
  >('Proposal Submitted');

  // L1 Extended Sector Verticals
  const [selectedExtendedSector, setSelectedExtendedSector] =
    React.useState<string>(EXTENDED_SECTOR_TYPES[0]);
  const [extendedActivity, setExtendedActivity] = React.useState('');
  const [extendedAmount, setExtendedAmount] = React.useState('450000');
  const [extendedLogs, setExtendedLogs] = React.useState<ExtendedSectorLog[]>([
    {
      id: 'EXT-01',
      sectorType: 'Filling Station (Wet-Stock Dips)',
      activitySummary: 'Morning PMS Underground Tank Dip — 14,250 Litres verified',
      amountNaira: 1280000,
      recordedAt: new Date().toISOString(),
    },
  ]);

  const [printableDoc, setPrintableDoc] =
    React.useState<PrintableArtifactMetadata | null>(null);

  const handleRecordDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commodityInput.trim()) {
      toast.error('Please enter the delivered commodity.');
      return;
    }
    const kg = Math.max(10, Number(weightInput) || 100);
    const gross = kg * 650;
    const created: ProduceDelivery = {
      id: `PRD-0${deliveries.length + 1}`,
      tagNumber: `TAG-ZSM-88${deliveries.length + 1}`,
      memberName: members[0]?.fullName ?? 'Cooperative Farmer',
      commodity: commodityInput.trim(),
      weightKg: kg,
      grade: 'Grade A',
      grossSaleNaira: gross,
      deductionsNaira: Math.round(gross * 0.1),
      status: 'Pending Sale',
    };
    setDeliveries((prev) => [created, ...prev]);
    setCommodityInput('');
    toast.success(`Tagged delivery ${created.tagNumber} (${kg}kg).`);
  };

  const handleSettleProduce = (id: string) => {
    setDeliveries((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'Payout Settled' } : d)),
    );
    toast.success('Settled net produce payout to member account.');
  };

  const openAmcuPrint = (lot: LivestockLot) => {
    setPrintableDoc({
      title: 'AMCU Livestock Instruction Sheet & LPF',
      subtitle: 'Cattle Traceability, Vet Permit & Tri-Party Settlement',
      documentType: 'AMCU_INSTRUCTION_SHEET',
      serialNumber: lot.earTag,
      controlNumber: lot.vetPermitNo,
      issuedDate: formatDisplayDate(new Date().toISOString()),
      issuedBy: activeCooperativeName,
      recipientName: lot.ownerName,
      fields: [
        { label: 'Ministry Ear Tag ID', value: lot.earTag, isMono: true },
        { label: 'Veterinary Permit', value: lot.vetPermitNo, isMono: true },
        { label: 'Livestock Lot', value: lot.species },
        { label: 'Quarantine Status', value: lot.quarantineStatus },
        {
          label: 'Estimated Net Proceeds',
          value: formatCurrency(
            lot.estimatedProceedsNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
      ],
    });
  };

  const handleProcessDairyUht = (id: string) => {
    setDairyBatches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'UHT Processed' } : b)),
    );
    toast.success('Logged UHT pasteurisation & dairy by-products batch.');
  };

  const handleCompletePosSale = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(posQty) || 1);
    const price = Math.max(100, Number(posUnitPrice) || 100);
    const total = qty * price;
    const points = Math.floor(total / 1000);
    const created: PosReceipt = {
      id: `POS-0${posReceipts.length + 1}`,
      receiptNo: `POS-2026-50${posReceipts.length + 1}`,
      itemName: posItemName.trim() || 'Cooperative Retail Item',
      quantity: qty,
      totalNaira: total,
      loyaltyPointsAwarded: points,
      paymentMode: posMode,
    };
    setPosReceipts((prev) => [created, ...prev]);
    toast.success(
      `POS Sale ${created.receiptNo} completed (${points} loyalty points awarded).`,
    );
  };

  return (
    <RequirePermission permission="non_financial.manage">
      <div className="space-y-6" data-screen-id="NF-01">
        <PageHeader
          screenId="NF-01"
          title="Non-Financial Sector Verticals Workbench"
          description="Operate Produce & Crafts marketing, Livestock/AMCU traceability, Dairy plant cooling & UHT, Supermarket POS with loyalty points, and Consultancy tenders."
          statusLabel="5 Sector Verticals Active"
          statusTone="success"
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Non-financial sector verticals tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'produce'}
            onClick={() => setActiveTab('produce')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'produce'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Wheat className="h-3.5 w-3.5" />
            Produce, Crafts &amp; Poultry
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'livestock'}
            onClick={() => setActiveTab('livestock')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'livestock'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Beef className="h-3.5 w-3.5" />
            Livestock &amp; AMCU
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dairy'}
            onClick={() => setActiveTab('dairy')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'dairy'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Milk className="h-3.5 w-3.5" />
            Dairy Plant &amp; UHT
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pos'}
            onClick={() => setActiveTab('pos')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'pos'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShoppingBasket className="h-3.5 w-3.5" />
            Supermarket POS &amp; Loyalty
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'consultancy'}
            onClick={() => setActiveTab('consultancy')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'consultancy'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Consultancy &amp; Tenders
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'extended'}
            onClick={() => setActiveTab('extended')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'extended'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Extended Sectors (11)
          </button>
        </div>

        {/* Tab 1: Produce, Crafts & Poultry (NF-01..06, NF-17..19) */}
        {activeTab === 'produce' && (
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
                <Label htmlFor="prd-name" className="text-xs font-semibold">
                  Commodity / Craft Item *
                </Label>
                <Input
                  id="prd-name"
                  placeholder="e.g., Dried Sorghum (Grade A)"
                  value={commodityInput}
                  onChange={(e) => setCommodityInput(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="prd-weight" className="text-xs font-semibold">
                  Verified Weight (kg)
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
                Tagged Deliveries &amp; Net Member Payouts
              </h2>
              <div className="space-y-3">
                {deliveries.map((d) => {
                  const netPayout = d.grossSaleNaira - d.deductionsNaira;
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
                            {d.commodity} ({d.weightKg}kg)
                          </span>
                          <StatusBadge
                            label={d.status}
                            tone={
                              d.status === 'Payout Settled'
                                ? 'success'
                                : 'warning'
                            }
                          />
                        </div>
                        <p className="text-muted-foreground">
                          {d.memberName} · Net Payout:{' '}
                          <span className="font-mono font-semibold text-foreground">
                            {formatCurrency(
                              netPayout,
                              activeCountry.currencySymbol,
                            )}
                          </span>
                        </p>
                      </div>
                      {d.status === 'Pending Sale' && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleSettleProduce(d.id)}
                        >
                          <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                          Settle Member Payout
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Livestock & AMCU (NF-07..16) */}
        {activeTab === 'livestock' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-foreground">
              Livestock Traceability, 21-Day Quarantine &amp; AMCU Manifests
            </h2>
            <div className="space-y-3">
              {livestockLots.map((lot) => (
                <div
                  key={lot.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">
                        {lot.earTag}
                      </span>
                      <span className="font-bold text-foreground">
                        {lot.species}
                      </span>
                      <StatusBadge label={lot.quarantineStatus} tone="success" />
                    </div>
                    <p className="text-muted-foreground">
                      Owner: {lot.ownerName} · Vet Permit: {lot.vetPermitNo} ·
                      Est. Proceeds:{' '}
                      {formatCurrency(
                        lot.estimatedProceedsNaira,
                        activeCountry.currencySymbol,
                      )}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openAmcuPrint(lot)}
                  >
                    <Printer className="me-1.5 h-3.5 w-3.5" />
                    Print AMCU Sheet / LPF
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Dairy Plant (NF-20..26, L3 Data-Logger Upload) */}
        {activeTab === 'dairy' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-foreground">
                Raw Milk Quality Testing, Data-Logger Upload &amp; UHT By-Products
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Label
                  htmlFor="dairy-logger-upload"
                  className="text-xs font-semibold text-muted-foreground"
                >
                  Data-Logger CSV:
                </Label>
                <Input
                  id="dairy-logger-upload"
                  type="file"
                  accept=".csv,.txt"
                  className="h-8 w-52 text-xs"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDairyBatches((prev) => [
                      {
                        id: `DRY-0${prev.length + 1}`,
                        collectionCentre: `Logger Import (${file.name})`,
                        litresAccepted: 420,
                        butterfatPct: 4.4,
                        byProductOutput: 'Pending UHT Pasteurisation',
                        status: 'Chilled & Logged',
                      },
                      ...prev,
                    ]);
                    toast.success(
                      `Imported milk data-logger file "${file.name}" (420L accepted).`,
                    );
                  }}
                />
              </div>
            </div>
            <div className="space-y-3">
              {dairyBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {batch.collectionCentre}
                      </span>
                      <StatusBadge
                        label={batch.status}
                        tone={
                          batch.status === 'UHT Processed'
                            ? 'success'
                            : 'info'
                        }
                      />
                    </div>
                    <p className="text-muted-foreground">
                      {batch.litresAccepted}L Accepted · Butterfat:{' '}
                      {batch.butterfatPct}% · {batch.byProductOutput}
                    </p>
                  </div>
                  {batch.status === 'Chilled & Logged' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleProcessDairyUht(batch.id)}
                    >
                      Run UHT Pasteurisation
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Supermarket Retail POS & Loyalty (NF-27..31) */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCompletePosSale}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                Cashier POS Terminal
              </h2>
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
                    Unit Price ({activeCountry.currencySymbol})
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
                <Label className="text-xs font-semibold">Tender Mode</Label>
                <Select
                  value={posMode}
                  onValueChange={(v) =>
                    setPosMode(v as 'Cash' | 'Member Credit')
                  }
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
              <Button type="submit" size="sm" className="w-full">
                Complete POS Sale &amp; Award Points
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Till Roll &amp; Digital Loyalty Points Ledger
              </h2>
              <div className="space-y-3">
                {posReceipts.map((r) => (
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
                        {formatCurrency(
                          r.totalNaira,
                          activeCountry.currencySymbol,
                        )}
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
        )}

        {/* Tab 5: Consultancy & Sector Reports (NF-32..35) */}
        {activeTab === 'consultancy' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Consultancy Services, Proposals &amp; Tender Awards
                </h2>
                <p className="text-xs text-muted-foreground">
                  Manage primary member consultants, union staff engagements, and client milestone billing.
                </p>
              </div>
              <StatusBadge
                label={consultancyStatus}
                tone={
                  consultancyStatus === 'Tender Awarded' ? 'success' : 'info'
                }
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs">
              <div>
                <p className="font-bold text-foreground">
                  Kaduna Smallholder Cold-Chain Feasibility Advisory
                </p>
                <p className="text-muted-foreground">
                  Lead: Union Consultancy Desk · Fee:{' '}
                  {formatCurrency(4500000, activeCountry.currencySymbol)}
                </p>
              </div>
              {consultancyStatus === 'Proposal Submitted' && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setConsultancyStatus('Tender Awarded');
                    toast.success('Consultancy tender marked as Awarded.');
                  }}
                >
                  <Award className="me-1.5 h-3.5 w-3.5" />
                  Award Consultancy Tender
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Extended Sector Verticals (L1) */}
        {activeTab === 'extended' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!extendedActivity.trim()) {
                  toast.error('Please enter an operational activity summary.');
                  return;
                }
                const created: ExtendedSectorLog = {
                  id: `EXT-0${extendedLogs.length + 1}`,
                  sectorType: selectedExtendedSector,
                  activitySummary: extendedActivity.trim(),
                  amountNaira: Math.max(0, Number(extendedAmount) || 0),
                  recordedAt: new Date().toISOString(),
                };
                setExtendedLogs((prev) => [created, ...prev]);
                setExtendedActivity('');
                toast.success(
                  `Recorded ${created.sectorType} entry.`,
                );
              }}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                Log Extended Sector Activity
              </h2>
              <div>
                <Label className="text-xs font-semibold">
                  Cooperative Sector Vertical
                </Label>
                <Select
                  value={selectedExtendedSector}
                  onValueChange={setSelectedExtendedSector}
                >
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
                  value={extendedActivity}
                  onChange={(e) => setExtendedActivity(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="ext-amount" className="text-xs font-semibold">
                  Valuation ({activeCountry.currencySymbol})
                </Label>
                <Input
                  id="ext-amount"
                  type="number"
                  value={extendedAmount}
                  onChange={(e) => setExtendedAmount(e.target.value)}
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
                {extendedLogs.map((log) => (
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
                      {formatCurrency(
                        log.amountNaira,
                        activeCountry.currencySymbol,
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {printableDoc && (
          <PrintableDocumentModal
            open={Boolean(printableDoc)}
            onOpenChange={(open) => {
              if (!open) setPrintableDoc(null);
            }}
            artifact={printableDoc}
          />
        )}
      </div>
    </RequirePermission>
  );
}
