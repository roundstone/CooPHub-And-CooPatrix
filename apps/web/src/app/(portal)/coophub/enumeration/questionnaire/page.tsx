import type { Metadata } from 'next';
import { EnumerationQuestionnaireScreen } from '@/features/enumeration/components/enumeration-questionnaire-screen';

export const metadata: Metadata = {
  title: 'Field Enumeration Questionnaire Capture | CooPHuB',
  description:
    'Area Officer field enumeration questionnaire with Kaduna LGA, Ward, live GPS coordinates, and member demographics.',
};

export default function EnumerationQuestionnairePage() {
  return <EnumerationQuestionnaireScreen />;
}
