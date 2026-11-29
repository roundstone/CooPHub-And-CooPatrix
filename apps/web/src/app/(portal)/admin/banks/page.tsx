import type { Metadata } from 'next';
import { BanksScreen } from '@/features/shared-admin/components/banks-screen';

export const metadata: Metadata = {
  title: 'Approved Banks Directory | CooPHuB & Coopatrix',
  description:
    'Country-scoped directory of commercial, cooperative, development finance, and microfinance banks for Enumeration, CooPay, SACCO, and Finance.',
};

export default function AdminBanksPage() {
  return <BanksScreen />;
}
