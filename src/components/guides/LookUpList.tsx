'use client'

import { useState } from 'react'
import Link from 'next/link'
import { NIcon } from '@/components/NIcon'

type Group = { title: string; items: { slug: string; name: string; words: string }[] }

/** Every look-up guide as a link, with a box that narrows the list. */
export function LookUpList({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || i.words.includes(q)) }))
    .filter((g) => g.items.length > 0)
  return (
    <>
      <div className="n-top">
        <div>
          <h2>Look it up</h2>
          <p>Charts and short answers, in any order.</p>
        </div>
        <div className="n-find n-gf">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Filter guides" placeholder="Type yarn, face, wash" />
          <span className="pr-4"><NIcon name="search" /></span>
        </div>
      </div>
      {shown.map((g) => (
        <div key={g.title} className="n-gs">
          <h3>{g.title}</h3>
          <ul>
            {g.items.map((i) => (
              <li key={i.slug}>
                <Link href={`/guides/${i.slug}`}>
                  {i.name}
                  <NIcon name="right" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p role="status">{shown.length === 0 ? 'No guide has that word. Try yarn, hook, stitch or face.' : ''}</p>
    </>
  )
}
