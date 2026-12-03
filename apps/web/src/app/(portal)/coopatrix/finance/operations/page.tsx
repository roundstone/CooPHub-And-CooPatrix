import type { Metadata } from 'next';
import { FinanceOperationsScreen } from '@/features/financial-management';

export const metadata: Metadata = {
  title: 'Fixed Assets, Procurement, Inventory, Vouchers & Reconciliation',
};

export default function FinanceOperationsPage() {
  return <FinanceOperationsScreen />;
}
