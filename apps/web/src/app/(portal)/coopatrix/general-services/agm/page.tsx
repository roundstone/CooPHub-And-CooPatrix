import type { Metadata } from 'next';
import { AgmEvotingScreen } from '@/features/general-services/components/agm-evoting-screen';

export const metadata: Metadata = {
  title: 'AGM Statutory Notice & Live Electronic Voting | Coopatrix',
  description:
    'Official AGM notice, verified member quorum, resolution electronic ballots, and live results tally chart.',
};

export default function AgmEvotingPage() {
  return <AgmEvotingScreen />;
}
