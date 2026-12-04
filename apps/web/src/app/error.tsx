'use client';

import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function RootErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('[Africoopers Error Boundary]', error);
  }, [error]);

  return (
    <ErrorPageView
      statusCode="500"
      badgeLabel="Unexpected Error"
      title="Something went wrong on our end"
      description="An unexpected problem interrupted this page. Your saved data and offline drafts remain safe."
      hint="Click Try Again to reload this view. If the issue persists, share the Reference ID below with your system administrator."
      tone="danger"
      digest={error.digest}
      onRetry={reset}
    />
  );
}
