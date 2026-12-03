import type { Metadata } from 'next';
import { CertificationManagementScreen } from '@/features/certification';

export const metadata: Metadata = {
  title: 'Certification Re-Issue & Template Studio',
};

export default function CertificationManagePage() {
  return <CertificationManagementScreen />;
}
