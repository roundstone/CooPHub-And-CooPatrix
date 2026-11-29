import type { Metadata } from 'next';
import { LanguagesTranslationsScreen } from '@/features/shared-admin/components/languages-translations-screen';

export const metadata: Metadata = {
  title: 'Languages & In-App Translation Studio | CooPHuB & Coopatrix',
  description:
    'Manage 7 core languages (English, French, Swahili, Arabic [RTL], Hausa, Yoruba, Igbo), edit localized UI strings, and approve translations.',
};

export default function AdminLanguagesPage() {
  return <LanguagesTranslationsScreen />;
}
