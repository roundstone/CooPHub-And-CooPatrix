import type { Metadata } from 'next';
import { GeographiesScreen } from '@/features/shared-admin/components/geographies-screen';

export const metadata: Metadata = {
  title: 'Regions, LGAs, Wards & Area Offices | CooPHuB & Coopatrix',
  description:
    'Interactive administrative hierarchy explorer, Nigeria 38 registration units, and Area Office / State Dept CAO / Federation Officer assignments.',
};

export default function AdminGeographiesPage() {
  return <GeographiesScreen />;
}
