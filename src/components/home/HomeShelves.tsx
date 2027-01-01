'use client'

import { useState } from 'react'
import { PatternCard } from '@/components/PatternCard'
import { useReviewStatsMapForLists } from '@/lib/useReviewStatsMap'
import type { HomeShelf } from '@/lib/data/homeShelf'

/** "What will you make next?": one grid, and buttons that swap what is in it. */
export function HomeShelves({ shelves }: { shelves: HomeShelf[] }) {
  const [active, setActive] = useState(shelves[0]?.id)
  const shelf = shelves.find((s) => s.id === active) ?? shelves[0]
  const stats = useReviewStatsMapForLists([shelf?.items ?? []])
  if (!shelf) return null
  return (
    <>
      <div className="n-tabs mb-[22px] -mt-2" role="group" aria-label="Choose what to see">
        {shelves.map((s) => (
          <button key={s.id} type="button" aria-pressed={s.id === shelf.id} onClick={() => setActive(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="n-grid">
        {shelf.items.map((p) => (
          <PatternCard key={p.id} product={p} reviewStats={stats.get(p.id)} />
        ))}
      </div>
    </>
  )
}
