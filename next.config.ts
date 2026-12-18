import createNextIntlPlugin from 'next-intl/plugin';
import withBundleAnalyzer from '@next/bundle-analyzer';
import withPWA from 'next-pwa';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts');

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const withPWAConfig = withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'supabase-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
        networkTimeoutSeconds: 10,
      },
    },
    {
      urlPattern: /^https:\/\/uploadthing\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'uploadthing-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /^https:\/\/plausible\.io\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'analytics-cache',
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https' as const,
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https' as const,
        hostname: 'uploadthing.com',
      },
      {
        protocol: 'https' as const,
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https' as const,
        hostname: 'avatars.githubusercontent.com',
      },
    ],
    formats: ['image/avif' as const, 'image/webp' as const],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 176, 256],
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-popover',
      '@radix-ui/react-slot',
      'framer-motion',
      'date-fns',
      'recharts',
    ],
    // Enable server actions (if using)
    serverActions: {
      bodySizeLimit: 2 * 1024 * 1024, // 2MB
    },
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/en',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:lang(en|ps|fa)/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
      // Cache static assets aggressively
      {
        source: '/:path*.(js|css|woff2|woff|ttf|otf|ico|svg|png|jpg|jpeg|webp|avif)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Cache Next.js image optimization results
      {
        source: '/_next/image',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, s-maxage=2592000, immutable' },
        ],
      },
    ];
  },
  // Enable compression
  compress: true,
  allowedDevOrigins: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://192.168.1.12:3000',
    'http://192.168.1.12',
    '192.168.1.12:3000',
    '192.168.1.12',
    'localhost',
    '127.0.0.1',
  ],
  webpack: (config: any, { webpack, isServer }: { webpack: any; isServer: boolean }) => {
    // Fix Windows case-sensitivity issues for locale JSON files
    if (process.platform === 'win32') {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /src[\\/]locales[\\/].*\.json$/i,
          (resource: any) => {
            if (resource.request && typeof resource.request === 'string') {
              resource.request = resource.request.replace(/^[A-Z]:/, (match: string) => match.toLowerCase());
            }
          }
        )
      );
    }

    // Bundle analysis
    if (process.env.ANALYZE === 'true') {
      const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
      config.plugins.push(
        new BundleAnalyzerPlugin({
          analyzerMode: 'static',
          reportFilename: isServer ? '../analyze/server.html' : '../analyze/client.html',
          openAnalyzer: false,
        })
      );
    }

    // Tree shaking optimization
    config.optimization = {
      ...config.optimization,
      usedExports: true,
      sideEffects: false,
    };

    // Code splitting
    config.optimization.splitChunks = {
      chunks: 'all',
      cacheGroups: {
        default: false,
        vendors: false,
        // Commons chunk
        commons: {
          name: 'commons',
          chunks: 'all',
          minChunks: 2,
          priority: 10,
          reuseExistingChunk: true,
        },
        // Vendor libraries
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
          priority: 20,
        },
        // React and related
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom|scheduler|prop-types|use-sync-external-store)[\\/]/,
          name: 'react',
          chunks: 'all',
          priority: 30,
        },
        // Radix UI
        radix: {
          test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
          name: 'radix',
          chunks: 'all',
          priority: 30,
        },
        // Framer Motion
        framer: {
          test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
          name: 'framer',
          chunks: 'all',
          priority: 30,
        },
        // Supabase
        supabase: {
          test: /[\\/]node_modules[\\/]@supabase[\\/]/,
          name: 'supabase',
          chunks: 'all',
          priority: 30,
        },
        // Lucide icons
        lucide: {
          test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
          name: 'lucide',
          chunks: 'all',
          priority: 30,
        },
      },
    };

    return config;
  },
};

export default withPWAConfig(withAnalyzer(withNextIntl(nextConfig)));