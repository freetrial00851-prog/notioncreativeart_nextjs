import type { Metadata, Viewport } from 'next'
import { Lexend, Nunito_Sans } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { Providers } from '@/components/Providers'
import { jsonLdString } from '@/lib/jsonLd'
import { getCheckoutProvider } from '@/lib/data/checkout'
import { CheckoutProviderContext } from '@/lib/CheckoutProviderContext'
import { SITE_NAME, SITE_URL, buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo'
import { DEFAULT_HOMEPAGE_META_DESCRIPTION, getSiteSeoContext } from '@/lib/seoSettings'

/** Lexend: headings, prices and the logo. Nunito Sans: everything else. */
const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
})
const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  variable: '--font-nunito-sans',
  display: 'swap',
})

/** Critical for mobile — without this, browsers render at desktop width. */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FFFFFF',
}

/** Site-wide metadata defaults — child pages override title, description, canonical, and image. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo, siteOgImage } = await getSiteSeoContext()
  const description = seo.homepage_meta_description.trim() || DEFAULT_HOMEPAGE_META_DESCRIPTION

  const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    description,
    // Pinterest Business domain verification (site-wide)
    other: {
      'p:domain_verify': 'e8b985884176f6922bcdd25b8e3e06b0',
    },
  }

  if (siteOgImage) {
    metadata.openGraph = {
      images: [{ url: siteOgImage, width: 1200, height: 630, alt: SITE_NAME }],
    }
    metadata.twitter = {
      card: 'summary_large_image',
      images: [siteOgImage],
    }
  }

  return metadata
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const checkoutProvider = await getCheckoutProvider()
  const orgJsonLd = buildOrganizationJsonLd()
  const siteJsonLd = buildWebSiteJsonLd()

  return (
    <html lang="en" className={`${lexend.variable} ${nunitoSans.variable}`}>
      <head>
        {/* SVG favicon (public/) — raster + apple-touch icons auto-wired from src/app/ */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        {/* Runs before first paint: a visitor who already chose never sees the cookie bar flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('nca_cookie_consent'))document.documentElement.classList.add('cookie-decided')}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd) }}
        />
      </head>
      <body className="font-body antialiased">
        <CheckoutProviderContext initial={checkoutProvider}>
          <Providers>{children}</Providers>
        </CheckoutProviderContext>
        {/* Lemon Squeezy's overlay script is only needed while Lemon Squeezy is the shop's payment provider. */}
        {checkoutProvider !== 'paddle' && <Script src="https://assets.lemonsqueezy.com/lemon.js" strategy="afterInteractive" />}
      </body>
    </html>
  )
}
