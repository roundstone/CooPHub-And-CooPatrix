import type { Metadata } from 'next';
import { CoopatrixBranchesHierarchyScreen } from '@/features/coopatrix-setup';

export const metadata: Metadata = {
  title: 'Cooperative Hierarchy, Branches & Maker-Checker Admin',
};

export default function CoopatrixBranchesPage() {
  return <CoopatrixBranchesHierarchyScreen />;
}
