export type SectorTab =
  | 'produce'
  | 'livestock'
  | 'dairy'
  | 'pos'
  | 'consultancy'
  | 'extended';

export interface ProduceDelivery {
  id: string;
  tagNumber: string;
  memberName: string;
  commodity: string;
  weightKg: number;
  grade: 'Grade A' | 'Grade B';
  grossSaleNaira: number;
  deductionsNaira: number;
  status: 'Pending Sale' | 'Payout Settled';
}

export interface CraftRegistration {
  id: string;
  itemCode: string;
  memberName: string;
  memberIdNumber: string;
  contactPhone: string;
  productName: string;
  dimensionsOrSize: string;
  estimatedPriceNaira: number;
}

export type LivestockStage =
  | 'Ear-Tagged'
  | 'Vet Permit & Truck Sealed'
  | '21-Day Quarantine Cleared'
  | 'Slaughter Sheet & LPF Issued'
  | 'Tri-Party Proceeds Settled';

export interface LivestockLot {
  id: string;
  earTag: string;
  species: string;
  colorAndSex: string;
  ownerName: string;
  vetPermitNo: string;
  truckSealNo: string;
  quarantineStatus: LivestockStage;
  estimatedProceedsNaira: number;
}

export interface DairyBatch {
  id: string;
  collectionCentre: string;
  litresAccepted: number;
  butterfatPct: number;
  byProductOutput: string;
  status: 'Chilled & Logged' | 'UHT Processed';
}

export interface PosReceipt {
  id: string;
  receiptNo: string;
  itemName: string;
  quantity: number;
  totalNaira: number;
  loyaltyPointsAwarded: number;
  paymentMode: 'Cash' | 'Member Credit';
}

export interface ConsultancyEngagement {
  id: string;
  title: string;
  clientName: string;
  assignedMemberConsultant: string;
  feeNaira: number;
  status: 'Service Requested' | 'Proposal Submitted' | 'Tender Awarded' | 'Completed & Settled';
}

export interface ExtendedSectorLog {
  id: string;
  sectorType: string;
  activitySummary: string;
  amountNaira: number;
  recordedAt: string;
}

export const EXTENDED_SECTOR_TYPES = [
  'Filling Station (Wet-Stock Dips)',
  'Fisheries & Aquaculture',
  'Transport & Logistics Union',
  'Housing & Estate Development',
  'Artisan & Mining Cooperative',
] as const;

export const INITIAL_LIVESTOCK_LOTS: LivestockLot[] = [
  {
    id: 'LVS-01',
    earTag: 'KD-AMCU-2026-881',
    species: 'Sokoto Gudali Cattle (Bull)',
    colorAndSex: 'White / Male',
    ownerName: 'Alhaji Kabiru Bello',
    vetPermitNo: 'VET-KD-0094',
    truckSealNo: 'SEAL-KD-4412',
    quarantineStatus: '21-Day Quarantine Cleared',
    estimatedProceedsNaira: 980000,
  },
];

export const INITIAL_CONSULTANCIES: ConsultancyEngagement[] = [
  {
    id: 'CON-01',
    title: 'Kaduna Smallholder Cold-Chain Feasibility Advisory',
    clientName: 'Kaduna State Ministry of Agriculture',
    assignedMemberConsultant: 'Dr. Musa Danjuma (Union Lead Consultant)',
    feeNaira: 4500000,
    status: 'Proposal Submitted',
  },
];

export function createInitialDeliveries(
  defaultMemberName: string,
): ProduceDelivery[] {
  return [
    {
      id: 'PRD-01',
      tagNumber: 'TAG-ZSM-881',
      memberName: defaultMemberName,
      commodity: 'Grade-A White Maize',
      weightKg: 850,
      grade: 'Grade A',
      grossSaleNaira: 578000,
      deductionsNaira: 57800,
      status: 'Pending Sale',
    },
  ];
}

export const INITIAL_CRAFTS: CraftRegistration[] = [
  {
    id: 'CRF-01',
    itemCode: 'CRF-ZSM-001',
    memberName: 'Hajiya Zainab Umar',
    memberIdNumber: 'ZSM-2026-009',
    contactPhone: '+234 803 551 0922',
    productName: 'Handwoven Raffia & Leather Basket',
    dimensionsOrSize: '45cm × 30cm',
    estimatedPriceNaira: 7500,
  },
];

export const INITIAL_DAIRY_BATCHES: DairyBatch[] = [
  {
    id: 'DRY-01',
    collectionCentre: 'Rigachikun Milk Cooling Hub',
    litresAccepted: 640,
    butterfatPct: 4.2,
    byProductOutput: '320L Pasteurized Milk · 85kg Yoghurt',
    status: 'Chilled & Logged',
  },
];

export const INITIAL_POS_RECEIPTS: PosReceipt[] = [
  {
    id: 'POS-01',
    receiptNo: 'POS-2026-501',
    itemName: '50kg Cooperative Parboiled Rice',
    quantity: 2,
    totalNaira: 156000,
    loyaltyPointsAwarded: 156,
    paymentMode: 'Cash',
  },
];

export const INITIAL_EXTENDED_LOGS: ExtendedSectorLog[] = [
  {
    id: 'EXT-01',
    sectorType: 'Filling Station (Wet-Stock Dips)',
    activitySummary:
      'Morning PMS Underground Tank Dip — 14,250 Litres verified',
    amountNaira: 1280000,
    recordedAt: new Date().toISOString(),
  },
];

export const SECTOR_TAB_LABELS: { id: SectorTab; label: string }[] = [
  { id: 'produce', label: 'Produce & Crafts' },
  { id: 'livestock', label: 'Livestock & AMCU' },
  { id: 'dairy', label: 'Dairy Plant' },
  { id: 'pos', label: 'Supermarket POS' },
  { id: 'consultancy', label: 'Consultancy' },
  { id: 'extended', label: 'Extended Verticals' },
];
