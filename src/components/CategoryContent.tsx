import { Fold } from '@/components/Fold'
import { GuideBody } from '@/components/guides/GuideBody'
import { CollapsibleContent } from '@/components/CollapsibleContent'
import { getCategoryContent } from '@/lib/categoryContent'

/**
 * Long-form category text under the pattern grid. Server component: all of it is in the first HTML.
 * Visitors see the first heading and paragraph; the rest opens with "Read more".
 */
export function CategoryContent({ slug }: { slug: string }) {
  const content = getCategoryContent(slug)
  if (!content) return null
  const firstParagraph = content.body.findIndex((b) => b.type === 'p')
  const cut = firstParagraph === -1 ? content.body.length : firstParagraph + 1
  const intro = content.body.slice(0, cut)
  const rest = content.body.slice(cut)
  return (
    <section aria-label="About this category" className="n-sec n-sand">
      <div className="n-in n-essay">
        <GuideBody blocks={intro} />
        {(rest.length > 0 || (content.faq && content.faq.length > 0)) && (
          <CollapsibleContent>
            <div className="mt-5">
              <GuideBody blocks={rest} />
              {content.faq && content.faq.length > 0 && (
                <div className="mt-10">
                <h2 className="mb-2 text-[1.7rem]">Frequently asked questions</h2>
                {content.faq.map((f) => (
                  <Fold key={f.q} title={f.q}>
                    <p>{f.a}</p>
                  </Fold>
                ))}
              </div>
              )}
            </div>
          </CollapsibleContent>
        )}
      </div>
    </section>
  )
}
