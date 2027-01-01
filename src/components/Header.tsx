'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useCart } from '../context/CartContext'
import { supabase } from '../lib/supabase'
import { searchProducts } from '../lib/productSearch'
import {
  getCategoriesWithProducts,
  getSubcategoriesWithCounts,
  type CategoryWithCount,
  type SubcategoryWithCount,
} from '../lib/categories'
import { deriveVariantUrl } from '../lib/imageVariants'
import { useBodyScrollLock } from '../lib/useBodyScrollLock'
import { useFocusTrap } from '../lib/useFocusTrap'
import { preloadAuthSheet, preloadCartDrawer } from '../lib/overlayChunks'
import type { Product } from '../lib/types'
import { profileDisplayName, profileInitial } from '../lib/profileName'
import { MaterialIcon } from './MaterialIcon'
import { Logo } from './Logo'
import { NIcon } from './NIcon'

const NAV_LINKS = [
  { href: '/shop/amigurumi', label: 'Amigurumi' },
  { href: '/shop/wearables', label: 'Wearables' },
  { href: '/free-crochet-patterns', label: 'Free patterns' },
  { href: '/crochet-patterns-for-beginners', label: 'Beginner' },
  { href: '/guides', label: 'Guides' },
] as const

const ANIMAL_LINKS = [
  ['bunny', 'Bunny'],
  ['bear', 'Bear'],
  ['cat', 'Cat'],
  ['dog', 'Dog'],
  ['frog', 'Frog'],
  ['fox', 'Fox'],
  ['horse', 'Horse'],
  ['ducks-and-birds', 'Bird'],
] as const

const MENU_PHOTO = 'https://anlsellghialszuuvipw.supabase.co/storage/v1/object/public/product-images/883362ad-3c3c-4f8f-901c-2d0a982891d7-plush_turtle_sitting_on_placemat_202609092313-card.webp'

/** The topic hubs: grouped pattern pages that are also the best entry points for search engines. */
const TOPIC_LINKS = [
  { href: '/amigurumi-animals', label: 'Amigurumi animals' },
  { href: '/mini-amigurumi-and-keychains', label: 'Minis and keychains' },
  { href: '/amigurumi-in-clothes-and-hats', label: 'Toys in clothes' },
  { href: '/shop/no-sew-amigurumi', label: 'No-sew amigurumi' },
] as const

const POPULAR_SEARCHES = [
  { label: 'Free patterns', href: '/free-crochet-patterns' },
  { label: 'Beginner', href: '/shop?level=beginner' },
  { label: 'Amigurumi', href: '/shop/amigurumi' },
  { label: 'New arrivals', href: '/shop?sort=newest' },
] as const

/** Nav label: sentence case, bold, 15px. */

export function Header() {
  const { user, profile, signOut, loading: authLoading } = useAuth()
  const { requireAuth } = useUI()
  const { count: cartCount, openDrawer } = useCart()
  const router = useRouter()
  const pathname = usePathname()

  const [menuOpen, setMenuOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryWithCount[]>([])
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const [subcategories, setSubcategories] = useState<Record<string, SubcategoryWithCount[]>>({})
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  // The search words the current suggestions belong to (so "no results" is only said once the answer has arrived).
  const [resultsFor, setResultsFor] = useState('')

  const shopWrapRef = useRef<HTMLDivElement>(null)
  const accountWrapRef = useRef<HTMLDivElement>(null)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useBodyScrollLock(menuOpen)

  useEffect(() => {
    getCategoriesWithProducts(supabase).then(setCategories)
  }, [])

  // Debounced live suggestions while the search panel is open.
  useEffect(() => {
    if (!searchOpen) return
    const q = query.trim()
    if (!q) return
    let cancelled = false
    const timer = setTimeout(() => {
      searchProducts(q, 5).then((rows) => {
        if (cancelled) return // an older, slower answer must not replace a newer one
        setSuggestions(rows)
        setResultsFor(q)
      })
    }, 220)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, searchOpen])

  // Close every overlay on navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchOpen(false)
    setMenuOpen(false)
    setShopOpen(false)
    setAccountOpen(false)
  }, [pathname])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (shopWrapRef.current && !shopWrapRef.current.contains(t)) setShopOpen(false)
      if (searchWrapRef.current && !searchWrapRef.current.contains(t)) setSearchOpen(false)
      if (accountWrapRef.current && !accountWrapRef.current.contains(t)) setAccountOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setSearchOpen(false)
      setShopOpen(false)
      setAccountOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const openSearch = () => {
    setShopOpen(false)
    setAccountOpen(false)
    setMenuOpen(false)
    setSearchOpen(true)
  }

  const closeSearch = () => {
    setSearchOpen(false)
    setQuery('')
    setSuggestions([])
  }

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    const q = query.trim()
    if (!q) return
    closeSearch()
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  const toggleCategory = (id: string) => {
    const opening = expandedCategory !== id
    setExpandedCategory(opening ? id : null)
    if (opening && subcategories[id] === undefined) {
      getSubcategoriesWithCounts(supabase, id).then((list) => setSubcategories((prev) => ({ ...prev, [id]: list })))
    }
  }

  const closeMenu = () => {
    setMenuOpen(false)
    setExpandedCategory(null)
  }
  // Keyboard users stay inside the open menu; Escape closes it and focus returns to the menu button.
  useFocusTrap(menuRef, menuOpen, { onEscape: closeMenu })

  const goSignIn = () => {
    closeMenu()
    requireAuth()
  }

  return (
    <>
      <header className="n-head sticky top-0 z-40 bg-white">
        <div ref={searchWrapRef} className="n-in relative">
          <div className="n-bar">
            <Logo variant="full" />

            <form onSubmit={submitSearch} role="search" className="n-find">
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onFocus={openSearch}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSearchOpen(true)
                  if (!e.target.value.trim()) setSuggestions([])
                }}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowDown') return
                  const first = document.querySelector<HTMLAnchorElement>('[data-suggest]')
                  if (first) {
                    e.preventDefault()
                    first.focus()
                  }
                }}
                placeholder="Search bunny, cardigan, keychain"
                aria-label="Search patterns"
                autoComplete="off"
              />
              <button type="submit" aria-label="Search">
                <NIcon name="search" />
              </button>
            </form>

            <div className="n-act">
              <Link href="/account/wishlist" aria-label="Saved patterns" prefetch={false}>
                <NIcon name="heart" />
                <span className="n-ds">Saved</span>
              </Link>
              {!authLoading && !user ? (
                <button type="button" className="n-ds" onClick={() => requireAuth()} onPointerEnter={preloadAuthSheet} onFocus={preloadAuthSheet}>
                  <NIcon name="user" />
                  Sign in
                </button>
              ) : (
                <div ref={accountWrapRef} className="n-ds relative">
                  <button
                    type="button"
                    aria-label="Your account"
                    aria-expanded={accountOpen}
                    onClick={() => setAccountOpen((v) => !v)}
                    className="inline-flex min-h-11 items-center gap-2"
                  >
                    <NIcon name="user" />
                    Account
                  </button>
                  {accountOpen && user && (
                    <AccountDropdown
                      profile={profile}
                      email={user.email}
                      onClose={() => setAccountOpen(false)}
                      onSignOut={() => {
                        void signOut()
                        setAccountOpen(false)
                      }}
                    />
                  )}
                </div>
              )}
              <button
                type="button"
                aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
                onClick={openDrawer}
                onPointerEnter={preloadCartDrawer}
                onFocus={preloadCartDrawer}
              >
                <NIcon name="bag" />
                <span key={cartCount} className={cartCount > 0 ? 'animate-pop' : undefined}>
                  Cart ({cartCount})
                </span>
              </button>
              <button
                type="button"
                className="n-burger"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                onClick={() => {
                  setSearchOpen(false)
                  setMenuOpen(true)
                }}
              >
                <NIcon name="menu" />
              </button>
            </div>
          </div>

          <nav className="n-nav" aria-label="Main">
            <div ref={shopWrapRef} className="contents">
              <button
                type="button"
                aria-expanded={shopOpen}
                aria-controls="shop-menu"
                onClick={() => {
                  setSearchOpen(false)
                  setShopOpen((v) => !v)
                }}
              >
                All patterns
                <NIcon name="down" className={shopOpen ? 'rotate-180' : ''} />
              </button>
              {shopOpen && <ShopMegaMenu categories={categories} onClose={() => setShopOpen(false)} />}
            </div>
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>

          {searchOpen && (
            <div className="n-sug panel-in">
              {query.trim() ? (
                suggestions.length > 0 ? (
                  <>
                    <p className="sr-only" role="status" aria-live="polite">
                      {suggestions.length} {suggestions.length === 1 ? 'suggestion' : 'suggestions'}. Press the down arrow to browse them.
                    </p>
                    <ul aria-label="Search suggestions">
                      {suggestions.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/pattern/${p.slug}`}
                            data-suggest=""
                            onKeyDown={(e) => {
                              const all = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-suggest]'))
                              const at = all.indexOf(e.currentTarget)
                              if (e.key === 'ArrowDown') {
                                e.preventDefault()
                                all[Math.min(all.length - 1, at + 1)]?.focus()
                              } else if (e.key === 'ArrowUp') {
                                e.preventDefault()
                                if (at <= 0) searchInputRef.current?.focus()
                                else all[at - 1]?.focus()
                              }
                            }}
                            onClick={closeSearch}
                          >
                            {p.images?.[0] && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={deriveVariantUrl(p.images[0], 'micro')} alt="" loading="lazy" />
                            )}
                            <span>{p.title}</span>
                            <b>{Number(p.price) === 0 ? 'Free' : `$${p.price.toFixed(2)}`}</b>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => submitSearch()} className="n-more">
                      See all results for “{query.trim()}”
                    </button>
                  </>
                ) : resultsFor !== query.trim() ? (
                  <p role="status" className="n-soft">Searching…</p>
                ) : (
                  <p className="n-soft">No pattern has “{query.trim()}” in its name. Try one animal or item, such as bunny or cardigan.</p>
                )
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  {POPULAR_SEARCHES.map((s) => (
                    <Link key={s.href} href={s.href} onClick={closeSearch} className="n-chip">
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </header>


      {/* Mobile / tablet menu */}
      {menuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div ref={menuRef} className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button" aria-label="Close menu" tabIndex={-1} onClick={closeMenu} className="page-in absolute inset-0 bg-navy/45" />
            <div className="slide-in-right absolute inset-y-0 right-0 flex w-[min(92vw,420px)] flex-col bg-bg shadow-2xl">
              <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-border page-gutter">
                <Logo variant="compact" />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={closeMenu}
                  className="-mr-2 inline-flex size-11 items-center justify-center text-ink"
                >
                  <MaterialIcon name="close" size={24} color="currentColor" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto page-gutter py-4" aria-label="Menu">
                <ul className="border-b border-border pb-3">
                  {[
                    { href: '/shop', label: 'All patterns' },
                    { href: '/shop?sort=newest', label: 'New arrivals' },
                    { href: '/free-crochet-patterns', label: 'Free patterns' },
                    { href: '/crochet-patterns-for-beginners', label: 'Beginner patterns' },
                    { href: '/guides', label: 'Guides' },
                    { href: '/about', label: 'Our story' },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={closeMenu} className="flex min-h-14 items-center font-heading text-[1.35rem] leading-tight text-ink hover:text-primary">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <p className="pb-1 pt-5 font-heading text-[1.05rem] text-ink">By topic</p>
                <ul>
                  {TOPIC_LINKS.map((l) => (
                    <li key={l.href} className="border-b border-border">
                      <Link href={l.href} onClick={closeMenu} className="flex min-h-12 items-center text-[1.0625rem] text-ink">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <p className="pb-1 pt-5 font-heading text-[1.05rem] text-ink">Categories</p>
                <ul>
                  {categories.map((c) => {
                    const expanded = expandedCategory === c.id
                    const subs = subcategories[c.id]
                    return (
                      <li key={c.link} className="border-b border-border">
                        <div className="flex items-stretch">
                          <Link href={c.link} onClick={closeMenu} className="flex min-h-12 flex-1 items-center text-[1.0625rem] text-ink">
                            {c.name}
                          </Link>
                          <button
                            type="button"
                            aria-label={`${expanded ? 'Hide' : 'Show'} ${c.name} subcategories`}
                            aria-expanded={expanded}
                            onClick={() => toggleCategory(c.id)}
                            className="inline-flex size-12 items-center justify-center text-ink"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              aria-hidden
                              className={`transition-transform ${expanded ? 'rotate-45' : ''}`}
                            >
                              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                        {expanded && (
                          <ul className="pb-2 pl-4">
                            {subs === undefined ? (
                              <li className="py-2 text-[13px] text-muted">Loading…</li>
                            ) : subs.length === 0 ? (
                              <li className="py-2 text-[13px] text-muted">No subcategories</li>
                            ) : (
                              subs.map((sub) => (
                                <li key={sub.id}>
                                  <Link href={`/shop/${sub.slug}`} onClick={closeMenu} className="flex min-h-11 items-center text-[14px] text-muted hover:text-ink">
                                    {sub.name}
                                  </Link>
                                </li>
                              ))
                            )}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <div className="shrink-0 border-t border-border bg-surface-warm page-gutter py-4">
                {authLoading ? null : user ? (
                  <div>
                    <p className="mb-2 truncate text-[13px] text-muted">{user.email}</p>
                    <div className="grid grid-cols-2 gap-x-4">
                      <Link href="/account/downloads" onClick={closeMenu} className="flex min-h-11 items-center text-[13px] font-semibold text-ink">
                        My downloads
                      </Link>
                      <Link href="/account/orders" onClick={closeMenu} className="flex min-h-11 items-center text-[13px] font-semibold text-ink">
                        Orders
                      </Link>
                      <Link href="/account/wishlist" onClick={closeMenu} className="flex min-h-11 items-center text-[13px] font-semibold text-ink">
                        Wishlist
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu()
                          void signOut().then(() => {
                            if (pathname === '/account' || pathname.startsWith('/account/')) router.push('/')
                          })
                        }}
                        className="flex min-h-11 items-center text-left text-[13px] font-semibold text-ink"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <Link href="/account/wishlist" onClick={closeMenu} className="flex min-h-11 items-center text-[13px] font-semibold text-ink">
                      Wishlist
                    </Link>
                    <button
                      type="button"
                      onClick={goSignIn}
                      className="inline-flex min-h-11 items-center justify-center rounded-md border-2 border-primary bg-primary px-6 text-[14px] font-bold tracking-[0.01em] text-white hover:border-violet hover:bg-violet"
                    >
                      Sign in
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

/** Desktop "All patterns" panel: categories, animals, collections and the free patterns. */
function ShopMegaMenu({ categories, onClose }: { categories: CategoryWithCount[]; onClose: () => void }) {
  return (
    <div id="shop-menu" className="n-mega panel-in">
      <div>
        <h2>Categories</h2>
        <Link href="/shop" onClick={onClose}>All patterns</Link>
        {categories.map((c) => (
          <Link key={c.link} href={c.link} onClick={onClose}>{c.name}</Link>
        ))}
      </div>
      <div>
        <h2>By animal</h2>
        {ANIMAL_LINKS.map(([slug, label]) => (
          <Link key={slug} href={`/amigurumi-animals/${slug}`} onClick={onClose}>{label}</Link>
        ))}
        <Link href="/amigurumi-animals" onClick={onClose}>All animals</Link>
      </div>
      <div>
        <h2>Collections</h2>
        {TOPIC_LINKS.slice(1).map((l) => (
          <Link key={l.href} href={l.href} onClick={onClose}>{l.label}</Link>
        ))}
        <Link href="/shop?sort=newest" onClick={onClose}>New arrivals</Link>
        <Link href="/shop/tools-guides" onClick={onClose}>Tools and charts</Link>
      </div>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={MENU_PHOTO} alt="" loading="lazy" />
        <b>Try one for free</b>
        <Link href="/free-crochet-patterns" onClick={onClose} className="n-more">See all free patterns</Link>
      </div>
    </div>
  )
}

function AccountDropdown({
  profile,
  email,
  onClose,
  onSignOut,
}: {
  profile: { name?: string | null } | null
  email?: string
  onClose: () => void
  onSignOut: () => void
}) {
  const item = 'flex min-h-11 items-center px-5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-warm hover:text-violet'
  return (
    <div className="panel-in absolute right-0 top-full z-50 pt-3">
      <div className="w-[260px] overflow-hidden rounded-xl border border-border bg-bg shadow-card-hover">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-violet text-[15px] font-semibold text-white">
            {profileInitial(profile, email)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-ink">{profileDisplayName(profile, 'My Account')}</p>
            <p className="truncate text-[12px] text-muted">{email}</p>
          </div>
        </div>
        <div className="py-1.5">
          <Link href="/account/downloads" onClick={onClose} className={item}>
            My downloads
          </Link>
          <Link href="/account/orders" onClick={onClose} className={item}>
            Orders
          </Link>
          <Link href="/account/wishlist" onClick={onClose} className={item}>
            Wishlist
          </Link>
          <Link href="/account/profile" onClick={onClose} className={item}>
            Account settings
          </Link>
        </div>
        <div className="border-t border-border py-1.5">
          <button type="button" onClick={onSignOut} className={`${item} w-full text-left`}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
