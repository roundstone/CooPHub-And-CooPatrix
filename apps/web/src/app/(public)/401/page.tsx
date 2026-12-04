import * as React from 'react';
import { ErrorPageView } from '@/components/shared/error-page-view';

export default function UnauthorizedPage() {
  return (
    <ErrorPageView
      statusCode="401"
      badgeLabel="Sign-In Required"
      title="Your session has expired"
      description="For your security, you need to sign in again before accessing this workspace or financial record."
      hint="Any unsynced offline drafts saved on this device are preserved and will resume once you sign back in."
      tone="warning"
      showSignInCta
      showBackButton={false}
    />
  );
}
