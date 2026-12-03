import type { Metadata } from 'next';
import { EnumerationDistributionScreen } from '@/features/enumeration';

export const metadata: Metadata = {
  title: 'Questionnaire Distribution',
};

export default function EnumerationDistributionPage() {
  return <EnumerationDistributionScreen />;
}
