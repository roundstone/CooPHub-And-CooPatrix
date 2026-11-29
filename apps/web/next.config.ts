import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Separate production build artifacts from the live `next dev` cache so `next build` never corrupts a running dev server
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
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

export default nextConfig;
