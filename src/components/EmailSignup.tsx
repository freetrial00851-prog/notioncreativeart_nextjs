'use client'

import { useState } from 'react'
import Link from 'next/link'
import { subscribeToNewsletter, useNewsletterSubscribed } from '@/lib/newsletter'

/** Email sign-up. Remembers a successful signup. */
export function EmailSignup() {
  const [email, setEmail] = useState('')
  const subscribed = useNewsletterSubscribed()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const { ok, error: err } = await subscribeToNewsletter(email)
    setSubmitting(false)
    if (!ok) setError(err)
  }

  return (
    <section className="n-sec">
      <div className="n-in n-news">
        <div>
          <h2>{subscribed ? "You're on the list" : 'New patterns by email'}</h2>
          <p className="n-soft mt-2">
            {subscribed ? 'Thank you. New patterns will come to your inbox.' : 'We write when there is something new to make. Unsubscribe at any time.'}
          </p>
        </div>
        {!subscribed && (
          <div>
            <form onSubmit={onSubmit}>
              <label className="sr-only" htmlFor="email-signup">
                Email address
              </label>
              <input
                id="email-signup"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="n-field"
              />
              <button type="submit" disabled={submitting} className="n-btn">
                {submitting ? 'Joining…' : 'Sign up'}
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-2 text-sale">
                {error}
              </p>
            )}
            <p className="n-soft mt-2">
              <Link href="/privacy" className="underline underline-offset-4">Privacy policy</Link>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
