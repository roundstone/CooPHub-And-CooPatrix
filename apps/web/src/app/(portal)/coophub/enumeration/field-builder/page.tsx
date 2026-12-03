import type { Metadata } from 'next';
import { EnumerationFieldBuilderScreen } from '@/features/enumeration';

export const metadata: Metadata = {
  title: 'Dynamic Questionnaire Field Builder',
};

export default function EnumerationFieldBuilderPage() {
  return <EnumerationFieldBuilderScreen />;
}
