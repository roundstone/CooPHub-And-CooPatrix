'use client';

import * as React from 'react';
import './globals.css';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('[Africoopers Global Fatal Error]', error);
  }, [error]);

  return (
    <html lang="en" dir="ltr">
      <body className="min-h-dvh bg-[#F8FAFC] text-[#08265C] dark:bg-[#08132B] dark:text-[#F8FAFC] antialiased flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xl dark:border-[#1E335C] dark:bg-[#0D1E42]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4B400]/15 text-[#08265C] dark:text-[#F4B400] font-bold">
            500
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F4B400]">
            Critical Service Interruption
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            We are recovering your session
          </h1>
          <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
            A critical application error occurred. Please retry loading the
            platform or return to the sign-in screen.
          </p>
          {error.digest && (
            <p className="mt-4 rounded-lg bg-[#F1F5F9] px-3 py-2 font-mono text-xs text-[#334155] dark:bg-[#132957] dark:text-[#E2E8F0]">
              Reference ID: {error.digest}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center rounded-lg bg-[#08265C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B2F6E] dark:bg-[#F4B400] dark:text-[#08265C] cursor-pointer"
            >
              Try Again
            </button>
            <a
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#08265C] hover:bg-[#F1F5F9] dark:border-[#2B4578] dark:text-white dark:hover:bg-[#132957]"
            >
              Return to Sign In
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
