import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { GuideBlock } from '@/lib/guides'
import { slugifyHeading } from '@/lib/guideMeta'

const LINK_RE = /\[([^\]]+)\]\((\/[^)\s]*)\)/g

/** Text with [label](/internal-path) links turned into real <a> elements. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK_RE)) {
    const i = m.index ?? 0
    if (i > last) parts.push(text.slice(last, i))
    parts.push(
      <Link key={i} href={m[2]}>
        {m[1]}
      </Link>,
    )
    last = i + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  )
}

/** Renders article blocks. Server component: all text is in the first HTML. */
export function GuideBody({ blocks, headings = false }: { blocks: GuideBlock[]; /** Show h2 blocks as small headings (used when several sections share one fold). */ headings?: boolean }) {
  return (
    <div className="n-txt">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return headings ? <h3 key={i} id={slugifyHeading(b.text)}>{b.text}</h3> : <h2 key={i} id={slugifyHeading(b.text)}>{b.text}</h2>
          case 'p':
            return <p key={i}><Inline text={b.text} /></p>
          case 'ul':
            return <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>
          case 'ol':
            return <ol key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ol>
          case 'note':
            return <p key={i} className="n-note"><Inline text={b.text} /></p>
          case 'image':
            return (
              <figure key={i}>
                <Image src={b.src} alt={b.alt} width={1200} height={900} sizes="(min-width: 1024px) 720px, 100vw" />
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            )
          case 'gallery':
            return (
              <div key={i} className="n-gl">
                {b.images.map((im) => (
                  <figure key={im.src}>
                    <Image src={im.src} alt={im.alt} width={1200} height={900} sizes="(min-width: 1024px) 350px, 100vw" />
                    {im.caption && <figcaption>{im.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )
          case 'table':
            return (
              <div key={i} className="n-tw">
                <table>
                  {b.caption && <caption>{b.caption}</caption>}
                  <thead>
                    <tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>{row.map((cell, c) => <td key={c}><Inline text={cell} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      })}
    </div>
  )
}
