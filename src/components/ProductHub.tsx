import { Fold } from '@/components/Fold'
import Link from 'next/link'
import { jsonLdString } from '@/lib/jsonLd'
import { SITE_URL, buildBreadcrumbListJsonLd, buildCollectionPageJsonLd, buildItemListJsonLd } from '@/lib/seo'
import { getProductsByTerms } from '@/lib/data/products'
import { PatternCard } from '@/components/PatternCard'
import { PatternGrid } from '@/components/PatternGrid'
import { GuideBody } from '@/components/guides/GuideBody'
import type { Hub } from '@/content/pages/hubs'
import type { Product } from '@/lib/types'

const PER_GROUP = 40
/** The database match is a plain substring, so "hen" also finds "chenille". Keep whole words (and plurals) only. */
const FETCH_LIMIT = 200

function matchesTerms(title: string, terms: string[]) {
  return terms.some((t) => {
    const escaped = t.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`\\b${escaped}(?:s|es)?\\b`, 'i').test(title)
  })
}

/** A topic hub: short intro, then the real patterns grouped by theme, then explanatory text and FAQ. Server component. */
export async function ProductHub({ hub }: { hub: Hub }) {
  const results = await Promise.all(hub.groups.map((g) => getProductsByTerms(g.terms, FETCH_LIMIT)))

  // A pattern shows once on the page, in the first group it fits.
  const seen = new Set<string>()
  const groups = hub.groups
    .map((g, i) => {
      const items: Product[] = []
      let total = 0
      for (const p of results[i].filter((r) => matchesTerms(r.title, g.terms))) {
        if (seen.has(p.id)) continue
        total += 1
        if (items.length < PER_GROUP) items.push(p)
      }
      items.forEach((p) => seen.add(p.id))
      return { ...g, items, total }
    })
    .filter((g) => g.items.length > 0)

  const all = groups.flatMap((g) => g.items)
  const collectionJsonLd = buildCollectionPageJsonLd({ name: hub.h1, description: hub.description, path: hub.path })
  const trail = hub.parent ? hub.parent : { name: 'Shop', path: '/shop' }
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: trail.name, path: trail.path },
    { name: hub.h1, path: hub.path },
  ])
  const itemListJsonLd = buildItemListJsonLd(all.slice(0, 24).map((p) => ({ name: p.title, url: `${SITE_URL}/pattern/${p.slug}` })))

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
          <Link href={trail.path}>{trail.name}</Link>
          <span aria-hidden>›</span>
          <span>{hub.h1.split(':')[0]}</span>
        </nav>
        <div className="n-ph1">
          <h1>{hub.h1}</h1>
          <p>{hub.lead}</p>
        </div>
        {groups.length > 1 && (
          <nav className="n-chips" aria-label="On this page">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="n-chip">{g.title}</a>
            ))}
          </nav>
        )}
      </div>

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="n-in scroll-mt-24 pb-14 pt-4">
          <div className="n-top">
            <div>
              <h2>{g.title}</h2>
              <p>{g.intro}</p>
            </div>
            <Link href={g.pageHref ?? `/search?q=${encodeURIComponent(g.searchQ)}`} className="n-more">
              {g.pageHref ? g.pageLabel ?? 'See all' : 'See all'}
            </Link>
          </div>
          <PatternGrid variant="shop">
            {g.items.map((p) => (
              <PatternCard key={p.id} product={p} />
            ))}
          </PatternGrid>
        </section>
      ))}

      <section aria-label={`About ${hub.h1}`} className="n-sec n-sand">
        <div className="n-in n-essay">
          <GuideBody blocks={hub.body} />
          <div className="mt-10">
                <h2 className="mb-2 text-[1.7rem]">Frequently asked questions</h2>
                {hub.faq.map((f) => (
                  <Fold key={f.q} title={f.q}>
                    <p>{f.a}</p>
                  </Fold>
                ))}
              </div>
        </div>
      </section>
    </>
  )
}
