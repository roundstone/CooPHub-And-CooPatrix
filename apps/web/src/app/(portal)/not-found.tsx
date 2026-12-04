import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function PortalNotFoundPage() {
  return (
    <ErrorPageView
      embedded
      statusCode="404"
      badgeLabel="Page Not Found"
      title="This workspace page doesn’t exist"
      description="The section or record you requested could not be found in your current workspace."
      hint="Use the sidebar navigation or quick search to jump to an active module."
      tone="neutral"
    />
  );
}
