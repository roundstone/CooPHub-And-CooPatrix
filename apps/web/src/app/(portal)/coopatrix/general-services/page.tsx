import type { Metadata } from 'next';
import { DividendsEngineScreen } from '@/features/general-services/components/dividends-engine-screen';

export const metadata: Metadata = {
  title: 'Year-End Surplus Appropriation & Dividend Run | Coopatrix',
  description:
    'AGM-approved dividend rate calculation, per-member payout preference, and automated credit to savings, cash payout, or share conversion.',
};

export default function GeneralServicesDividendsPage() {
  return <DividendsEngineScreen />;
}
