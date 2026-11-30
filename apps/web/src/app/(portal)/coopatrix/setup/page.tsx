import type { Metadata } from 'next';
import { CoopatrixSetupScreen } from '@/features/coopatrix-setup/components/coopatrix-setup-screen';

export const metadata: Metadata = {
  title: 'Cooperative ERP Setup, Bouquet Modules & Share Classes | Coopatrix',
  description:
    'Configure cooperative classification, switch on Bouquet of Preference modules, and set share par values, minimum shares, and entrance fees.',
};

export default function CoopatrixSetupPage() {
  return <CoopatrixSetupScreen />;
}
