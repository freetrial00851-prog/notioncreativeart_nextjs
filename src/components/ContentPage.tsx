'use client'

import type { ReactNode } from 'react'

/** Long-form page shell (About, Privacy, Terms, Refund, FAQ…) — same type system as the rest of the site. */
export function ContentPage({ title, children }: { eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <div className="n-in py-12 md:py-16 [&>*]:max-w-3xl">
      <h1 className="type-h1 mb-8 text-ink md:mb-10">{title}</h1>
      <div className="prose-content space-y-5 leading-relaxed text-ink [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
        {children}
      </div>
    </div>
  )
}
