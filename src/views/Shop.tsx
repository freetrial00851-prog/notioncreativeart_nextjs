'use client'

import { mixOrder } from '@/lib/mixOrder'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { useUpdateSearchParams } from '../lib/useUpdateSearchParams'
import { supabase } from '../lib/supabase'
import { useBodyScrollLock } from '../lib/useBodyScrollLock'
import type { Product, Category } from '../lib/types'
import { PatternCard } from '../components/PatternCard'
import { PatternGrid } from '../components/PatternGrid'
import { ListingPagination } from '../components/ListingPagination'
import { useReviewStatsMapForLists } from '../lib/useReviewStatsMap'
import { ProductGridSkeleton } from '../components/Skeleton'
import {
  ShopFiltersOverlay,
  type ShopFilterDraft,
  type ShopFilterCategoryOption,
} from '../components/ShopFiltersOverlay'
import { Button } from '../components/ui/Button'
import { fetchPaidPurchaseCounts } from '../lib/purchaseCounts'
import {
  LISTING_PAGE_SIZE,
  LISTING_SORT_OPTIONS,
  clearListingFilterParams,
  countActiveListingFilters,
  filterProductsByListingParams,
  parseSkillLevels,
  serializeSkillLevels,
  sortProductsByListingSort,
  toggleSkillLevel,
  type ListingSort,
  type ListingSkillLevel,
} from '../lib/listingFilters'
import { resolveShopPageTitle } from '../lib/shopTitle'

const EMPTY_PURCHASE_COUNTS = new Map<string, number>()

function isListingSort(v: string | null): v is ListingSort {
  return LISTING_SORT_OPTIONS.some((o) => o.value === v)
}

/** /shop (all patterns) starts with a mix of categories; every other listing starts with the newest. */
type ShopSort = ListingSort | 'mixed'

const SORT_LABELS: Record<ListingSort, string> = {
  newest: 'Newest',
  'price-asc': 'Price low to high',
  'price-desc': 'Price high to low',
  'best-selling': 'Best selling',
}

function emptyDraft(): ShopFilterDraft {
  return { categorySlug: null, levels: [], price: null, sale: false, bundle: false }
}

/**
 * Columns the listing needs to draw cards, filter and sort. The long text columns (description, materials, meta_*)
 * are left out: fetching them for the whole catalogue added 300 KB of JSON to every shop view.
 */
const LISTING_COLUMNS =
  'id,slug,title,subtitle,skill_level,price,compare_at_price,category_id,images,image_alts,featured,card_badge,sold_out,is_bundle,wishlist_count,checkout_provider,checkout_mode,created_at,active,lemon_variant_id,lemon_numeric_variant_id,paddle_price_id,paddle_product_id,pdf_pages'

export function Shop({
  initialTitle,
  initialCategoryName = null,
  initialProducts,
  initialCategories,
  introText,
  forcedPrice,
  initialTotal,
}: {
  initialTitle: string
  initialCategoryName?: string | null
  /** Server-rendered first page (unfiltered state) so the HTML already contains products. */
  initialProducts?: Product[]
  initialCategories?: Category[]
  /** Admin-written category description, rendered in the server HTML for SEO. */
  introText?: string | null
  /** The dedicated /free-crochet-patterns page: the price filter is part of the path, not the query string. */
  forcedPrice?: 'free'
  /** Total number of patterns behind the server seed, so page links exist in the first HTML. */
  initialTotal?: number
}) {
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const categorySlug = typeof params?.categorySlug === 'string' ? params.categorySlug : undefined
  const [searchParams, setSearchParams] = useUpdateSearchParams()
  const [, startNavTransition] = useTransition()

  const levels = useMemo(() => parseSkillLevels(searchParams?.get('level')), [searchParams])
  const levelsKey = levels.join(',')
  const priceFilter = forcedPrice ?? searchParams?.get('price') ?? null
  const bundleFilter = searchParams?.get('bundle') === '1'
  const saleFilter = searchParams?.get('sale') === '1'
  const sortParam = searchParams?.get('sort')
  const defaultSort: ShopSort = categorySlug || forcedPrice ? 'newest' : 'mixed'
  const sort: ShopSort = isListingSort(sortParam) ? sortParam : defaultSort
  const pageParam = Number.parseInt(searchParams?.get('page') ?? '1', 10)
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1

  const [products, setProducts] = useState<Product[]>(() => initialProducts ?? [])
  const [categories, setCategories] = useState<Category[]>(() => initialCategories ?? [])
  const [initialLoading, setInitialLoading] = useState(() => !initialProducts)
  const [filterFetching, setFilterFetching] = useState(false)
  const hasLoadedOnce = useRef(false)
  // The seed already shows real products: refresh the full list silently (no skeleton / “Updating…”).
  const seeded = useRef(!!initialProducts)
  const fetchGen = useRef(0)
  const [purchaseCounts, setPurchaseCounts] = useState<Map<string, number>>(() => new Map())
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filterDraft, setFilterDraft] = useState<ShopFilterDraft>(emptyDraft)
  useBodyScrollLock(filtersOpen)

  // Light-weight copy of every active pattern (only the fields filters need), so category counts and the
  // "Show N" button count the whole catalogue instead of the already-filtered list.
  const [facets, setFacets] = useState<Product[] | null>(null)
  useEffect(() => {
    let cancelled = false
    supabase
      .from('products')
      .select('id, category_id, skill_level, price, compare_at_price, is_bundle')
      .eq('active', true)
      .then(({ data }) => {
        if (!cancelled && data) setFacets(data as unknown as Product[])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const currentCategory = categories.find((c) => c.slug === categorySlug)
  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parent_id),
    [categories],
  )
  const categoryOptions: ShopFilterCategoryOption[] = useMemo(
    () =>
      parentCategories.map((c) => {
        const subIds = categories.filter((s) => s.parent_id === c.id).map((s) => s.id)
        const ids = new Set([c.id, ...subIds])
        const count = (facets ?? products).filter((p) => p.category_id && ids.has(p.category_id)).length
        return { id: c.id, name: c.name, slug: c.slug, count }
      }),
    [parentCategories, categories, products, facets],
  )

  const categoriesKey = useMemo(
    () => categories.map((c) => `${c.id}:${c.slug}:${c.parent_id ?? ''}`).sort().join('|'),
    [categories],
  )

  const goShop = (href: string) => {
    startNavTransition(() => {
      router.push(href, { scroll: false })
    })
  }

  useEffect(() => {
    supabase.from('categories').select('*').order('sort_order').then(({ data }) => setCategories((data as Category[]) ?? []))
  }, [])

  useEffect(() => {
    if (categorySlug && categorySlug !== 'sale' && categorySlug !== 'new' && categorySlug !== 'bestsellers' && categories.length === 0) {
      return
    }

    const gen = ++fetchGen.current
    const hasPrior = hasLoadedOnce.current
    const silent = seeded.current
    seeded.current = false
    if (silent) {
      /* keep showing the server-rendered products while the full list loads */
    } else if (hasPrior) setFilterFetching(true)
    else setInitialLoading(true)

    let query = supabase.from('products').select(LISTING_COLUMNS).eq('active', true)
    if (levels.length > 0) query = query.in('skill_level', levels)
    if (priceFilter === 'free') query = query.eq('price', 0)
    if (priceFilter === 'paid') query = query.gt('price', 0)
    if (bundleFilter) query = query.eq('is_bundle', true)
    if (categorySlug === 'sale') {
      query = query.not('compare_at_price', 'is', null)
    } else if (categorySlug === 'bestsellers') {
      query = query.eq('featured', true)
    } else if (categorySlug && categorySlug !== 'new') {
      const cat = categories.find((c) => c.slug === categorySlug)
      if (cat) {
        if (cat.parent_id) {
          query = query.eq('category_id', cat.id)
        } else {
          const subIds = categories.filter((c) => c.parent_id === cat.id).map((c) => c.id)
          query = query.in('category_id', [cat.id, ...subIds])
        }
      }
    }
    query.order('created_at', { ascending: false }).then(({ data }) => {
      if (gen !== fetchGen.current) return
      let rows = (data as Product[]) ?? []
      if (saleFilter || categorySlug === 'sale') {
        rows = filterProductsByListingParams(rows, { sale: true })
      }
      setProducts(rows)
      hasLoadedOnce.current = true
      setInitialLoading(false)
      setFilterFetching(false)
    })
  }, [levelsKey, priceFilter, bundleFilter, saleFilter, categorySlug, categoriesKey])

  useEffect(() => {
    if (sort !== 'best-selling' || products.length === 0) return
    let cancelled = false
    fetchPaidPurchaseCounts(products.map((p) => p.id)).then((map) => {
      if (!cancelled) setPurchaseCounts(map)
    })
    return () => {
      cancelled = true
    }
  }, [sort, products])

  const countsForSort = sort === 'best-selling' ? purchaseCounts : EMPTY_PURCHASE_COUNTS

  const sortedProducts = useMemo(
    () => (sort === 'mixed' ? mixOrder(products, categories) : sortProductsByListingSort(products, sort, countsForSort)),
    [products, categories, sort, countsForSort],
  )

  // Before the full list arrives, the server-provided total keeps the page links visible (and crawlable).
  const unfiltered = levels.length === 0 && (!priceFilter || !!forcedPrice) && !bundleFilter && !saleFilter
  const knownTotal = Math.max(sortedProducts.length, unfiltered ? initialTotal ?? 0 : 0)
  const pageCount = Math.max(1, Math.ceil(knownTotal / LISTING_PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pagedProducts = sortedProducts.slice(
    (safePage - 1) * LISTING_PAGE_SIZE,
    safePage * LISTING_PAGE_SIZE,
  )
  const reviewStatsMap = useReviewStatsMapForLists([pagedProducts])

  const rangeStart = sortedProducts.length === 0 ? 0 : (safePage - 1) * LISTING_PAGE_SIZE + 1
  const rangeEnd = Math.min(safePage * LISTING_PAGE_SIZE, sortedProducts.length)
  const showingLabel =
    sortedProducts.length === 0
      ? 'Showing 0 of 0 patterns'
      : `Showing ${rangeStart}–${rangeEnd} of ${sortedProducts.length} patterns`

  const title = resolveShopPageTitle({
    categorySlug,
    categoryName: currentCategory?.name ?? initialCategoryName,
    price: priceFilter,
    bundle: bundleFilter ? '1' : null,
    sale: saleFilter ? '1' : null,
    level: levelsKey || null,
  })
  const displayTitle = title || initialTitle

  const activeFilterCount = countActiveListingFilters({
    levels,
    priceFilter,
    saleFilter: saleFilter || categorySlug === 'sale',
    bundleFilter,
  }) + (categorySlug && categorySlug !== 'sale' && categorySlug !== 'new' && categorySlug !== 'bestsellers' ? 1 : 0)

  const hrefFor = (p: number) => {
    const q = new URLSearchParams(searchParams?.toString() ?? '')
    if (p <= 1) q.delete('page')
    else q.set('page', String(p))
    const qs = q.toString()
    return `${pathname ?? '/shop'}${qs ? `?${qs}` : ''}`
  }

  const setPage = (p: number) => {
    setSearchParams((params) => {
      if (p <= 1) params.delete('page')
      else params.set('page', String(p))
      return params
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const setSort = (next: ShopSort) => {
    setSearchParams((params) => {
      if (next === defaultSort) params.delete('sort')
      else params.set('sort', next)
      params.delete('page')
      return params
    })
  }

  const onToggleLevel = (level: ListingSkillLevel) => {
    setSearchParams((p) => {
      const next = toggleSkillLevel(parseSkillLevels(p.get('level')), level)
      const serialized = serializeSkillLevels(next)
      if (serialized) p.set('level', serialized)
      else p.delete('level')
      p.delete('page')
      return p
    })
  }

  const clearAllFilters = () => {
    setSearchParams((p) => {
      clearListingFilterParams(p)
      p.delete('page')
      return p
    })
    if (categorySlug) goShop('/shop')
  }

  const openFilters = () => {
    setFilterDraft({
      categorySlug:
        categorySlug && categorySlug !== 'sale' && categorySlug !== 'new' && categorySlug !== 'bestsellers'
          ? categorySlug
          : null,
      levels: [...levels],
      price: priceFilter === 'free' || priceFilter === 'paid' ? priceFilter : null,
      sale: saleFilter || categorySlug === 'sale',
      bundle: bundleFilter,
    })
    setFiltersOpen(true)
  }

  const draftResultCount = useMemo(() => {
    // Counted against the whole catalogue (facets), including the category picked in the draft.
    const pool = facets ?? products
    const draftCategory = filterDraft.categorySlug ? categories.find((c) => c.slug === filterDraft.categorySlug) : undefined
    const categoryIds = draftCategory
      ? new Set([draftCategory.id, ...categories.filter((c) => c.parent_id === draftCategory.id).map((c) => c.id)])
      : null
    const inCategory = categoryIds ? pool.filter((p) => p.category_id && categoryIds.has(p.category_id)) : pool
    return filterProductsByListingParams(inCategory, {
      levels: filterDraft.levels,
      free: filterDraft.price === 'free',
      paid: filterDraft.price === 'paid',
      sale: filterDraft.sale,
      bundle: filterDraft.bundle,
    }).length
  }, [facets, products, categories, filterDraft])

  const applyDraft = () => {
    const qs = new URLSearchParams()
    const serialized = serializeSkillLevels(filterDraft.levels)
    if (serialized) qs.set('level', serialized)
    if (filterDraft.price) qs.set('price', filterDraft.price)
    if (filterDraft.sale) qs.set('sale', '1')
    if (filterDraft.bundle) qs.set('bundle', '1')
    if (sort !== 'mixed' && sort !== 'newest') qs.set('sort', sort)
    const q = qs.toString()
    const path = filterDraft.categorySlug ? `/shop/${filterDraft.categorySlug}` : '/shop'
    setFiltersOpen(false)
    goShop(q ? `${path}?${q}` : path)
  }

  const isAllPatterns = !categorySlug && !forcedPrice

  // Counts next to each filter. They describe the list on this page (this category, or the free patterns).
  const facetPool = useMemo(() => {
    const pool = facets ?? []
    const ids = currentCategory
      ? new Set([currentCategory.id, ...categories.filter((c) => c.parent_id === currentCategory.id).map((c) => c.id)])
      : null
    return pool.filter((p) => (!ids || (p.category_id && ids.has(p.category_id))) && (!forcedPrice || Number(p.price) === 0))
  }, [facets, currentCategory, categories, forcedPrice])
  const countOf = (test: (p: Product) => boolean) => (facetPool.length > 0 ? facetPool.filter(test).length : null)
  const setPrice = (value: 'free' | 'paid' | null) => {
    setSearchParams((p) => {
      if (value) p.set('price', value)
      else p.delete('price')
      p.delete('page')
      return p
    })
  }

  return (
    <div className="n-in min-h-[50vh]">
      <div className="pb-16 pt-5">
        <nav className="n-crumb !pt-0" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden>›</span>
          {categorySlug || forcedPrice ? (
            <>
              <Link href="/shop">All patterns</Link>
              <span aria-hidden>›</span>
              <span>{forcedPrice ? 'Free patterns' : currentCategory?.name ?? initialCategoryName ?? displayTitle}</span>
            </>
          ) : (
            <span>All patterns</span>
          )}
        </nav>

        <div className="n-ph1">
          <h1>{displayTitle}</h1>
          {introText && page === 1 && unfiltered ? <p className="whitespace-pre-line">{introText}</p> : null}
        </div>

        {/* Categories: real links, so they stay crawlable */}
        <nav className="n-chips" aria-label="Categories">
          <Link href="/shop" className="n-chip" aria-current={isAllPatterns ? 'page' : undefined}>
            All patterns
          </Link>
          <Link href="/free-crochet-patterns" className="n-chip" aria-current={forcedPrice ? 'page' : undefined}>
            Free patterns
          </Link>
          {parentCategories.map((c) => (
            <Link key={c.id} href={`/shop/${c.slug}`} className="n-chip" aria-current={categorySlug === c.slug ? 'page' : undefined}>
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="n-shop">
          <aside className="n-side" aria-label="Filters">
            <fieldset>
              <legend>Skill level</legend>
              {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                <label key={level}>
                  <input type="checkbox" checked={levels.includes(level)} onChange={() => onToggleLevel(level)} />
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                  <span>{countOf((p) => p.skill_level === level)}</span>
                </label>
              ))}
            </fieldset>
            {!forcedPrice && (
              <fieldset>
                <legend>Price</legend>
                {(
                  [
                    [null, 'All', () => true],
                    ['free', 'Free', (p: Product) => Number(p.price) === 0],
                    ['paid', 'Paid', (p: Product) => Number(p.price) > 0],
                  ] as const
                ).map(([value, label, test]) => (
                  <label key={label}>
                    <input type="radio" name="shop-price" checked={(priceFilter ?? null) === value} onChange={() => setPrice(value)} />
                    {label}
                    <span>{countOf(test)}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {activeFilterCount > 0 && (
              <button type="button" onClick={clearAllFilters} className="n-more">
                Clear all filters
              </button>
            )}
          </aside>

          <div>
            <div className="n-tools">
              <p aria-live="polite">{filterFetching ? 'Updating…' : showingLabel}</p>
              <button type="button" onClick={openFilters} className="n-filterbtn">
                <FilterGlyph />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </button>
              <label className="inline-flex items-center gap-2">
                <span className="max-sm:sr-only">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as ShopSort)} className="n-field">
                  {defaultSort === 'mixed' && <option value="mixed">A bit of everything</option>}
                  {LISTING_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {SORT_LABELS[opt.value]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

        <h2 className="sr-only">Patterns</h2>
        <div aria-busy={filterFetching || undefined}>
          {initialLoading ? (
            <ProductGridSkeleton variant="shop" count={8} />
          ) : sortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-5 py-10 text-center max-w-xl mx-auto">
              <div className="mx-auto w-11 h-11 rounded-lg bg-primary-soft flex items-center justify-center mb-4" aria-hidden>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="var(--color-primary)" strokeWidth="2" />
                  <path d="M20 20l-3.5-3.5" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h2 className="type-h2 text-ink mb-2">No patterns match your filters</h2>
              <p className="text-[14px] text-muted mb-6">
                Try removing a filter, or browse the full collection.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button variant="primary" size="md" onClick={clearAllFilters}>
                  Clear all filters
                </Button>
                <Link href="/free-crochet-patterns">
                  <Button variant="secondary" size="md">
                    Browse free patterns
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <PatternGrid variant="shop">
                {pagedProducts.map((p, i) => (
                  <PatternCard key={p.id} product={p} priority={i < 4} reviewStats={reviewStatsMap.get(p.id)} />
                ))}
              </PatternGrid>
              <ListingPagination
                variant="simple"
                currentPage={safePage}
                pageCount={pageCount}
                hrefFor={hrefFor}
                onPageChange={setPage}
              />
              <ListingPagination
                variant="desktop"
                currentPage={safePage}
                pageCount={pageCount}
                hrefFor={hrefFor}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <>
          <ShopFiltersOverlay
            variant="sheet"
            draft={filterDraft}
            onChange={setFilterDraft}
            categories={categoryOptions}
            resultCount={draftResultCount}
            onClear={() => setFilterDraft(emptyDraft())}
            onApply={applyDraft}
            onClose={() => setFiltersOpen(false)}
          />
          <ShopFiltersOverlay
            variant="panel"
            draft={filterDraft}
            onChange={setFilterDraft}
            categories={categoryOptions}
            resultCount={draftResultCount}
            onClear={() => setFilterDraft(emptyDraft())}
            onApply={applyDraft}
            onClose={() => setFiltersOpen(false)}
          />
        </>
      )}
    </div>
  )
}

function FilterGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
