import type { NextConfig } from 'next'
import { RENAMED_PATTERN_SLUGS } from './src/lib/slugRedirects'

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : '*.supabase.co'

/**
 * Site-wide security headers (Next.js `headers()` — applied to all routes).
 * HSTS is left to Vercel (already set on the live edge); do not duplicate here.
 *
 * Framing: both X-Frame-Options: DENY (legacy) and CSP frame-ancestors 'none'
 * (modern). Prefer CSP for new browsers; XFO covers older ones.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next hydration + JSON-LD inline; GA gtag loader; Lemon.js overlay; Pinterest Tag
  // GA4 may also pull helpers from www.google-analytics.com (not only googletagmanager.com).
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://assets.lemonsqueezy.com https://s.pinimg.com https://ct.pinterest.com https://*.paddle.com",
  "style-src 'self' 'unsafe-inline' https://*.paddle.com",
  "img-src 'self' data: blob: https://*.supabase.co https://notioncreativeart.com https://www.notioncreativeart.com https://images.unsplash.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net https://ct.pinterest.com https://*.pinimg.com https://*.paddle.com",
  // next/font self-hosts — no fonts.googleapis.com
  "font-src 'self' data: https://*.paddle.com",
  // Pageview hits use fetch/sendBeacon (connect-src). Include apex analytics.google.com
  // (CSP *.analytics.google.com does NOT cover the apex host) + regional GA + DoubleClick.
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://*.lemonsqueezy.com https://ct.pinterest.com https://*.pinterest.com https://*.paddle.com",
  // Lemon checkout overlay (+ nested Stripe card iframe inside overlay); Paddle inline checkout frame
  "frame-src https://*.lemonsqueezy.com https://lemonsqueezy.com https://js.stripe.com https://ct.pinterest.com https://*.paddle.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.lemonsqueezy.com",
  "object-src 'none'",
  "worker-src 'self' blob:",
  'upgrade-insecure-requests',
]
  .join('; ')
  .replace(/\s+/g, ' ')
  .trim()

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
]

const nextConfig: NextConfig = {
  images: {
    // Photos are served straight from the pre-sized WebP files in Supabase Storage (see src/lib/imageLoader.ts),
    // not through Vercel's image optimiser, whose quota ran out and answered 402 (broken images).
    loader: 'custom',
    loaderFile: './src/lib/imageLoader.ts',
    // Prefer AVIF when the browser accepts it; fall back to WebP.
    formats: ['image/avif', 'image/webp'],
    // Gallery sources top out at large≈1000 / full≈1600; stage CSS width is rarely
    // above ~1200. Cap deviceSizes so /_next/image does not cold-encode 1920–3840.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    // Thumbnails / icons (next/image `sizes` in px) — keep Next defaults.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Product-image GET responses already use max-age=31536000 (upload cacheControl);
    // keep optimized /_next/image responses warm for a month as well.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Next 16 defaults to [75] only — allowlist 85 for hero sharpness.
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: supabaseHost,
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'notioncreativeart.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['@supabase/supabase-js'],
    // inlineCss was removed: it copied the ~116 KB stylesheet three times into every page (style tag + two RSC copies),
    // which made every ISR entry ~350 KB bigger and burned Vercel Fast Origin Transfer / ISR writes on the free plan.
  },
  /**
   * WordPress / WooCommerce cutover — 308 permanent redirects only where a
   * real Next.js equivalent exists. Patterns with no equivalent stay 404
   * (do not soft-redirect to `/`).
   *
   * Wayback Machine / Common Crawl had no usable captures for this domain
   * (Archive.org offline / empty CDX). Mapping uses standard WooCommerce
   * permalinks plus live slug parity checks (e.g. /product/{slug} → /pattern/{slug}).
   */
  async redirects() {
    return [
      // Shortened product web addresses: one permanent hop from each old address.
      ...RENAMED_PATTERN_SLUGS.map(([from, to]) => ({
        source: `/pattern/${from}`,
        destination: `/pattern/${to}`,
        permanent: true,
      })),
      // The old filter URL for free patterns now lives on its own indexable page.
      {
        source: '/shop',
        has: [{ type: 'query' as const, key: 'price', value: 'free' }],
        destination: '/free-crochet-patterns',
        permanent: true,
      },
      // WooCommerce default product base → Next.js pattern PDP
      {
        source: '/product/:slug',
        destination: '/pattern/:slug',
        permanent: true,
      },
      // Occasional alternate product base
      {
        source: '/products/:slug',
        destination: '/pattern/:slug',
        permanent: true,
      },
      // An old category that now has a close match: the animal hub. Other retired categories stay 404.
      {
        source: '/shop/pet-animals',
        destination: '/amigurumi-animals',
        permanent: true,
      },
      // WooCommerce product categories → shop category routes
      {
        source: '/product-category/:slug',
        destination: '/shop/:slug',
        permanent: true,
      },
      // WooCommerce customer account area
      {
        source: '/my-account',
        destination: '/account',
        permanent: true,
      },
      {
        source: '/my-account/orders',
        destination: '/account/orders',
        permanent: true,
      },
      {
        source: '/my-account/view-order/:orderId',
        destination: '/account/orders/:orderId',
        permanent: true,
      },
      {
        source: '/my-account/downloads',
        destination: '/account/downloads',
        permanent: true,
      },
      {
        source: '/my-account/edit-account',
        destination: '/account/profile',
        permanent: true,
      },
      {
        source: '/my-account/edit-address',
        destination: '/account/addresses',
        permanent: true,
      },
      {
        source: '/my-account/lost-password',
        destination: '/reset-password',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
