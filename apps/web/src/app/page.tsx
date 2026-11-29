import { AppShell } from '@/components/layout/app-shell';
import { HomeDashboardScreen } from '@/features/shared-admin';

export default function RootEntryPage() {
  return (
    <AppShell>
      <HomeDashboardScreen />
    </AppShell>
  );
}
