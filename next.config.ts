import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  webpack: (config) => {
    // Externalize certain modules to avoid bundling issues
    config.externals = [...(config.externals || []), 'canvas', 'jsdom'];

    // Fix for "Critical dependency: the request of a dependency is an expression" warnings
    config.module = config.module || {};
    config.module.exprContextCritical = false;

    return config;
  },
  // Disable image optimization for MVP
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
