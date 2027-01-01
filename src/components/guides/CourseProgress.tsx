'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { NIcon } from '@/components/NIcon'

const KEY = 'ncaLesson'
const read = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const subscribe = () => () => {}

/** Remembers, in this browser only, which lesson was opened last. */
export function RememberLesson({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, slug)
    } catch {
      /* private mode: the button simply starts at lesson 1 */
    }
  }, [slug])
  return null
}

/** "Start lesson 1", or "Go on with lesson 5" when this browser has been here before. */
export function StartButton({ lessons }: { lessons: { slug: string; label: string }[] }) {
  const last = useSyncExternalStore(subscribe, read, () => null)
  const found = lessons.find((l) => l.slug === last)
  const go = found ?? lessons[0]
  return (
    <Link className="n-btn" href={`/guides/${go.slug}`}>
      {found ? `Go on with ${found.label}` : 'Start lesson 1'} <NIcon name="right" />
    </Link>
  )
}
