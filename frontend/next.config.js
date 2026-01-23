/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode
  reactStrictMode: true,

  // Next.js 16 Configuration
  experimental: {
    // Optimize package imports for smaller bundle sizes
    optimizePackageImports: ['lucide-react'],
  },

  // Turbopack configuration (Top level in Next 16)
  turbopack: {
    // Setting root explicitly to help with the lockfile warning
    root: '.',
  },

  // Configure image optimization
  images: {
    remotePatterns: [],
  },

  // Output configuration for standalone deployments
  output: 'standalone',

  // TypeScript configuration
  typescript: {
    ignoreBuildErrors: false,
  },
};

module.exports = nextConfig;
