import type { Metadata } from 'next';
import { ExecutiveTenureScreen } from '@/features/governance';

export const metadata: Metadata = {
  title: 'Principal Executive Officers Tenure',
};

export default function ExecutiveTenurePage() {
  return <ExecutiveTenureScreen />;
}
