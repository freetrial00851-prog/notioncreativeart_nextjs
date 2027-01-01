import Image from 'next/image'
import Link from 'next/link'

const STEPS = [
  ['how-to-slip-stitch-and-slip-knot', 'sk-02', 'Make a slip knot', 'The first loop on your hook.'],
  ['how-to-single-crochet', 'sc-04', 'Learn single crochet', 'The stitch most toys are made with.'],
  ['how-to-make-a-magic-ring-crochet', 'mr-05', 'Make a magic ring', 'How almost every toy begins.'],
] as const

/** The three guides a beginner needs first, in order. */
export function StarterSteps() {
  return (
    <ol className="n-steps">
      {STEPS.map(([slug, photo, title, text]) => (
        <li key={slug}>
          <Link href={`/guides/${slug}`}>
            <div className="n-pic">
              <Image src={`/guides/${slug}/${photo}.webp`} alt="" width={1200} height={900} sizes="(max-width: 680px) 36vw, 400px" />
            </div>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}
