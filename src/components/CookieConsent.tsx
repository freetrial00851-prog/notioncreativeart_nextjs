'use client'

import { useEffect, useRef, useState } from 'react'

export const COOKIE_CONSENT_KEY = 'nca_cookie_consent'
export const COOKIE_CONSENT_EVENT = 'nca-cookie-consent-changed'
export const COOKIE_CONSENT_REOPEN_EVENT = 'nca-cookie-consent-reopen'

/** Set on <html> by a tiny inline script (see layout.tsx) when a choice was already made, so the bar never flashes. */
export const COOKIE_DECIDED_CLASS = 'cookie-decided'

export function CookieConsent() {
  // The bar is part of the server HTML (visible from the first paint). Painting it late, after the page had
  // hydrated, made this small text block the page's Largest Contentful Paint (6+ seconds on a phone).
  const [visible, setVisible] = useState(true)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Reading localStorage is only possible in the browser, so the saved choice is applied after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (localStorage.getItem(COOKIE_CONSENT_KEY)) setVisible(false)
    const reopen = () => {
      document.documentElement.classList.remove(COOKIE_DECIDED_CLASS)
      setVisible(true)
    }
    window.addEventListener(COOKIE_CONSENT_REOPEN_EVENT, reopen)
    return () => window.removeEventListener(COOKIE_CONSENT_REOPEN_EVENT, reopen)
  }, [])

  // Publish the banner height as --cookie-h so fixed UI (mobile buy bar, chat button) sits above it
  // instead of being covered while the visitor has not chosen yet.
  useEffect(() => {
    const root = document.documentElement
    const el = barRef.current
    if (!visible || !el) {
      root.style.removeProperty('--cookie-h')
      return
    }
    // Phone: a bar along the bottom. Desktop: a card in the right corner (16px up), under the chat button and the cart drawer.
    const sync = () => root.style.setProperty('--cookie-h', window.matchMedia('(min-width: 768px)').matches ? `${el.offsetHeight + 16}px` : `${el.offsetHeight}px`)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--cookie-h')
    }
  }, [visible])

  const choose = (value: 'accepted' | 'rejected') => {
    localStorage.setItem(COOKIE_CONSENT_KEY, value)
    document.documentElement.classList.add(COOKIE_DECIDED_CLASS)
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: value }))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Cookie preferences"
      className="cookie-bar fixed bottom-0 left-0 right-0 z-[60] bg-canvas border-t border-line px-4 py-2 md:bottom-4 md:left-auto md:right-4 md:z-40 md:max-w-[440px] md:rounded-xl md:border md:px-5 md:py-4 md:shadow-card"
    >
      <div className="max-w-site w-full mx-auto flex flex-col items-stretch gap-2 md:gap-3">
        <p className="flex-1 text-[0.95rem] leading-snug text-ink-soft">
          <span className="md:hidden">Cookies for analytics and Pinterest ads, only if you accept. </span>
          <span className="hidden md:inline">We use cookies for site analytics and to measure Pinterest ads, only if you accept. Declining does not affect shopping. </span>
          <a href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy Policy</a>
        </p>
        <div className="grid w-full grid-cols-2 gap-2 md:gap-3">
          <button
            onClick={() => choose('rejected')}
            className="min-h-11 rounded-[14px] border-2 border-ink bg-white px-6 font-bold text-ink hover:bg-ink hover:text-white"
          >
            Reject
          </button>
          <button
            onClick={() => choose('accepted')}
            className="min-h-11 rounded-[14px] border-2 border-primary bg-primary px-6 font-bold text-white hover:border-primary-hover hover:bg-primary-hover"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
