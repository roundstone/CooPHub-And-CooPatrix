import type { Metadata } from 'next';
import { RegistrationSettingsScreen } from '@/features/registration';

export const metadata: Metadata = {
  title: 'Registration Step Config & Multi-State Routing',
};

export default function RegistrationSettingsPage() {
  return <RegistrationSettingsScreen />;
}
