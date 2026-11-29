import type { Metadata } from 'next';
import { ConfigurableValuesScreen } from '@/features/shared-admin/components/configurable-values-screen';

export const metadata: Metadata = {
  title: 'Configurable Statutory Thresholds | CooPHuB & Coopatrix',
  description:
    'Configure 4-tier minimum founding members, pre-registration meetings, supervision period, TAT countdowns, and prescribed levy defaults with 0-initialized variable parameters.',
};

export default function AdminConfigurableValuesPage() {
  return <ConfigurableValuesScreen />;
}
