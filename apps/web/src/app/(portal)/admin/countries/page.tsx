import type { Metadata } from 'next';
import { CountriesScreen } from '@/features/shared-admin/components/countries-screen';

export const metadata: Metadata = {
  title: 'Countries, Currencies & Measurement Systems | CooPHuB & Coopatrix',
  description:
    'Configure the 34 ICA Africa member countries, currency symbols, countable/uncountable measurement units, and dynamic 3-level address hierarchy labels.',
};

export default function AdminCountriesPage() {
  return <CountriesScreen />;
}
