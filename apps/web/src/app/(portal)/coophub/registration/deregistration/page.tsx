import type { Metadata } from 'next';
import { DeregistrationScreen } from '@/features/registration';

export const metadata: Metadata = {
  title: 'Statutory De-Registration & Certificate Nullification',
};

export default function DeregistrationPage() {
  return <DeregistrationScreen />;
}
