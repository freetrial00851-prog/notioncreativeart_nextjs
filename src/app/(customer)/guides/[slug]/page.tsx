import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { jsonLdString } from '@/lib/jsonLd'
import { buildArticleJsonLd, buildBreadcrumbListJsonLd, buildMetadata } from '@/lib/seo'
import { getAllGuides, getGuide } from '@/lib/guides'
import { LESSONS } from '@/lib/guideCourse'
import { getGuideGroup } from '@/lib/guideMeta'
import { GuidePatterns } from '@/components/guides/GuidePatterns'
import { LessonPage } from '@/components/guides/LessonPage'
import { LookUpPage } from '@/components/guides/LookUpPage'

type Props = { params: Promise<{ slug: string }> }

/** Every guide is known at build time; anything else is a real 404. */
export const dynamicParams = false

/** The patterns under each guide are picked from the live catalogue, so refresh them every hour. */
export const revalidate = 3600

export function generateStaticParams() {
  return getAllGuides().map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) {
    return buildMetadata({ title: 'Guide not found', description: 'This guide could not be found.', path: `/guides/${slug}`, noIndex: true })
  }
  return buildMetadata({ title: guide.title, description: guide.description, path: `/guides/${guide.slug}` })
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) notFound()

  const articleJsonLd = buildArticleJsonLd({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: guide.author,
  })
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }} />
      {LESSONS[guide.slug] ? <LessonPage guide={guide} /> : <LookUpPage guide={guide} />}
      <GuidePatterns slug={guide.slug} groupId={getGuideGroup(guide.slug).id} />
    </>
  )
}
