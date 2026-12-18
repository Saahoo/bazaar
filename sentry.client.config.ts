import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  debug: false,
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
  // Set environment
  environment: process.env.NODE_ENV || 'development',
  // Release tracking
  release: process.env.NEXT_PUBLIC_APP_VERSION,
  // Filter out certain errors
  ignoreErrors: [
    'NEXT_NOT_FOUND',
    'NEXT_REDIRECT',
    'ChunkLoadError',
    'Loading chunk',
    'ResizeObserver loop',
  ],
  // Performance monitoring
  profilesSampleRate: 1.0,
});