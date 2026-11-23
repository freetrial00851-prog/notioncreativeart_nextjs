import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

/** Robots.txt — blocks private pages from indexing, points to dynamic sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/account',
        '/admin',
        '/cart',
        '/wishlist',
        '/login',
        '/signup',
        '/reset-password',
        '/order-success',
        '/checkout',
        '/d/',
        '/resend-download',
        '/design-preview',
        '/design-tokens',
        '/dev',
        '/dev-admin',
        '/auth/',
        '/api/',
        '/q/',
        // Search results are noindex and endless; keeping crawlers out also saves server work.
        '/search',
      ],
      },
      {
        // Crawlers that bring no visitors but read the whole site again and again (Vercel's free transfer allowance is limited).
        userAgent: ['Bytespider', 'PetalBot', 'MJ12bot', 'DotBot', 'DataForSeoBot', 'BLEXBot', 'Amazonbot', 'SemrushBot', 'AhrefsBot'],
        disallow: '/',
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
