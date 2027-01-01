import { jsonLdString } from '@/lib/jsonLd'
import type { Metadata } from 'next'
import {
  buildFaqPageJsonLd,
  buildItemListJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  SITE_URL,
} from '@/lib/seo'
import { HomeNew } from '@/views/HomeNew'
import { getHomeData } from '@/lib/data/homeShelf'
import { getSiteSeoContext } from '@/lib/seoSettings'
import { HOME_FAQ } from '@/lib/homeFaq'

/** Cached page, rebuilt at most every ten minutes. Do not read headers or cookies here: that would make it run on every visit. */
export const revalidate = 600

export async function generateMetadata(): Promise<Metadata> {
  const { seo, siteOgImage } = await getSiteSeoContext()
  return buildMetadata({
    title: seo.homepage_meta_title,
    description: seo.homepage_meta_description,
    path: '/',
    image: siteOgImage,
    exactTitle: true,
  })
}

export default async function HomePage() {
  const [data, { seo, siteOgImage }] = await Promise.all([
    getHomeData().catch(() => null),
    getSiteSeoContext(),
  ])
  const featured = data?.shelves[0]?.items ?? []
  const webPageJsonLd = buildWebPageJsonLd({
    name: seo.homepage_meta_title,
    description: seo.homepage_meta_description,
    path: '/',
    image: siteOgImage,
  })
  const faqJsonLd = buildFaqPageJsonLd(HOME_FAQ)
  const listJsonLd =
    featured.length > 0
      ? buildItemListJsonLd(
          featured.map((p) => ({
            name: p.title,
            url: `${SITE_URL}/pattern/${p.slug}`,
          })),
        )
      : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webPageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd) }} />
      {listJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(listJsonLd) }} />
      )}
      <HomeNew data={data} />
    </>
  )
}
