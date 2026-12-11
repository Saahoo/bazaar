// src/lib/config/site-url.ts
// Canonical site URL for auth redirects and absolute links.
// Uses NEXT_PUBLIC_SITE_URL if set, otherwise falls back to window.location.origin
// in the browser, or a localhost default in server/edge contexts.

const DEFAULT_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/**
 * Returns the canonical site URL (no trailing slash).
 * - Browser: prefers window.location.origin (handles custom domain + preview deploys)
 * - Server: uses NEXT_PUBLIC_SITE_URL or localhost fallback
 */
export function getSiteUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_SITE_URL.replace(/\/+$/, '');
}

/**
 * Builds an absolute auth callback URL for the current locale.
 */
export function getAuthCallbackUrl(locale: string, path = 'auth/callback'): string {
  return `${getSiteUrl()}/${locale}/${path}`;
}

/**
 * Builds an absolute password-reset URL for the current locale.
 */
export function getResetPasswordUrl(locale: string): string {
  return `${getSiteUrl()}/${locale}/reset-password`;
}
