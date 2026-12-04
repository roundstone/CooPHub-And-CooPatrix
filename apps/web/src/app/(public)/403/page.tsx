import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function ForbiddenPage() {
  return (
    <ErrorPageView
      statusCode="403"
      badgeLabel="Access Restricted"
      title="You do not have permission to view this page"
      description="This area is restricted to authorized roles or a different geographic jurisdiction or cooperative branch."
      hint="If you believe you need access to this module or society, contact your System Administrator or Regional Officer."
      tone="locked"
    />
  );
}
