export type MartTab = 'catalog' | 'vendor' | 'approvals';

export type BuyerType = 'MEMBER' | 'NON_MEMBER';

export type MartPaymentMethod =
  | 'FULL_PAYMENT'
  | 'INSTALLMENT'
  | 'CREDIT_PAY_LATER';

export interface MartListing {
  id: string;
  title: string;
  vendorCoop: string;
  sector: 'Produce' | 'Dairy' | 'Crafts';
  unitLabel: string;
  marketPriceNaira: number;
  nonMemberPriceNaira: number;
  memberPriceNaira: number;
  availableQty: number;
  status: 'Live on Mart Hub' | 'Pending Admin Approval' | 'Rejected';
}

export interface MartOrderRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  payeeCooperative: string;
  buyerType: BuyerType;
  buyerName: string;
  quantity: number;
  unitPriceApplied: number;
  totalAmountNaira: number;
  paymentMethod: MartPaymentMethod;
  installmentMonths?: number;
  paymentStatus: 'Paid to Cooperative' | 'Installment Plan Active' | 'Credit / Pay Later (Member)';
  orderedAt: string;
}

export const INITIAL_MART_LISTINGS: MartListing[] = [
  {
    id: 'MKT-01',
    title: 'Grade-A White Maize (Dry-Season Harvest)',
    vendorCoop: 'Zazzau Sunrise Multipurpose Cooperative',
    sector: 'Produce',
    unitLabel: '100kg Bag',
    marketPriceNaira: 76000,
    nonMemberPriceNaira: 71000,
    memberPriceNaira: 64000,
    availableQty: 240,
    status: 'Live on Mart Hub',
  },
  {
    id: 'MKT-02',
    title: 'Pasteurized Fresh Cow Milk (Chilled Bulk)',
    vendorCoop: 'Rigachikun Dairy Cooperative Society',
    sector: 'Dairy',
    unitLabel: 'Litre',
    marketPriceNaira: 1400,
    nonMemberPriceNaira: 1250,
    memberPriceNaira: 1050,
    availableQty: 1800,
    status: 'Live on Mart Hub',
  },
  {
    id: 'MKT-03',
    title: 'Handwoven Raffia & Leather Market Baskets',
    vendorCoop: 'Kaduna Women Enterprise Cooperative',
    sector: 'Crafts',
    unitLabel: 'Unit',
    marketPriceNaira: 9000,
    nonMemberPriceNaira: 8000,
    memberPriceNaira: 6800,
    availableQty: 85,
    status: 'Pending Admin Approval',
  },
];
