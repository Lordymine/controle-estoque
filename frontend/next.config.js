/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Enable experimental features for Next.js 16.1.1
  experimental: {
    // Optimize package imports for smaller bundle sizes
    optimizePackageImports: ['lucide-react'],
  },

  // Configure image optimization
  images: {
    remotePatterns: [],
  },

  // Output configuration for standalone deployments (optional)
  output: 'standalone',

  // TypeScript configuration
  typescript: {
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors (default: false in dev, true in build)
    ignoreBuildErrors: false,
  },

  // ESLint configuration
  eslint: {
    // Allow production builds to complete even if ESLint errors are present
    ignoreDuringBuilds: false,
  },

  // Webpack configuration (if needed for custom loaders)
  webpack: (config, { isServer }) => {
    // Customize webpack config if needed
    return config;
  },
};

module.exports = nextConfig;
