import type { Metadata } from 'next';
import { EnumerationWorkbenchScreen } from '@/features/enumeration';

export const metadata: Metadata = {
  title: 'Data Clerk OCR Workbench & Database Governance',
};

export default function EnumerationWorkbenchPage() {
  return <EnumerationWorkbenchScreen />;
}
