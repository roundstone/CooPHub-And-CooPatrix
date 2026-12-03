import type { Metadata } from 'next';
import { OfflineSyncScreen } from '@/features/shared-admin';

export const metadata: Metadata = {
  title: 'Offline PWA Sync Queue & Conflict Resolution',
};

export default function OfflineSyncPage() {
  return <OfflineSyncScreen />;
}
