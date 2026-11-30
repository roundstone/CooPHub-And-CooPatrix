import type { Metadata } from 'next';
import { SaccoSavingsScreen } from '@/features/sacco/components/sacco-savings-screen';

export const metadata: Metadata = {
  title: 'SACCO Savings, Deposit Posting & Target Savings Ledger | Coopatrix',
  description:
    'Post member deposits via counter cash, bank transfer, or salary deduction, view member statements, and track target savings goals.',
};

export default function SaccoSavingsPage() {
  return <SaccoSavingsScreen />;
}
