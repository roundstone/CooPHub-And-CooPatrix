import type { Metadata } from 'next';
import { EnumerationImportScreen } from '@/features/enumeration/components/enumeration-import-screen';

export const metadata: Metadata = {
  title: 'Bulk Excel & CSV Enumeration Import | CooPHuB',
  description:
    'Batch upload and validate Kaduna State cooperative enumeration spreadsheets.',
};

export default function EnumerationImportPage() {
  return <EnumerationImportScreen />;
}
