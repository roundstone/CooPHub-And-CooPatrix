import type { Metadata } from 'next';
import { CoopayLeviesScreen } from '@/features/coopay/components/coopay-levies-screen';

export const metadata: Metadata = {
  title: 'CooPay Statutory Levies, Receipts & Collections | CooPHuB',
  description:
    'Statutory cooperative fees and annual supervision levies invoicing, online checkout, bank teller evidence upload, and regulator revenue collections.',
};

export default function CoopayLeviesPage() {
  return <CoopayLeviesScreen />;
}
