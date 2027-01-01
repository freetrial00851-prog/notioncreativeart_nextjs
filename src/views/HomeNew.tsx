import Image from 'next/image'
import Link from 'next/link'
import { EmailSignup } from '@/components/EmailSignup'
import { Fold } from '@/components/Fold'
import { NIcon } from '@/components/NIcon'
import { StarterSteps } from '@/components/StarterSteps'
import { HomeReviews } from '@/components/home/HomeReviews'
import { HomeShelves } from '@/components/home/HomeShelves'
import { LineReader } from '@/components/home/LineReader'
import type { HomeData } from '@/lib/data/homeShelf'
import { GUIDE_GROUPS } from '@/lib/guideMeta'
import { HOME_FAQ } from '@/lib/homeFaq'
import { deriveVariantUrl } from '@/lib/imageVariants'
import { patternName } from '@/lib/patternName'
import { skillLevelTagLabel } from '@/lib/productCardMeta'
import { productImageAlt } from '@/lib/productImages'

const ANIMALS = [
  ['bunny', 'Bunny'],
  ['bear', 'Teddy bear'],
  ['cat', 'Cat'],
  ['dog', 'Dog'],
  ['frog', 'Frog'],
  ['fox', 'Fox'],
  ['horse', 'Horse and pony'],
  ['ducks-and-birds', 'Ducks and birds'],
] as const

/** Home page. Server component: only the pattern tabs, the line reader, reviews and the email form run in the browser. */
export function HomeNew({ data }: { data: HomeData | null }) {
  const hero = data?.hero ?? null
  const guideTotal = GUIDE_GROUPS.reduce((n, g) => n + g.slugs.length, 0)
  return (
    <>
      <section className="n-hero">
        <div className="n-tx">
          <h1>Crochet patterns with a lot of character</h1>
          <p>Toys, clothes and gifts to make by hand. Download the PDF, pick up your hook and begin.</p>
          <div className="n-row">
            <Link className="n-btn" href="/shop">
              Shop patterns <NIcon name="right" />
            </Link>
            <Link className="n-btn n-o" href="/free-crochet-patterns">
              {data ? `${data.freeTotal} free patterns` : 'Free patterns'}
            </Link>
          </div>
        </div>
        <div className="n-ph">
          {hero && (
            <>
              <Image
                src={deriveVariantUrl(hero.images[0], 'full')}
                alt={productImageAlt(hero, 0)}
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 680px) 100vw, 50vw"
                className="object-cover"
              />
              <Link className="n-tag" href={`/pattern/${hero.slug}`}>
                <span>
                  <b>{patternName(hero.title)}</b>
                  <span className="n-soft">
                    {[skillLevelTagLabel(hero.skill_level), Number(hero.price) === 0 ? 'Free' : `$${hero.price.toFixed(2)}`].filter(Boolean).join(', ')}
                  </span>
                </span>
                <NIcon name="right" />
              </Link>
            </>
          )}
        </div>
      </section>

      <div className="n-edge">
        <ul className="n-facts n-in">
          <li>
            <NIcon name="download" className="n-ac" />
            Instant PDF
          </li>
          <li>
            <NIcon name="user" className="n-ac" />
            No account needed
          </li>
          <li>
            <NIcon name="back" className="n-ac" />
            14-day refund
          </li>
          <li>
            <NIcon name="page" className="n-ac" />
            Written steps
          </li>
        </ul>
      </div>

      {data && data.shelves.length > 0 && (
        <section className="n-sec">
          <div className="n-in">
            <div className="n-top">
              <h2>What will you make next?</h2>
              <Link className="n-more" href="/shop">See all {data.total} patterns</Link>
            </div>
            <HomeShelves shelves={data.shelves} />
          </div>
        </section>
      )}

      {data && data.categories.length > 0 && (
        <section className="n-sec n-sand">
          <div className="n-in">
            <div className="n-top">
              <h2>Shop by category</h2>
            </div>
            <div className="n-cats">
              {data.categories.map((c, i) => (
                <Link key={c.slug} className="n-cat" href={`/shop/${c.slug}`}>
                  <span className="n-pic">
                    <Image src={deriveVariantUrl(c.image, 'large')} alt="" fill sizes={i === 0 ? '(max-width: 680px) 100vw, 540px' : '(max-width: 680px) 50vw, 350px'} />
                  </span>
                  <b>
                    <span>{c.name}</span>
                    <small>{c.count} patterns</small>
                  </b>
                </Link>
              ))}
            </div>
            <nav aria-label="Patterns by animal" className="n-animals">
              <b>Or pick an animal</b>
              {ANIMALS.map(([slug, name]) => (
                <Link key={slug} href={`/amigurumi-animals/${slug}`}>{name}</Link>
              ))}
              <Link href="/amigurumi-animals">All animals</Link>
            </nav>
          </div>
        </section>
      )}

      <section className="n-sec n-apr">
        <div className="n-in n-read">
          <div>
            <h2>Never read a pattern before? Tap a part of this line.</h2>
            <p className="mt-3 max-w-[30em]">Once you can read one line, you can read the whole pattern.</p>
            <Link className="n-more mt-2.5 !text-ink" href="/guides/how-to-read-a-crochet-pattern">How to read a crochet pattern</Link>
          </div>
          <LineReader />
        </div>
      </section>

      <section id="guides" className="n-sec">
        <div className="n-in">
          <div className="n-top">
            <div>
              <h2>New to crochet? Start with these three</h2>
              <p>Free guides, in the order you need them.</p>
            </div>
            <Link className="n-more" href="/guides">All {guideTotal} guides</Link>
          </div>
          <StarterSteps />
        </div>
      </section>

      <HomeReviews />

      <section className="n-sec n-sand">
        <div className="n-in n-studio">
          <div>
            {data?.studioImage && (
              <div className="n-pic">
                <Image src={deriveVariantUrl(data.studioImage, 'large')} alt="" fill sizes="(max-width: 680px) 100vw, 500px" />
              </div>
            )}
            <h2>A one-person studio in Pakistan</h2>
            <p className="n-soft mt-2.5">
              Notion Creative Art is run by Muhammad Sufyan. Stuck on a stitch?{' '}
              <Link href="/contact" className="underline underline-offset-4">Send a message</Link>.
            </p>
          </div>
          <div>
            <h2 className="mb-2">Good to know before you buy</h2>
            {HOME_FAQ.map((f, i) => (
              <Fold key={f.question} title={f.question} open={i === 0}>
                <p>{f.answer}</p>
              </Fold>
            ))}
            <Link className="n-more mt-2.5" href="/faq">Read all questions</Link>
          </div>
        </div>
      </section>

      <EmailSignup />
    </>
  )
}
