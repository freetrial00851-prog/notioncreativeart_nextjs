import Link from 'next/link'
import { NIcon } from '@/components/NIcon'
import { HOOK_FINDER, LOOK_UP_GROUPS, LOOK_UPS } from '@/lib/guideCourse'
import { slugifyHeading } from '@/lib/guideMeta'
import { getGuide, type Guide } from '@/lib/guides'
import { GuideBody } from './GuideBody'
import { findFixes, FixFolds, GuideByline, guideName, guideSections, QuickAnswers, SectionFolds } from './GuideParts'
import { HookFinder } from './HookFinder'

/** A guide you open for one answer: the answer and its chart first, the rest folded. */
export function LookUpPage({ guide }: { guide: Guide }) {
  const info = LOOK_UPS[guide.slug]
  const group = LOOK_UP_GROUPS.find((g) => g.slugs.includes(guide.slug))
  const { intro, sections } = guideSections(guide)
  // A guide without an entry in guideCourse.ts is shown open from top to bottom.
  const open = info ? sections.filter((s) => info.open.test(s.heading)).slice(0, 3) : sections
  const fixes = findFixes(sections.filter((s) => !open.includes(s)))
  const readNext = [...new Set([...(guide.related ?? []), ...(group?.slugs ?? [])])].filter((s) => s !== guide.slug && getGuide(s)).slice(0, 6)

  return (
    <>
      <div className="n-sand">
        <div className="n-in">
          <nav className="n-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden>›</span>
            <Link href="/guides">Guides</Link>
            {group && (
              <>
                <span aria-hidden>›</span>
                <span>{group.title}</span>
              </>
            )}
          </nav>
          <div className="n-ph1 pb-11">
            <h1>{info?.name ?? guide.title}</h1>
            <p className="!text-ink">{info?.answer ?? guide.description}</p>
          </div>
        </div>
      </div>

      <div className="n-in pb-14 pt-5">
        {guide.slug === 'crochet-hook-sizes-chart' && (
          <section className="n-op">
            <h2>Find your hook</h2>
            <div className="n-sandb"><HookFinder rows={HOOK_FINDER} /></div>
          </section>
        )}
        {open.map((s) => (
          <section key={s.heading} className="n-op" id={slugifyHeading(s.heading)}>
            <h2>{s.heading}</h2>
            <GuideBody blocks={[...s.blocks].sort((a, b) => Number(b.type === 'table') - Number(a.type === 'table'))} />
          </section>
        ))}
        {intro.length > 0 && (
          <section className="n-op">
            <h2>In short</h2>
            <GuideBody blocks={intro} />
          </section>
        )}
        {fixes && <FixFolds section={fixes} />}
        <SectionFolds title="More about this" sections={sections.filter((s) => !open.includes(s) && s !== fixes)} />
        <QuickAnswers guide={guide} />
        {readNext.length > 0 && (
          <section className="n-fo n-gs">
            <h2>Read next</h2>
            <ul>
              {readNext.map((s) => (
                <li key={s}>
                  <Link href={`/guides/${s}`}>
                    {guideName(s)} <NIcon name="right" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <GuideByline guide={guide} />
      </div>
    </>
  )
}
