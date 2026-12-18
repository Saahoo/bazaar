import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/i18n/config';

// Simple in-memory rate limit store (use Redis/Upstash in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMITS = {
  api: { windowMs: 60000, maxRequests: 100 },
  search: { windowMs: 60000, maxRequests: 30 },
  auth: { windowMs: 900000, maxRequests: 5 },
  post: { windowMs: 3600000, maxRequests: 10 },
  default: { windowMs: 60000, maxRequests: 60 },
};

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    request.ip ||
    'unknown'
  );
}

function getRateLimitKey(request: NextRequest, type: keyof typeof RATE_LIMITS): string {
  const ip = getClientIp(request);
  return `${type}:${ip}`;
}

function checkRateLimit(key: string, type: keyof typeof RATE_LIMITS): boolean {
  const limit = RATE_LIMITS[type];
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.windowMs });
    return true;
  }

  if (record.count >= limit.maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

function getRateLimitHeaders(key: string, type: keyof typeof RATE_LIMITS): Record<string, string> {
  const limit = RATE_LIMITS[type];
  const record = rateLimitStore.get(key);
  const remaining = record ? Math.max(0, limit.maxRequests - record.count) : limit.maxRequests;
  const resetTime = record ? Math.ceil((record.resetTime - Date.now()) / 1000) : Math.ceil(limit.windowMs / 1000);

  return {
    'X-RateLimit-Limit': limit.maxRequests.toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': resetTime.toString(),
  };
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  // Get user session without forcing refresh - avoids "Invalid Refresh Token" errors
  // Only call getUser() which doesn't attempt token refresh
  const { data: { user } } = await supabase.auth.getUser();

  // Locale detection from path
  const pathname = request.nextUrl.pathname;
  const pathnameHasLocale = ['en', 'ps', 'fa'].some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (!pathnameHasLocale) {
    const locale = DEFAULT_LOCALE;
    return NextResponse.redirect(
      new URL(`/${locale}${pathname}${request.nextUrl.search}`, request.url)
    );
  }

  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );

  // CSP for production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://plausible.io; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob:; font-src 'self' data:; connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://plausible.io; frame-ancestors 'none';"
    );
  }

  // Rate limiting
  let rateLimitType: keyof typeof RATE_LIMITS = 'default';

  if (pathname.startsWith('/api/search')) {
    rateLimitType = 'search';
  } else if (pathname.startsWith('/api/auth') || pathname.startsWith('/api/push')) {
    rateLimitType = 'auth';
  } else if (pathname.startsWith('/api/') && request.method === 'POST') {
    rateLimitType = 'post';
  } else if (pathname.startsWith('/api/')) {
    rateLimitType = 'api';
  }

  const rateLimitKey = getRateLimitKey(request, rateLimitType);
  const allowed = checkRateLimit(rateLimitKey, rateLimitType);

  if (!allowed) {
    const headers = getRateLimitHeaders(rateLimitKey, rateLimitType);
    return new NextResponse(
      JSON.stringify({ error: 'Too Many Requests', message: 'Rate limit exceeded. Please try again later.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
          'Retry-After': headers['X-RateLimit-Reset'],
        },
      }
    );
  }

  // Add rate limit headers to response
  const rateLimitHeaders = getRateLimitHeaders(rateLimitKey, rateLimitType);
  Object.entries(rateLimitHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Cache control for static assets
  if (
    pathname.match(/\.(js|css|woff2|woff|ttf|otf|ico|svg|png|jpg|jpeg|webp|avif)$/) ||
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/_next/image/')
  ) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // Image optimization cache
  if (pathname.startsWith('/_next/image')) {
    response.headers.set('Cache-Control', 'public, max-age=2592000, s-maxage=2592000, immutable');
  }

  // HSTS for production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return response;
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    request.ip ||
    'unknown'
  );
}

function getRateLimitKey(request: NextRequest, type: keyof typeof RATE_LIMITS): string {
  const ip = getClientIp(request);
  return `${type}:${ip}`;
}

function checkRateLimit(key: string, type: keyof typeof RATE_LIMITS): boolean {
  const limit = RATE_LIMITS[type];
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.windowMs });
    return true;
  }

  if (record.count >= limit.maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

function getRateLimitHeaders(key: string, type: keyof typeof RATE_LIMITS): Record<string, string> {
  const limit = RATE_LIMITS[type];
  const record = rateLimitStore.get(key);
  const remaining = record ? Math.max(0, limit.maxRequests - record.count) : limit.maxRequests;
  const resetTime = record ? Math.ceil((record.resetTime - Date.now()) / 1000) : Math.ceil(limit.windowMs / 1000);

  return {
    'X-RateLimit-Limit': limit.maxRequests.toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': resetTime.toString(),
  };
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - manifest.json
     * - robots.txt
     * - sitemap.xml
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.ico$|public|manifest\\.json|robots\\.txt|sitemap\\.xml).*)',
  ],
};