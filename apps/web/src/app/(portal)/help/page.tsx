import type { Metadata } from 'next';
import { HelpCentreScreen } from '@/features/shared-admin';

export const metadata: Metadata = {
  title: 'Help Centre & Knowledge Base',
};

export default function HelpPage() {
  return <HelpCentreScreen />;
}
