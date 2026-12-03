import type { Metadata } from 'next';
import { NonFinancialSectorsScreen } from '@/features/non-financial';

export const metadata: Metadata = {
  title: 'Non-Financial Sector Verticals Workbench',
};

export default function NonFinancialSectorsPage() {
  return <NonFinancialSectorsScreen />;
}
