import type { Metadata } from 'next';
import { EnumerationRegisterScreen } from '@/features/enumeration/components/enumeration-register-screen';

export const metadata: Metadata = {
  title: 'Cooperative Enumeration & Field Census Register | CooPHuB',
  description:
    'Kaduna State cooperative enumeration register with LGA and Ward GPS geolocation and field capture telemetry.',
};

export default function EnumerationRegisterPage() {
  return <EnumerationRegisterScreen />;
}
