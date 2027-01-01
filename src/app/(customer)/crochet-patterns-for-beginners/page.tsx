import { Fold } from '@/components/Fold'
import { StarterSteps } from '@/components/StarterSteps'
import Link from 'next/link'
import type { Metadata } from 'next'
import { jsonLdString } from '@/lib/jsonLd'
import {
  SITE_URL,
  buildBreadcrumbListJsonLd,
  buildCollectionPageJsonLd,
  buildItemListJsonLd,
  buildMetadata,
} from '@/lib/seo'
import { getBeginnerSeed } from '@/lib/data/products'
import { PatternCard } from '@/components/PatternCard'
import { PatternGrid } from '@/components/PatternGrid'
import { GuideBody } from '@/components/guides/GuideBody'
import { CollapsibleContent } from '@/components/CollapsibleContent'
import { beginnersContent } from '@/content/pages/beginners'

const PATH = '/crochet-patterns-for-beginners'
const TITLE = 'Crochet Patterns for Beginners (Free and Paid PDFs)'
const DESCRIPTION =
  'Easy crochet patterns for beginners: free and paid amigurumi PDFs with materials lists and clear skill levels. Instant download, no account needed.'

/** Static on purpose: this page has no filters or pages, so it can be prerendered and its title and description sit in the HTML head. */
export const metadata: Metadata = buildMetadata({ title: TITLE, description: DESCRIPTION, path: PATH })

/** Rebuild every five minutes so new beginner patterns appear without a deploy. */
export const revalidate = 900

/** Dedicated, indexable landing page for "crochet patterns for beginners" (the ?level=beginner filter is not indexable). */
export default async function BeginnersHubPage() {
  const seed = await getBeginnerSeed(24)
  const free = seed?.free ?? []
  const paid = seed?.paid ?? []
  const freeTotal = seed?.freeTotal ?? 0
  const paidTotal = seed?.paidTotal ?? 0

  const collectionJsonLd = buildCollectionPageJsonLd({ name: 'Crochet patterns for beginners', description: DESCRIPTION, path: PATH })
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Crochet Patterns for Beginners', path: PATH },
  ])
  const itemListJsonLd = buildItemListJsonLd([...free, ...paid].slice(0, 24).map((p) => ({ name: p.title, url: `${SITE_URL}/pattern/${p.slug}` })))

  const firstParagraphIndex = beginnersContent.body.findIndex((b) => b.type === 'p')
  const cut = firstParagraphIndex === -1 ? beginnersContent.body.length : firstParagraphIndex + 1
  const intro = beginnersContent.body.slice(0, cut)
  const more = beginnersContent.body.slice(cut)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }} />
      {itemListJsonLd.itemListElement.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(itemListJsonLd) }} />
      )}

      <div className="n-in">
        <nav className="n-crumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden>›</span>
          <Link href="/shop">All patterns</Link>
          <span aria-hidden>›</span>
          <span>Beginner</span>
        </nav>
        <div className="n-ph1">
          <h1>Crochet Patterns for Beginners</h1>
          <p>
            These patterns are marked beginner level. Each one has a materials list, stitch counts and a PDF you can download straight away, with no account needed.
            {freeTotal + paidTotal > 0 && <> {freeTotal} are free and {paidTotal} are paid.</>}
          </p>
        </div>
        <nav className="n-chips" aria-label="On this page">
          <a href="#first-steps" className="n-chip">First steps</a>
          {free.length > 0 && <a href="#free-beginner-patterns" className="n-chip">Free patterns</a>}
          {paid.length > 0 && <a href="#more-beginner-patterns" className="n-chip">More beginner patterns</a>}
        </nav>
      </div>

      <section id="first-steps" className="n-in scroll-mt-24 pb-14 pt-4">
        <div className="n-top">
          <div>
            <h2>Learn these three things first</h2>
            <p>
              Then read <Link href="/guides/how-to-read-a-crochet-pattern" className="text-primary underline underline-offset-4">how to read a crochet pattern</Link>, and you can start.
            </p>
          </div>
          <Link href="/guides/how-to-crochet-for-beginners" className="n-more">How to crochet for beginners</Link>
        </div>
        <StarterSteps />
      </section>

      {free.length > 0 && (
        <section id="free-beginner-patterns" aria-labelledby="free-beginner-heading" className="n-in scroll-mt-24 pb-14 pt-4">
          <div className="n-top">
            <h2 id="free-beginner-heading">Free crochet patterns for beginners</h2>
            <Link href="/free-crochet-patterns" className="n-more">
              All free patterns
            </Link>
          </div>
          <PatternGrid variant="shop">
            {free.map((p, i) => (
              <PatternCard key={p.id} product={p} priority={i < 4} />
            ))}
          </PatternGrid>
        </section>
      )}

      {paid.length > 0 && (
        <section id="more-beginner-patterns" aria-labelledby="more-beginner-heading" className="n-in scroll-mt-24 pb-14 pt-4">
          <div className="n-top">
            <h2 id="more-beginner-heading">More beginner crochet patterns</h2>
            <Link href="/shop/amigurumi" className="n-more">
              All amigurumi patterns
            </Link>
          </div>
          <PatternGrid variant="shop">
            {paid.map((p) => (
              <PatternCard key={p.id} product={p} />
            ))}
          </PatternGrid>
        </section>
      )}

      <section aria-label="About crochet patterns for beginners" className="n-sec n-sand">
        <div className="n-in n-essay">
          <GuideBody blocks={intro} />
          <CollapsibleContent>
            <div className="mt-5">
              <GuideBody blocks={more} />
              <div className="mt-10">
                <h2 className="mb-2 text-[1.7rem]">Frequently asked questions</h2>
                {beginnersContent.faq.map((f) => (
                  <Fold key={f.q} title={f.q}>
                    <p>{f.a}</p>
                  </Fold>
                ))}
              </div>
            </div>
          </CollapsibleContent>
        </div>
      </section>
    </>
  )
}
