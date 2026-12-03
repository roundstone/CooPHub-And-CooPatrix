import type { Metadata } from 'next';
import { CoopayDisbursementsScreen } from '@/features/coopay';

export const metadata: Metadata = {
  title: 'CooPay Grants, Escrow & Member On-Lending',
};

export default function CoopayDisbursementsPage() {
  return <CoopayDisbursementsScreen />;
}
