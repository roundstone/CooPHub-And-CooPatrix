'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { DevInspectorDock } from '@/components/shared/dev-inspector-dock';
import { AutoPageTranslator } from '@/lib/i18n/auto-page-translator';
import '@/lib/i18n';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AutoPageTranslator />
      {children}
      {/* <DevInspectorDock /> */}
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
