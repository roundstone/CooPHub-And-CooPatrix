import type { Metadata } from 'next';
import { CertificationRegistryScreen } from '@/features/certification/components/certification-registry-screen';

export const metadata: Metadata = {
  title: 'Cooperative Registration Certificates & QR Registry | CooPHuB',
  description:
    'Official digital registry of cooperative registration certificates with unique control numbers and QR verification.',
};

export default function CertificationRegistryPage() {
  return <CertificationRegistryScreen />;
}
