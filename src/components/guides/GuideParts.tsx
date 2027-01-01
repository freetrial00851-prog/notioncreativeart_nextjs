import type { ReactNode } from 'react'
import Image from 'next/image'
import { Fold } from '@/components/Fold'
import { GuideBody, Inline } from './GuideBody'
import { LESSONS, LOOK_UPS, type StepVisual } from '@/lib/guideCourse'
import { hookDrawing, roundsDrawing, SYMBOL_DRAWINGS } from '@/lib/guideDrawings'
import { slugifyHeading } from '@/lib/guideMeta'
import { getGuide, type Guide, type GuideBlock } from '@/lib/guides'

export type GuideSection = { heading: string; blocks: GuideBlock[] }

/** The short name a guide goes by in the course; its full title if it has none yet. */
export const guideName = (slug: string) => LESSONS[slug]?.name ?? LOOK_UPS[slug]?.name ?? getGuide(slug)?.title ?? slug

/** The article cut at its headings. `intro` is what stands before the first one. */
export function guideSections(guide: Guide): { intro: GuideBlock[]; sections: GuideSection[] } {
  const intro: GuideBlock[] = []
  const sections: GuideSection[] = []
  for (const b of guide.body) {
    if (b.type === 'h2') sections.push({ heading: b.text, blocks: [] })
    else if (sections.length === 0) intro.push(b)
    else sections[sections.length - 1].blocks.push(b)
  }
  return { intro, sections }
}

/** The section that lists problems in a table of problem, cause and fix. */
export const findFixes = (sections: GuideSection[]) =>
  sections.find((s) => /common|problem|mistake/i.test(s.heading) && s.blocks.some((b) => b.type === 'table' && b.head.length === 3))

const dot = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`)

export function FixFolds({ section }: { section: GuideSection }) {
  const others = section.blocks.filter((b) => !(b.type === 'table' && b.head.length === 3))
  return (
    <section className="n-fo" id={slugifyHeading(section.heading)}>
      <h2>If it looks wrong</h2>
      <div>
        {section.blocks.flatMap((b, i) =>
          b.type === 'table' && b.head.length === 3
            ? b.rows.map(([what, why, fix], r) => (
                <Fold key={`${i}-${r}`} title={what}>
                  <p><b>Why:</b> <Inline text={dot(why)} /></p>
                  <p><b>Do this:</b> <Inline text={dot(fix)} /></p>
                </Fold>
              ))
            : [],
        )}
        {others.length > 0 && (
          <Fold title="More help with mistakes">
            <GuideBody blocks={others} />
          </Fold>
        )}
      </div>
    </section>
  )
}

const shortHeading = (h: string) => h.replace(/^\d\.\s|^Step \d: /, '')

export function SectionFolds({ title, sections, children }: { title: string; sections: GuideSection[]; children?: ReactNode }) {
  if (sections.length === 0 && !children) return null
  return (
    <section className="n-fo">
      <h2>{title}</h2>
      <div>
        {children}
        {sections.map((s) => (
          <Fold key={s.heading} id={slugifyHeading(s.heading)} title={shortHeading(s.heading)}>
            <GuideBody blocks={s.blocks} />
          </Fold>
        ))}
      </div>
    </section>
  )
}

/** A drawing from our own fixed SVG strings. */
export const Drawing = ({ svg, className }: { svg: string; className?: string }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />
)

const LINE = ['Rnd 3:', '(sc 1, inc)', 'x 6', '(18)']

export function StepPicture({ visual, slug, alts }: { visual: StepVisual; slug: string; alts: Map<string, string> }) {
  if ('photo' in visual) {
    const src = visual.photo.startsWith('/') ? visual.photo : `/guides/${slug}/${visual.photo}.webp`
    return <Image src={src} alt={alts.get(src) ?? ''} width={1200} height={900} sizes="(max-width: 680px) 100vw, 270px" />
  }
  if ('hook' in visual) {
    return (
      <span className="n-dr">
        <Drawing svg={hookDrawing(visual.hook, visual.yarnOver, visual.newColor)} />
        <small>{visual.hook} {visual.hook === 1 ? 'loop' : 'loops'}{visual.yarnOver ? ' and a yarn over' : ''}</small>
      </span>
    )
  }
  if ('round' in visual) {
    return (
      <span className="n-dr">
        <Drawing svg={roundsDrawing(visual.round)} />
        <small>{visual.round * 6} stitches</small>
      </span>
    )
  }
  if ('linePart' in visual) {
    return (
      <span className="n-dr">
        <span className="n-ln2 block">
          {LINE.map((t, i) => (i === visual.linePart ? <b key={t}>{t} </b> : <span key={t}>{t} </span>))}
        </span>
      </span>
    )
  }
  return <Drawing className="n-dr" svg={SYMBOL_DRAWINGS[visual.symbol]()} />
}

/** Alt text of every photo in the article, so the same photo in a step says the same thing. */
export function photoAlts(guide: Guide): Map<string, string> {
  const m = new Map<string, string>()
  for (const b of guide.body) {
    if (b.type === 'image') m.set(b.src, b.alt)
    else if (b.type === 'gallery') b.images.forEach((i) => m.set(i.src, i.alt))
  }
  return m
}

export function QuickAnswers({ guide }: { guide: Guide }) {
  if (!guide.faq?.length) return null
  return (
    <section className="n-fo">
      <h2>Quick answers</h2>
      <div>
        {guide.faq.map((f) => (
          <Fold key={f.q} title={f.q}>
            <p><Inline text={f.a} /></p>
          </Fold>
        ))}
      </div>
    </section>
  )
}

export function GuideByline({ guide }: { guide: Guide }) {
  const date = new Date(`${guide.dateModified}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
  return (
    <p className="n-soft mt-8">
      By {guide.author}. Updated <time dateTime={guide.dateModified}>{date}</time>.
    </p>
  )
}
