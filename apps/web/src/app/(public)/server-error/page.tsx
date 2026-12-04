import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function ServerErrorPage() {
  return (
    <ErrorPageView
      statusCode="500"
      badgeLabel="Server Error"
      title="Something went wrong on our servers"
      description="We encountered an unexpected server issue while processing your request. Please try again in a few moments."
      hint="If this keeps happening, return to the dashboard or reach out via the Help Centre."
      tone="danger"
      primaryAction={{ label: 'Reload Workspace', href: '/dashboard' }}
    />
  );
}
