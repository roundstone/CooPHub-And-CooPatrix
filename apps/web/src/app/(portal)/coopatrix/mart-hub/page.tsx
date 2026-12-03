import type { Metadata } from 'next';
import { MartHubScreen } from '@/features/general-services';

export const metadata: Metadata = {
  title: "Cooperators' Virtual Mart Hub & Vendor Marketplace",
};

export default function MartHubPage() {
  return <MartHubScreen />;
}
