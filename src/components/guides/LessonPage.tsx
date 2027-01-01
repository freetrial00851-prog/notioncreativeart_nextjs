import Link from 'next/link'
import { Fold } from '@/components/Fold'
import { LevelBars, NIcon } from '@/components/NIcon'
import { COURSE, LESSONS, levelSlugs } from '@/lib/guideCourse'
import { LESSON_DRAWINGS } from '@/lib/guideDrawings'
import type { Guide } from '@/lib/guides'
import { RememberLesson } from './CourseProgress'
import { GuideBody } from './GuideBody'
import { Drawing, findFixes, FixFolds, GuideByline, guideName, guideSections, photoAlts, QuickAnswers, SectionFolds, StepPicture } from './GuideParts'

/** One lesson: short steps with pictures, then something to try, then the rest of the article folded. */
export function LessonPage({ guide }: { guide: Guide }) {
  const lesson = LESSONS[guide.slug]
  const at = COURSE.findIndex((c) => c.slug === guide.slug)
  const { level, number } = COURSE[at]
  const slugs = levelSlugs(level)
  const next = COURSE[at + 1]
  const sameLevel = next?.level === level
  const prev = number > 1 ? slugs[number - 2] : null
  const { intro, sections } = guideSections(guide)
  const fixes = findFixes(sections)
  const rest = sections.filter((s) => s !== fixes)
  const covered = rest.filter((s) => lesson.covered.test(s.heading))
  const alts = photoAlts(guide)

  return (
    <>
      <RememberLesson slug={guide.slug} />
      <div className="n-sand">
        <div className="n-in">
          <nav className="n-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden>›</span>
            <Link href="/guides">Guides</Link>
            <span aria-hidden>›</span>
            <Link href={`/guides#${level.id}`}>{level.title}</Link>
          </nav>
          <div className="n-lhead">
            <div>
              <p className="n-wh">
                <LevelBars level={level.id} />
                {level.title}, lesson {number} of {slugs.length}
              </p>
              <h1>{lesson.name}</h1>
              <p className="n-an">{lesson.answer}</p>
              <p className="n-nd"><b>You need</b> {lesson.need}</p>
            </div>
            <Drawing className="n-lp" svg={LESSON_DRAWINGS[guide.slug]()} />
          </div>
        </div>
      </div>

      <div className="n-in n-lbody">
        <div className="n-st">
          {lesson.parts.map((p) => (
            <section key={p.title}>
              <h2>{p.title}</h2>
              <ol>
                {p.steps.map((s, i) => (
                  <li key={i} className={s.visual ? 'n-v' : undefined}>
                    <span className="n-nn" aria-hidden>{i + 1}</span>
                    <p>{s.text}</p>
                    {s.visual && (
                      <div className="n-sh">
                        <StepPicture visual={s.visual} slug={guide.slug} alts={alts} />
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <aside className="n-ls">
          <details>
            <summary>
              {level.title} lessons <NIcon name="down" />
            </summary>
            <ol>
              {slugs.map((s, i) => (
                <li key={s}>
                  <Link href={`/guides/${s}`} aria-current={s === guide.slug ? 'page' : undefined}>
                    {i + 1}. {guideName(s)}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        </aside>
      </div>

      <section className="n-sec n-apr">
        <div className="n-in n-turn">
          <div>
            <p><b>Your turn</b></p>
            <h2>{lesson.turn}</h2>
            <p>{lesson.check}</p>
          </div>
          <div className="n-nx">
            {!sameLevel && <p>{level.done}</p>}
            {next ? (
              <Link className="n-btn" href={`/guides/${next.slug}`}>
                <span>
                  <small>{sameLevel ? `Next, lesson ${next.number}` : `Start ${next.level.title.toLowerCase()}`}</small>
                  {guideName(next.slug)}
                </span>
                <NIcon name="right" />
              </Link>
            ) : (
              <Link className="n-btn" href="/shop">
                Choose a pattern <NIcon name="right" />
              </Link>
            )}
            {prev && <Link className="n-more !text-ink" href={`/guides/${prev}`}>Back to lesson {number - 1}</Link>}
          </div>
        </div>
      </section>

      <div className="n-in py-14">
        {fixes && <FixFolds section={fixes} />}
        <SectionFolds title="More about this" sections={rest.filter((s) => !covered.includes(s))}>
          {(intro.length > 0 || covered.length > 0) && (
            <Fold title="The same steps in more detail">
              <GuideBody headings blocks={[...intro, ...covered.flatMap((s) => [{ type: 'h2' as const, text: s.heading }, ...s.blocks])]} />
            </Fold>
          )}
        </SectionFolds>
        <QuickAnswers guide={guide} />
        <GuideByline guide={guide} />
      </div>
    </>
  )
}
