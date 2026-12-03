import type { Metadata } from 'next';
import { HirePurchaseInsuranceSyncScreen } from '@/features/general-services';

export const metadata: Metadata = {
  title: 'Hire Purchase, Insurance Underwriting & CooPHuB On-Lending Sync',
};

export default function ExtendedGeneralServicesPage() {
  return <HirePurchaseInsuranceSyncScreen />;
}
