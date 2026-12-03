import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  return {
    reactStrictMode: true,
    // Isolate `next dev` into `.next-dev` so running `next build` (which always emits to `.next` for Vercel)
    // never overwrites or corrupts an active development server.
    distDir:
      process.env.NEXT_DIST_DIR ||
      (phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next'),
    experimental: {
      optimizePackageImports: [
        'lucide-react',
        'recharts',
        'date-fns',
        '@radix-ui/react-dialog',
        '@radix-ui/react-select',
        '@radix-ui/react-tabs',
        '@radix-ui/react-dropdown-menu',
      ],
    },
    images: {
      remotePatterns: [],
    },
  };
}
