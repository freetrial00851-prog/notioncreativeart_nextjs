'use client'

import { useEffect, useState } from 'react'
import { fetchMakerReviewsForHome, type MakerReviewCard } from '@/lib/reviews'
import { StarRating } from '@/components/StarRating'

/** Reviews shorter than this ("Instant Delivery") say nothing about the pattern. */
const MIN_LENGTH = 25
const SHOWN = 3

/** Real, approved reviews. The section stays hidden until there are three that say something. */
export function HomeReviews() {
  const [reviews, setReviews] = useState<MakerReviewCard[]>([])
  useEffect(() => {
    let cancelled = false
    fetchMakerReviewsForHome(30).then((rows) => {
      if (!cancelled) setReviews(rows.filter((r) => r.body.length >= MIN_LENGTH).slice(0, SHOWN))
    })
    return () => {
      cancelled = true
    }
  }, [])
  if (reviews.length < SHOWN) return null
  return (
    <section id="reviews" className="n-sec">
      <div className="n-in">
        <div className="n-top">
          <h2>What makers say</h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id}>
              <StarRating value={r.rating} size={18} />
              <blockquote className="mt-3 text-[1.15rem] leading-normal">“{r.body}”</blockquote>
              <figcaption className="mt-3 text-muted">
                <b className="text-ink">{r.reviewerFirstName}</b>, {r.patternTitle}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
