import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Separate production build artifacts from the live `next dev` cache so `next build` never corrupts a running dev server
  distDir: process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
