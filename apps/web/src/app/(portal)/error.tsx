'use client';

import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function PortalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('[Africoopers Portal Error]', error);
  }, [error]);

  return (
    <ErrorPageView
      embedded
      statusCode="500"
      badgeLabel="Workspace Error"
      title="Unable to display this workspace view"
      description="A temporary error prevented this page from rendering. Your session and unsynced local records are unaffected."
      hint="Try reloading this screen, or return to the dashboard while we recover."
      tone="danger"
      digest={error.digest}
      onRetry={reset}
    />
  );
}
