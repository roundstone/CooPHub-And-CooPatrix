import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function ServiceUnavailablePage() {
  return (
    <ErrorPageView
      statusCode="503"
      badgeLabel="Temporarily Unavailable"
      title="Service is undergoing maintenance or offline"
      description="The platform is temporarily unable to reach the server. You can continue working with cached offline tools or retry shortly."
      hint="Field enumeration and teller queues saved locally will automatically synchronize once connectivity is restored."
      tone="offline"
      primaryAction={{ label: 'Open Offline Sync', href: '/offline-sync' }}
    />
  );
}
