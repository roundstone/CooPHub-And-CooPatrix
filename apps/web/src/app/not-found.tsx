import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function NotFoundPage() {
  return (
    <ErrorPageView
      statusCode="404"
      badgeLabel="Page Not Found"
      title="We couldn’t find that page"
      description="The link you followed may be outdated, moved, or typed incorrectly. You can return to your dashboard or go back to the previous page."
      hint="If you were looking for a cooperative record, certificate, or member passbook, try opening it from your workspace menu or quick search."
      tone="neutral"
    />
  );
}
