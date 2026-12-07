'use client';

/**
 * Screen IDs: NF-01..NF-35
 * Coopatrix Phase 11 — Non-Financial Cooperative Sector Verticals:
 * Produce & Crafts, Livestock & AMCU, Dairy Plant, Supermarket POS & Loyalty,
 * Consultancy & Extended Sector Verticals.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Layers,
  Milk,
  ShoppingCart,
  Tractor,
  Wheat,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import {
  type ConsultancyEngagement,
  type CraftRegistration,
  createInitialDeliveries,
  type DairyBatch,
  type ExtendedSectorLog,
  INITIAL_CONSULTANCIES,
  INITIAL_CRAFTS,
  INITIAL_DAIRY_BATCHES,
  INITIAL_EXTENDED_LOGS,
  INITIAL_LIVESTOCK_LOTS,
  INITIAL_POS_RECEIPTS,
  type LivestockLot,
  type PosReceipt,
  type ProduceDelivery,
  SECTOR_TAB_LABELS,
  type SectorTab,
} from './sectors/sector-types';
import { ProduceCraftsPanel } from './sectors/produce-crafts-panel';
import { LivestockAmcuPanel } from './sectors/livestock-amcu-panel';
import { DairyPlantPanel } from './sectors/dairy-plant-panel';
import { SupermarketPosPanel } from './sectors/supermarket-pos-panel';
import {
  ConsultancyPanel,
  ExtendedSectorPanel,
} from './sectors/consultancy-extended-panel';

export function NonFinancialSectorsScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const { members } = useKadunaDemoStore();

  const [activeTab, setActiveTab] = React.useState<SectorTab>('produce');
  const [deliveries, setDeliveries] = React.useState<ProduceDelivery[]>(() =>
    createInitialDeliveries(members[0]?.fullName ?? 'Alhaji Kabiru Bello'),
  );
  const [crafts, setCrafts] =
    React.useState<CraftRegistration[]>(INITIAL_CRAFTS);
  const [livestockLots, setLivestockLots] = React.useState<LivestockLot[]>(
    INITIAL_LIVESTOCK_LOTS,
  );
  const [dairyBatches, setDairyBatches] =
    React.useState<DairyBatch[]>(INITIAL_DAIRY_BATCHES);
  const [posReceipts, setPosReceipts] =
    React.useState<PosReceipt[]>(INITIAL_POS_RECEIPTS);
  const [consultancies, setConsultancies] = React.useState<
    ConsultancyEngagement[]
  >(INITIAL_CONSULTANCIES);
  const [extendedLogs, setExtendedLogs] = React.useState<ExtendedSectorLog[]>(
    INITIAL_EXTENDED_LOGS,
  );
  const [printableDoc, setPrintableDoc] =
    React.useState<PrintableArtifactMetadata | null>(null);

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
        { label: 'Truck Seal No.', value: lot.truckSealNo, isMono: true },
        { label: 'Livestock Lot', value: `${lot.species} (${lot.colorAndSex})` },
        { label: 'Current Stage', value: lot.quarantineStatus },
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

  return (
    <RequirePermission
      anyPermissions={['non_financial.manage', 'finance.manage']}
    >
      <div className="space-y-6" data-screen-id="NF-01">
        <PageHeader
          screenId="NF-01"
          title="Non-Financial Sector Verticals Workbench"
          description="Unified operations for Produce & Crafts, Livestock & AMCU Traceability, Dairy Processing, Supermarket Retail POS, Consultancy & Extended Verticals."
          statusLabel={`${deliveries.length} Produce · ${livestockLots.length} Livestock · ${posReceipts.length} POS`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/mart-hub">Open Virtual Mart Hub</Link>
            </Button>
          }
        />

        <div
          role="tablist"
          aria-label="Non-financial cooperative sectors"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {SECTOR_TAB_LABELS.map((tab) => {
            const Icon = { produce: Wheat, livestock: Tractor, dairy: Milk, pos: ShoppingCart, consultancy: Briefcase, extended: Layers }[tab.id];
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'produce' && (
          <ProduceCraftsPanel
            deliveries={deliveries}
            crafts={crafts}
            currencySymbol={activeCountry.currencySymbol}
            onAddDelivery={(commodity, kg) => {
              const gross = kg * 650;
              const created: ProduceDelivery = {
                id: `PRD-${Date.now()}`,
                tagNumber: `TAG-ZSM-88${deliveries.length + 1}`,
                memberName: members[0]?.fullName ?? 'Cooperative Farmer',
                commodity,
                weightKg: kg,
                grade: 'Grade A',
                grossSaleNaira: gross,
                deductionsNaira: Math.round(gross * 0.1),
                status: 'Pending Sale',
              };
              setDeliveries((prev) => [created, ...prev]);
              toast.success(`Tagged delivery ${created.tagNumber} (${kg}kg).`);
            }}
            onSettleDelivery={(id) => {
              setDeliveries((prev) =>
                prev.map((d) =>
                  d.id === id ? { ...d, status: 'Payout Settled' } : d,
                ),
              );
              toast.success('Settled net produce payout to member account.');
            }}
            onRegisterCraft={(craft) => {
              const created: CraftRegistration = {
                ...craft,
                id: `CRF-${Date.now()}`,
                itemCode: `CRF-ZSM-00${crafts.length + 1}`,
              };
              setCrafts((prev) => [created, ...prev]);
              toast.success(
                `Registered ${created.productName} (${created.itemCode}).`,
              );
            }}
          />
        )}

        {activeTab === 'livestock' && (
          <LivestockAmcuPanel
            lots={livestockLots}
            currencySymbol={activeCountry.currencySymbol}
            onAddLot={(lot) => setLivestockLots((prev) => [lot, ...prev])}
            onAdvanceStage={(id, nextStage) =>
              setLivestockLots((prev) =>
                prev.map((l) =>
                  l.id === id ? { ...l, quarantineStatus: nextStage } : l,
                ),
              )
            }
            onPrintAmcu={openAmcuPrint}
          />
        )}

        {activeTab === 'dairy' && (
          <DairyPlantPanel
            batches={dairyBatches}
            onImportLoggerFile={(fileName) =>
              setDairyBatches((prev) => [
                {
                  id: `DRY-${Date.now()}`,
                  collectionCentre: `Logger Import (${fileName})`,
                  litresAccepted: 420,
                  butterfatPct: 4.4,
                  byProductOutput: 'Pending UHT Pasteurisation',
                  status: 'Chilled & Logged',
                },
                ...prev,
              ])
            }
            onProcessUht={(id) => {
              setDairyBatches((prev) =>
                prev.map((b) =>
                  b.id === id ? { ...b, status: 'UHT Processed' } : b,
                ),
              );
              toast.success(
                'Batch pasteurised into UHT milk & yoghurt by-products.',
              );
            }}
          />
        )}

        {activeTab === 'pos' && (
          <SupermarketPosPanel
            receipts={posReceipts}
            currencySymbol={activeCountry.currencySymbol}
            onCompleteSale={(sale) => {
              const created: PosReceipt = {
                ...sale,
                id: `POS-${Date.now()}`,
                receiptNo: `POS-2026-50${posReceipts.length + 1}`,
              };
              setPosReceipts((prev) => [created, ...prev]);
              toast.success(
                `Issued POS receipt ${created.receiptNo} (+${created.loyaltyPointsAwarded} Loyalty Pts).`,
              );
            }}
          />
        )}

        {activeTab === 'consultancy' && (
          <ConsultancyPanel
            engagements={consultancies}
            currencySymbol={activeCountry.currencySymbol}
            onAddEngagement={(eng) =>
              setConsultancies((prev) => [eng, ...prev])
            }
            onAdvanceEngagement={(id, nextStatus) =>
              setConsultancies((prev) =>
                prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e)),
              )
            }
          />
        )}

        {activeTab === 'extended' && (
          <ExtendedSectorPanel
            logs={extendedLogs}
            currencySymbol={activeCountry.currencySymbol}
            onAddLog={(log) => setExtendedLogs((prev) => [log, ...prev])}
          />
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
