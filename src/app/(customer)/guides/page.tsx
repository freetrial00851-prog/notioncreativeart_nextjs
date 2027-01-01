import Image from 'next/image'
import Link from 'next/link'
import { jsonLdString } from '@/lib/jsonLd'
import { buildBreadcrumbListJsonLd, buildCollectionPageJsonLd, buildMetadata } from '@/lib/seo'
import { getAllGuides } from '@/lib/guides'
import { COURSE, HOOK_FINDER, LESSONS, LEVELS, levelSlugs, LOOK_UP_GROUPS, LOOK_UPS } from '@/lib/guideCourse'
import { LESSON_DRAWINGS } from '@/lib/guideDrawings'
import { LevelBars, NIcon } from '@/components/NIcon'
import { StartButton } from '@/components/guides/CourseProgress'
import { Drawing, guideName } from '@/components/guides/GuideParts'
import { HookFinder } from '@/components/guides/HookFinder'
import { LookUpList } from '@/components/guides/LookUpList'

const DESCRIPTION =
  'Plain-English crochet guides: how to start, every basic stitch, amigurumi finishing, yarn and hook choices and care, to help you start and finish your next project.'

export const metadata = buildMetadata({
  title: 'Crochet Guides and Tutorials',
  description: DESCRIPTION,
  path: '/guides',
})

/** What the finished work of each level can look like. */
const LEVEL_PHOTOS: Record<string, string> = {
  beginner: 'https://anlsellghialszuuvipw.supabase.co/storage/v1/object/public/product-images/883362ad-3c3c-4f8f-901c-2d0a982891d7-plush_turtle_sitting_on_placemat_202609092313-card.webp',
  intermediate: 'https://anlsellghialszuuvipw.supabase.co/storage/v1/object/public/product-images/18c7eadb-72ff-4905-9c45-f1e7102e3614-6-card.webp',
  advanced: 'https://anlsellghialszuuvipw.supabase.co/storage/v1/object/public/product-images/5d0872af-d02b-4aab-9eca-89b22eacb8d6-cat_toy_on_baby_blankets_202608231853-card.webp',
}

export default function GuidesIndexPage() {
  const guides = getAllGuides()
  // A guide that is in neither list still shows up, so none is ever hidden by mistake.
  const rest = guides.filter((g) => !LESSONS[g.slug] && !LOOK_UPS[g.slug])
  const groups = [...LOOK_UP_GROUPS, ...(rest.length ? [{ title: 'More guides', slugs: rest.map((g) => g.slug) }] : [])].map((g) => ({
    title: g.title,
    items: g.slugs.map((slug) => ({
      slug,
      name: guideName(slug),
      words: [guideName(slug), guides.find((x) => x.slug === slug)?.title, LOOK_UPS[slug]?.answer, g.title].join(' ').toLowerCase(),
    })),
  }))
  const collectionJsonLd = buildCollectionPageJsonLd({ name: 'Crochet guides', description: DESCRIPTION, path: '/guides' })
  const breadcrumbJsonLd = buildBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }} />

      <div className="n-sand">
        <div className="n-in">
          <nav className="n-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden>›</span>
            <span>Guides</span>
          </nav>
          <div className="n-ghero pb-[52px] pt-1.5">
            <div>
              <h1>Learn to crochet</h1>
              <p className="n-soft mb-6 mt-3.5 max-w-[26em] text-[1.2rem]">
                Start with one loop. {levelSlugs(LEVELS[0]).length} short lessons later, you know how to make a toy.
              </p>
              <div className="n-row">
                <StartButton lessons={COURSE.map((c) => ({ slug: c.slug, label: `${c.level.id === 'beginner' ? '' : `${c.level.id} `}lesson ${c.number}` }))} />
                <a className="n-more" href="#look-it-up">Look something up</a>
              </div>
            </div>
            <div className="n-pic">
              <Image
                src="/guides/how-to-single-crochet/sc-03.webp"
                alt="Hands working a row of single crochet in green yarn"
                width={1200}
                height={900}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 680px) 100vw, 600px"
              />
            </div>
          </div>
        </div>
      </div>

      <nav className="n-lvn" aria-label="Levels">
        <div className="n-in">
          {LEVELS.map((l) => (
            <a key={l.id} href={`#${l.id}`}>
              <LevelBars level={l.id} />
              <b>{l.title}</b>
              <span>{levelSlugs(l).length} lessons</span>
            </a>
          ))}
        </div>
      </nav>

      <div className="n-in">
        {LEVELS.map((l) => (
          <section key={l.id} className="n-lev" id={l.id}>
            <div className="n-lh">
              <h2>{l.title}</h2>
              <p>{l.intro}</p>
              <div className="n-pic">
                <Image src={LEVEL_PHOTOS[l.id]} alt="" fill sizes="(max-width: 680px) 100vw, 360px" />
              </div>
            </div>
            <div>
              {l.groups.map((g) => (
                <div key={g.title} className="[&+&]:mt-9">
                  <h3>{g.title}</h3>
                  <ol className="n-ll">
                    {g.slugs.map((slug) => (
                      <li key={slug}>
                        <Link href={`/guides/${slug}`}>
                          <Drawing className="n-sy" svg={LESSON_DRAWINGS[slug]()} />
                          <span className="n-lt">
                            <b>{levelSlugs(l).indexOf(slug) + 1}. {guideName(slug)}</b>
                            <span>{LESSONS[slug].answer}</span>
                          </span>
                          <NIcon name="right" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="n-sec n-apr">
        <div className="n-in n-read">
          <div>
            <h2>Which hook for my yarn?</h2>
            <p className="mt-3 max-w-[28em]">
              Pick your yarn and what you are making. Your pattern may ask for another size. If it does, follow the pattern.
            </p>
            <Link className="n-more mt-2.5 !text-ink" href="/guides/crochet-hook-sizes-chart">Full hook sizes chart</Link>
          </div>
          <HookFinder rows={HOOK_FINDER} />
        </div>
      </section>

      <section className="n-sec" id="look-it-up">
        <div className="n-in">
          <LookUpList groups={groups} />
        </div>
      </section>
    </>
  )
}
