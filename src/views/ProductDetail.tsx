'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image, { getImageProps } from 'next/image'
import { useSwipeCarousel } from '../lib/useSwipeCarousel'
import { track } from '../lib/track'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '../lib/supabase'
import { startApiCheckout } from '../lib/lemonsqueezy'
import { getPrefetchedProduct } from '../lib/prefetchCache'
import { deriveVariantUrl } from '../lib/imageVariants'
import { getProductGuideLinks } from '../lib/productGuides'
import { splitPatternFacts } from '../lib/patternFacts'
import { GalleryLightbox } from '../components/GalleryLightbox'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import { downloadFreePattern, triggerPdfDownload } from '../lib/downloads'
import { isFreeProduct } from '../lib/product'
import { ga4ViewItem } from '../lib/ga4'
import { productImageAlt } from '../lib/productImages'
import { preloadCartDrawer } from '../lib/overlayChunks'
import { fetchProductReviewStats } from '../lib/reviews'
import { useReviewStatsMapForLists } from '../lib/useReviewStatsMap'
import { PatternCard } from '../components/PatternCard'
import { PatternGrid } from '../components/PatternGrid'
import { ProductReviews } from '../components/ProductReviews'
import type { FaqItem } from '../components/FaqAccordion'
import { StarRating } from '../components/StarRating'
import { ProductDetailSkeleton } from '../components/Skeleton'
import { Fold } from '../components/Fold'
import { NIcon, type NIconName } from '../components/NIcon'
import { patternName, patternNameRest } from '../lib/patternName'
import { getStatusBadge, skillLevelTagLabel } from '../lib/productCardMeta'
import { profileDisplayName } from '../lib/profileName'
import type { Product, ReviewStats } from '../lib/types'
import { useCheckoutProvider } from '../lib/useCheckoutProvider'
import { allProductsUsePaddle } from '../lib/paddle'

/**
 * Main gallery sizes — stable across SSR and hydration.
 * Must match `GALLERY_LCP_SIZES` in `app/(customer)/pattern/[slug]/page.tsx`
 * (server preload) or the browser fetches the LCP image twice.
 */
const GALLERY_LCP_SIZES = '(max-width: 1023px) 100vw, 600px'

/**
 * Warm Vercel `/_next/image` for a gallery neighbor — must match the stage
 * `<Image>` URL (optimizer src/srcSet), not raw Supabase, or swipe stays cold.
 */
function preloadGalleryStage(cardUrl: string) {
  const src = deriveVariantUrl(cardUrl, 'large')
  const { props } = getImageProps({
    src,
    alt: '',
    width: 1000,
    height: 1000,
    sizes: GALLERY_LCP_SIZES,
  })
  const id = `nca-gallery-preload-${src}`
  if (document.getElementById(id)) return

  const link = document.createElement('link')
  link.id = id
  link.rel = 'preload'
  link.as = 'image'
  if (props.srcSet) link.setAttribute('imageSrcSet', props.srcSet)
  if (props.sizes) link.setAttribute('imageSizes', props.sizes)
  if (props.src) link.href = props.src
  document.head.appendChild(link)
}

type DescriptionBlock = { type: 'heading' | 'check' | 'bullet' | 'warning' | 'paragraph'; content: string }

function formatDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = []
  let buffer: string[] = []
  const flush = () => {
    if (buffer.length) {
      blocks.push({ type: 'paragraph', content: buffer.join(' ') })
      buffer = []
    }
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) { flush(); continue }
    if (/^[_\-─—]{3,}$/.test(line)) continue
    if (/^[✓✔]\s*/.test(line)) { flush(); blocks.push({ type: 'check', content: line.replace(/^[✓✔]\s*/, '') }); continue }
    if (/^[-•*]\s+\S/.test(line)) { flush(); blocks.push({ type: 'bullet', content: line.replace(/^[-•*]\s+/, '') }); continue }
    if (/^[⚠️!]\s*(note|warning)/i.test(line) || /^⚠/.test(line)) { flush(); blocks.push({ type: 'warning', content: line.replace(/^[⚠️!]\s*/, '') }); continue }
    if (line.length <= 40 && !/[.!?]$/.test(line) && /^[A-Z0-9][A-Z0-9\s&'.,]*$/.test(line) && line === line.toUpperCase() && /[A-Z]{2}/.test(line)) {
      flush()
      blocks.push({ type: 'heading', content: line })
      continue
    }
    buffer.push(line)
  }
  flush()
  return blocks
}

function Blocks({ blocks }: { blocks: DescriptionBlock[] }) {
  const out: ReactNode[] = []
  let list: string[] = []
  const flush = () => {
    if (list.length) out.push(<ul key={out.length}>{list.map((t, i) => <li key={i}>{t}</li>)}</ul>)
    list = []
  }
  for (const b of blocks) {
    if (b.type === 'check' || b.type === 'bullet') {
      list.push(b.content)
      continue
    }
    flush()
    out.push(b.type === 'warning' ? <p key={out.length}><b>{b.content}</b></p> : <p key={out.length}>{b.content}</p>)
  }
  flush()
  return <>{out}</>
}

/** "WHAT YOU WILL MAKE" becomes "What you will make". PDF and UK keep their capitals. */
const sentenceCase = (s: string) =>
  (s.charAt(0) + s.slice(1).toLowerCase()).replace(/\b(pdf|uk)\b/gi, (w) => w.toUpperCase())

/** The description split at its capital-letter headings, so each part can open on its own. */
function descriptionSections(text: string): { heading: string; blocks: DescriptionBlock[] }[] {
  const sections: { heading: string; blocks: DescriptionBlock[] }[] = [{ heading: '', blocks: [] }]
  for (const b of formatDescription(text)) {
    if (b.type === 'heading') sections.push({ heading: b.content, blocks: [] })
    else sections[sections.length - 1].blocks.push(b)
  }
  return sections.filter((x) => x.blocks.length > 0)
}

const PDP_FAQ: FaqItem[] = [
  {
    question: 'How do I get the pattern?',
    answer: 'The PDF is available to download right after payment, and a download link is also sent to your email. Free patterns download straight away.',
  },
  {
    question: 'Can I print it or read it on my phone?',
    answer: 'Yes. The pattern is a PDF, so you can print it or follow it on a phone or tablet.',
  },
  {
    question: 'Is it suitable for my skill level?',
    answer: (
      <>
        Every pattern lists its skill level and materials. New to crochet? Start with our{' '}
        <Link href="/crochet-patterns-for-beginners" className="font-semibold text-primary underline underline-offset-4">patterns for beginners</Link>{' '}
        and read{' '}
        <Link href="/guides/how-to-read-a-crochet-pattern" className="font-semibold text-primary underline underline-offset-4">how to read a crochet pattern</Link>.
      </>
    ),
  },
  {
    question: 'Which crochet terms does the pattern use?',
    answer: (
      <>
        Our patterns use US terms, and each listing says so under File and licence. If you usually crochet in UK terms, our guide to{' '}
        <Link href="/guides/crochet-abbreviations-us-vs-uk" className="font-semibold text-primary underline underline-offset-4">US and UK crochet terms</Link>{' '}
        explains how they differ.
      </>
    ),
  },
  {
    question: 'Are the photos of real crocheted pieces?',
    answer: 'The photos are AI-generated illustrations of the finished design, so your finished piece may vary slightly with your yarn, hook and tension.',
  },
  {
    question: 'What if something is wrong with my order?',
    answer: (
      <>
        Contact us within 14 days and we will make it right. See the{' '}
        <Link href="/refund-policy" className="font-semibold text-primary underline underline-offset-4">refund policy</Link>{' '}
        for the details.
      </>
    ),
  },
]

type OwnedInfo = { purchaseDate: string | null; orderId: string | null; orderNumber: string | null }

function formatPurchaseDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function ProductDetail({
  initialProduct = null,
  initialRelated,
  initialCategory = null,
}: {
  initialProduct?: Product | null
  /** Server-rendered related patterns, so the first HTML already links to other products. */
  initialRelated?: Product[]
  /** Server-resolved category, so the visible breadcrumb matches the BreadcrumbList markup. */
  initialCategory?: { id: string; name: string; slug: string } | null
}) {
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : undefined
  const { user, profile } = useAuth()
  const { requireAuth, maybeOpenNewsletterPrompt, showBusyOverlay, hideBusyOverlay } = useUI()
  const router = useRouter()
  const { addToCart, removeFromCart, isInCart } = useCart()
  const { isWishlisted, toggleWishlist: toggleWishlistItem } = useWishlist()
  const { showToast } = useToast()
  const seeded =
    initialProduct && slug && initialProduct.slug === slug ? initialProduct : null
  const [product, setProduct] = useState<Product | null>(() => seeded)
  const { name: payProviderName, provider: payProvider } = useCheckoutProvider(product?.checkout_provider)
  const [categoryState, setCategoryState] = useState<{ id: string; data: { name: string; slug: string } | null } | null>(() =>
    seeded && initialCategory && seeded.category_id === initialCategory.id
      ? { id: initialCategory.id, data: { name: initialCategory.name, slug: initialCategory.slug } }
      : null,
  )
  const [related, setRelated] = useState<Product[]>(() => (seeded ? initialRelated ?? [] : []))
  const relatedSeeded = useRef(!!seeded && (initialRelated?.length ?? 0) > 0)
  const [activeImage, setActiveImage] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const imageCount = product?.images?.length ?? 0
  // Warm every gallery photo (same optimised URL the slider will ask for) so a swipe never waits on the network
  // or on a cold image encode. Starts after the first photo, which keeps its high-priority preload.
  const galleryImages = product?.images ?? []
  const imagesKey = galleryImages.join('|')
  useEffect(() => {
    if (galleryImages.length < 2) return
    const timer = setTimeout(() => {
      galleryImages.forEach((src, i) => {
        if (i === 0) return
        const { props } = getImageProps({ src: deriveVariantUrl(src, 'large'), alt: '', fill: true, sizes: GALLERY_LCP_SIZES })
        const img = new window.Image()
        img.decoding = 'async'
        img.sizes = GALLERY_LCP_SIZES
        if (props.srcSet) img.srcset = props.srcSet
        img.src = props.src
        void img.decode?.().catch(() => {})
      })
    }, 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagesKey])

  const { containerRef: swipeContainerRef, slideRef: swipeSlideRef, go: swipeGo, handlers: swipeHandlers } = useSwipeCarousel({
    count: imageCount,
    onNext: () => setActiveImage((i) => (i + 1) % Math.max(imageCount, 1)),
    onPrev: () => setActiveImage((i) => (i - 1 + Math.max(imageCount, 1)) % Math.max(imageCount, 1)),
  })
  const [showStickyBar, setShowStickyBar] = useState(false)
  const buyButtonRef = useRef<HTMLDivElement>(null)
  const [ownedState, setOwnedState] = useState<{ userId: string; info: OwnedInfo | null } | null>(null)
  const [loading, setLoading] = useState(() => !seeded)
  const [downloadingFree, setDownloadingFree] = useState(false)
  const [downloadingOwned, setDownloadingOwned] = useState(false)
  const [buying, setBuying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [reviewStats, setReviewStats] = useState<ReviewStats>({ averageRating: 0, reviewCount: 0 })
  const [reviewFormOpen, setReviewFormOpen] = useState(false)
  const [alsoBought, setAlsoBought] = useState<Product[]>([])
  const carouselReviewStats = useReviewStatsMapForLists([alsoBought, related])

  // "Write a review" links from My Orders arrive as /pattern/<slug>?review=1: open the review form and scroll to it.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('review') !== '1') return
    const t = setTimeout(() => {
      setReviewFormOpen(true)
      requestAnimationFrame(() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }, 400)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    // Seeded from the server ISR payload — `page.tsx` keys this component by
    // slug, so soft-nav to another pattern remounts with fresh state.
    if (!slug || seeded) return

    let cancelled = false
    const prefetched = getPrefetchedProduct(slug)
    const fetchProduct = prefetched ?? supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('active', true)
      .single()
      .then(({ data }) => data as Product | null)

    fetchProduct.then(async (data) => {
      if (cancelled) return
      setProduct(data)
      if (!data) {
        const { data: everExisted } = await supabase.rpc('product_slug_ever_existed', { check_slug: slug })
        if (cancelled) return
        setUnavailable(!!everExisted)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [slug, seeded])

  useEffect(() => {
    const categoryId = product?.category_id
    if (!categoryId) return
    if (categoryState?.id === categoryId) return
    supabase.from('categories').select('name, slug').eq('id', categoryId).maybeSingle()
      .then(({ data }) => setCategoryState({ id: categoryId, data: data as { name: string; slug: string } | null }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.category_id])

  useEffect(() => {
    if (!product) return
    if (relatedSeeded.current) return
    const TARGET = 8
    ;(async () => {
      let items: Product[] = []
      if (product.category_id) {
        const { data } = await supabase.from('products').select('*').eq('active', true).eq('category_id', product.category_id).neq('id', product.id).limit(TARGET)
        items = (data as Product[]) ?? []
      }
      if (items.length < TARGET) {
        const excludeIds = [product.id, ...items.map((p) => p.id)]
        const { data } = await supabase.from('products').select('*').eq('active', true).not('id', 'in', `(${excludeIds.join(',')})`).order('created_at', { ascending: false }).limit(TARGET - items.length)
        items = [...items, ...((data as Product[]) ?? [])]
      }
      setRelated(items)
    })()
  }, [product])

  useEffect(() => {
    if (!product) return
    fetchProductReviewStats(product.id).then(setReviewStats)
  }, [product])

  useEffect(() => {
    if (!product) return
    supabase.rpc('get_also_bought', { target_product_id: product.id, result_limit: 8 }).then(async ({ data: ids }) => {
      if (!ids || ids.length === 0) { setAlsoBought([]); return }
      const { data: items } = await supabase.from('products').select('*').eq('active', true).in('id', ids)
      const byId = new Map((items as Product[] ?? []).map((p) => [p.id, p]))
      setAlsoBought((ids as string[]).map((id) => byId.get(id)).filter((p): p is Product => !!p))
    })
  }, [product])

  useEffect(() => {
    if (!user || !product) return
    const userId = user.id
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, order_id, purchase_date, order:orders(lemon_order_id, display_order_number)')
        .eq('user_id', userId)
        .eq('product_id', product.id)
        .order('purchase_date', { ascending: false })
        .limit(1)
      if (cancelled) return
      if (!error) {
        const row = data?.[0] as
          | { order_id: string | null; purchase_date: string | null; order: { lemon_order_id: string | null; display_order_number: string | null } | { lemon_order_id: string | null; display_order_number: string | null }[] | null }
          | undefined
        const order = Array.isArray(row?.order) ? row?.order[0] : row?.order
        setOwnedState({
          userId,
          info: row
            ? { purchaseDate: row.purchase_date, orderId: row.order_id, orderNumber: order?.display_order_number ?? order?.lemon_order_id ?? null }
            : null,
        })
        return
      }
      // Ownership must never depend on the order join — fall back to the plain check.
      const { data: plain } = await supabase
        .from('purchases')
        .select('id')
        .eq('user_id', userId)
        .eq('product_id', product.id)
        .limit(1)
      if (cancelled) return
      setOwnedState({
        userId,
        info: plain && plain.length > 0 ? { purchaseDate: null, orderId: null, orderNumber: null } : null,
      })
    })()
    return () => { cancelled = true }
  }, [user, product])

  const ownedInfo = user && ownedState?.userId === user.id ? ownedState.info : null
  const owned = !!ownedInfo
  const category =
    product?.category_id && categoryState?.id === product.category_id ? categoryState.data : null
  const inWishlist = product ? isWishlisted(product.id) : false

  useEffect(() => {
    if (!buyButtonRef.current) return
    const observer = new IntersectionObserver(([entry]) => setShowStickyBar(!entry.isIntersecting), { threshold: 0 })
    observer.observe(buyButtonRef.current)
    return () => observer.disconnect()
  }, [product])

  // First-party analytics: one view_item per product page load.
  const viewedId = product?.id
  const viewedTitle = product?.title
  const viewedPrice = product?.price
  useEffect(() => {
    if (!viewedId) return
    track('view_item', { productId: viewedId })
    ga4ViewItem({ id: viewedId, title: viewedTitle, price: viewedPrice })
  }, [viewedId, viewedTitle, viewedPrice])

  // Preload adjacent gallery stages so swipe/arrow doesn't wait on network.
  useEffect(() => {
    const imgs = product?.images ?? []
    if (imgs.length < 2) return
    const neighbors = [
      (activeImage + 1) % imgs.length,
      (activeImage - 1 + imgs.length) % imgs.length,
    ]
    for (const i of new Set(neighbors)) {
      const url = imgs[i]
      if (url) preloadGalleryStage(url)
    }
  }, [product?.images, activeImage])

  // Warm the category shop route so breadcrumb clicks feel instant.
  // Must stay above any conditional returns (Rules of Hooks).
  useEffect(() => {
    if (!category?.slug) return
    router.prefetch(`/shop/${category.slug}`)
  }, [router, category?.slug])

  if (loading) return <ProductDetailSkeleton />
  if (!product) return (
    <div className="max-w-site w-full mx-auto page-gutter py-16 md:py-20 text-center">
      {unavailable ? (
        <>
          <h1 className="type-h1 text-ink mb-3">This pattern is no longer available</h1>
          <p className="text-muted text-[15px] leading-relaxed mb-8 max-w-md mx-auto">The maker has taken this listing down. If you already own it, it&apos;s still in your account under Downloads.</p>
        </>
      ) : (
        <h1 className="type-h1 text-ink mb-8">Pattern not found</h1>
      )}
      <Link
        href="/shop"
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-6 text-[14px] font-semibold text-primary-contrast hover:bg-primary-hover transition-colors"
      >
        Back to shop
      </Link>
    </div>
  )

  const handleBuy = async () => {
    if (isFreeProduct(product)) {
      if (downloadingFree) return
      setDownloadingFree(true)
      showBusyOverlay('download')
      const result = await downloadFreePattern(product.id, product.title, user?.id ?? null)
      hideBusyOverlay()
      setDownloadingFree(false)
      showToast(result.ok ? 'Downloading your pattern…' : (result.error ?? "This pattern's file isn't uploaded yet — please check back soon."), result.ok ? 'success' : 'error')
      // Newsletter after overlay clears so they don't stack on screen.
      if (result.ok) maybeOpenNewsletterPrompt()
      return
    }
    // Paddle patterns can be bought without an account; Lemon Squeezy ones still need a sign-in.
    const guestOk = !user && (await allProductsUsePaddle([product.id]))
    if (!guestOk && !requireAuth({ type: 'buy', productId: product.id })) return
    if (buying) return
    setBuying(true)
    showBusyOverlay('checkout')
    const result = await startApiCheckout([product.id], {
      userId: user?.id,
      email: user?.email,
      name: profileDisplayName(profile) || undefined,
      billingCountry: profile?.billing_country,
      billingState: profile?.billing_state,
      billingZip: profile?.billing_zip,
    })
    if (result.ok && result.redirecting) {
      // Moving to /checkout: keep the loading state (and block a second tap) until the page changes.
      setTimeout(() => {
        hideBusyOverlay()
        setBuying(false)
      }, 15000)
      return
    }
    hideBusyOverlay()
    setBuying(false)
    if (!result.ok) showToast(result.error, 'error')
  }

  /** Owned paid pattern — same signed-URL download as Account › Downloads. */
  const handleOwnedDownload = async () => {
    if (downloadingOwned) return
    setDownloadingOwned(true)
    showBusyOverlay('download')
    const ok = await triggerPdfDownload(product.id, product.title)
    hideBusyOverlay()
    setDownloadingOwned(false)
    showToast(
      ok ? 'Downloading your pattern…' : "This pattern's file isn't uploaded yet — please check back soon.",
      ok ? 'success' : 'error',
    )
  }

  const toggleWishlist = async () => {
    if (!product) return
    const { added } = await toggleWishlistItem(product.id)
    if (added) {
      showToast('Saved to wishlist', 'success', { label: 'View Wishlist', onClick: () => router.push('/account/wishlist') })
    } else {
      showToast('Removed from wishlist', 'info')
    }
  }

  const toggleCart = async () => {
    if (!product || isFreeProduct(product) || Number(product.price) === 0) return
    if (isInCart(product.id)) await removeFromCart(product.id)
    else await addToCart(product.id)
  }

  const shareListing = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const title = product.title
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, text: `Check out this crochet pattern: ${title}`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      showToast('Link copied to clipboard', 'success')
    } catch {
      /* user cancelled share — ignore */
    }
  }

  const openReviewForm = () => {
    setReviewFormOpen(true)
    requestAnimationFrame(() => {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const images = product.images ?? []
  const free = isFreeProduct(product)
  const mode: 'free' | 'owned' | 'paid' = free ? 'free' : owned ? 'owned' : 'paid'
  const inCart = isInCart(product.id)
  const statusBadge = getStatusBadge(product)
  const skillLabel = skillLevelTagLabel(product.skill_level)
  const shopLink = category ? `/shop/${category.slug}` : '/shop'
  const shortDescription = product.subtitle?.trim() || ''
  const hasReviews = reviewStats.reviewCount > 0

  // "AT A GLANCE" bullets in the description become a facts table; the prose is shown without them.
  const { facts: patternFacts, body: descriptionBody } = splitPatternFacts(product.description)

  const sections = descriptionSections(descriptionBody)
  const isAbout = (h: string) => h === '' || /WHAT YOU (?:WILL|'LL) MAKE|ABOUT/.test(h)
  const about = sections.filter((x) => isAbout(x.heading))
  const materialLines = (product.materials ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  const otherSections = sections.filter((x) => !isAbout(x.heading) && !(materialLines.length > 0 && /YOU(?:'LL| WILL)? NEED|MATERIALS/.test(x.heading)))
  const hook = `${product.materials ?? ''}\n${product.description ?? ''}`.match(/\d(?:\.\d+)?(?:\s?[–-]\s?\d(?:\.\d+)?)?\s?mm(?=[^\n]{0,14}hook)/i)?.[0]
  const name = patternName(product.title)

  const goPrev = () => swipeGo(-1)
  const goNext = () => swipeGo(1)
  // Current photo + its neighbours, all mounted so the next one is already decoded when it slides in.
  const gallerySlides = (() => {
    const n = images.length
    if (n === 0) return []
    const offsets = n >= 3 ? [-1, 0, 1] : n === 2 ? [0, 1] : [0]
    return offsets.map((off) => ({ off, idx: (activeImage + off + n) % n }))
  })()

  const relatedShown = related.slice(0, 4)
  const relatedIds = new Set(relatedShown.map((p) => p.id))
  const alsoBoughtShown = alsoBought.filter((p) => !relatedIds.has(p.id)).slice(0, 4)

  const guideLinks = getProductGuideLinks({ title: product.title, categorySlug: category?.slug, skillLevel: product.skill_level }).slice(0, 3)
  const heart = (
    <button
      type="button"
      onClick={toggleWishlist}
      aria-label={inWishlist ? 'Remove from saved patterns' : 'Save this pattern'}
      aria-pressed={inWishlist}
      className="n-heart"
    >
      <NIcon name="heart" />
    </button>
  )

  return (
    <div className="pb-24 md:pb-0">
      {lightboxOpen && images.length > 0 && (
        <GalleryLightbox images={images} alts={product.image_alts} startIndex={activeImage} title={product.title} onClose={() => setLightboxOpen(false)} />
      )}
      <div className="n-in">
        <nav className="n-crumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden>›</span>
          <Link href="/shop">All patterns</Link>
          {category && (
            <>
              <span aria-hidden>›</span>
              <Link href={shopLink} prefetch>{category.name}</Link>
            </>
          )}
        </nav>

        <div className="n-prod">
          {images.length > 1 ? (
            <div className="n-ths" role="group" aria-label="Photos">
              {images.map((img, i) => (
                <button key={`${img}-${i}`} type="button" onClick={() => setActiveImage(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === activeImage}>
                  <Image src={deriveVariantUrl(img, 'thumb')} alt="" width={160} height={160} sizes="82px" />
                </button>
              ))}
            </div>
          ) : (
            <span className="n-noths" />
          )}

          <div className="n-gal">
            <div
              className="n-bigp select-none"
              ref={swipeContainerRef}
              style={{ touchAction: 'pan-y pinch-zoom' }}
              role="region"
              aria-roledescription="carousel"
              aria-label={`${name} photos`}
              {...swipeHandlers}
            >
              <div ref={swipeSlideRef} className="absolute inset-0 will-change-transform">
                {gallerySlides.length > 0 ? (
                  gallerySlides.map(({ idx, off }) => (
                    <div key={idx} className="absolute inset-0" style={{ transform: `translate3d(${off * 100}%,0,0)` }}>
                      <Image
                        src={deriveVariantUrl(images[idx], 'large')}
                        alt={off === 0 ? productImageAlt(product, idx) : ''}
                        aria-hidden={off !== 0 || undefined}
                        fill
                        // Only the shown photo is high priority; the neighbours load too, but behind it, so they do not slow the main photo.
                        fetchPriority={off === 0 ? (idx === 0 ? 'high' : 'auto') : 'low'}
                        loading="eager"
                        decoding="async"
                        sizes={GALLERY_LCP_SIZES}
                        className="object-cover pointer-events-none select-none"
                        draggable={false}
                      />
                    </div>
                  ))
                ) : (
                  <p className="grid h-full place-items-center text-muted">No photo yet</p>
                )}
              </div>
              {statusBadge && statusBadge !== 'featured' && (
                <span className="n-badge z-10">{statusBadge === 'sold_out' ? 'Sold out' : statusBadge === 'new' ? 'New' : 'Sale'}</span>
              )}
              {heart}
              {images.length > 0 && (
                <button type="button" onClick={() => setLightboxOpen(true)} aria-label="View photo larger" className="n-round right-3 bottom-3">
                  <NIcon name="search" />
                </button>
              )}
              {images.length > 1 && (
                <>
                  <button type="button" onClick={(e) => { e.stopPropagation(); goPrev() }} aria-label="Previous photo" className="n-round left-3 top-1/2 -translate-y-1/2">
                    <NIcon name="right" className="rotate-180" />
                  </button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); goNext() }} aria-label="Next photo" className="n-round right-3 top-1/2 -translate-y-1/2">
                    <NIcon name="right" />
                  </button>
                </>
              )}
            </div>
            <p className="sr-only" aria-live="polite">Photo {activeImage + 1} of {images.length}</p>
            <p className="n-soft mt-3">
              Photos are AI-generated illustrations of the finished design. Your piece may vary slightly with your yarn and tension.
            </p>
          </div>

          <div className="n-buy min-w-0">
            <h1>
              {name} <small>{patternNameRest(product.title)}</small>
            </h1>

            {hasReviews && (
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <StarRating value={reviewStats.averageRating} size={18} />
                <b className="tabular-nums">{reviewStats.averageRating.toFixed(1)}</b>
                <a href="#reviews" className="text-primary underline underline-offset-4 hover:no-underline">
                  {reviewStats.reviewCount} review{reviewStats.reviewCount === 1 ? '' : 's'}
                </a>
              </p>
            )}

            {mode === 'owned' ? (
              <p className="my-5">
                <b className="block font-heading text-[1.35rem] text-free">You own this pattern</b>
                {ownedInfo?.purchaseDate && <>Bought {formatPurchaseDate(ownedInfo.purchaseDate)}. </>}
                {ownedInfo?.orderNumber && <>Order #{ownedInfo.orderNumber}</>}
              </p>
            ) : (
              <p className={`n-pr ${mode === 'free' ? 'n-fr' : ''}`}>{mode === 'free' ? 'Free' : `$${product.price.toFixed(2)}`}</p>
            )}

            <div ref={buyButtonRef}>
              {mode === 'paid' &&
                (product.sold_out ? (
                  <p className="mb-6">
                    <b>Not available right now.</b> Save it for later, or{' '}
                    <Link href={shopLink} className="text-primary underline underline-offset-4">see similar patterns</Link>.
                  </p>
                ) : (
                  <>
                    <button type="button" onClick={handleBuy} disabled={buying} aria-busy={buying || undefined} className="n-btn">
                      {buying ? 'Opening checkout…' : 'Buy now'}
                    </button>
                    {inCart ? (
                      <Link href="/cart" className="n-btn n-o">In cart, view cart</Link>
                    ) : (
                      <button type="button" onClick={toggleCart} onPointerEnter={preloadCartDrawer} onFocus={preloadCartDrawer} className="n-btn n-o">
                        Add to cart
                      </button>
                    )}
                    <p className="n-nb">
                      Instant PDF. {payProvider === 'paddle' ? 'No account needed.' : 'Free account required.'} 14-day refund.
                    </p>
                  </>
                ))}

              {mode === 'owned' && (
                <>
                  <button type="button" onClick={handleOwnedDownload} disabled={downloadingOwned} aria-busy={downloadingOwned || undefined} className="n-btn">
                    <NIcon name="download" /> Download PDF
                  </button>
                  <div className="mb-5 flex flex-wrap gap-x-6">
                    <Link href={ownedInfo?.orderId ? `/account/orders/${ownedInfo.orderId}` : '/account/downloads'} className="n-more">
                      {ownedInfo?.orderId ? 'View order' : 'My downloads'}
                    </Link>
                    <button type="button" onClick={openReviewForm} className="n-more">Leave a review</button>
                  </div>
                </>
              )}

              {mode === 'free' && (
                <>
                  <button type="button" onClick={handleBuy} disabled={downloadingFree} aria-busy={downloadingFree || undefined} className="n-btn">
                    <NIcon name="download" /> {downloadingFree ? 'Preparing…' : 'Download free PDF'}
                  </button>
                  <button type="button" onClick={toggleWishlist} aria-pressed={inWishlist} className="n-btn n-o">
                    {inWishlist ? 'Saved' : 'Save for later'}
                  </button>
                  <p className="n-nb">The full PDF. No account and no card.</p>
                </>
              )}
            </div>

            <dl className="n-spec">
              <Spec icon="page" label="Print it or use your phone">{product.pdf_pages ? `${product.pdf_pages}-page PDF` : 'PDF pattern'}</Spec>
              {hook ? (
                <Spec icon="hook" label="Or the size that suits your yarn">{hook} hook</Spec>
              ) : (
                <Spec icon="download" label="Nothing is posted">Instant download</Spec>
              )}
              {skillLabel && <Spec icon="level" label="Skill level">{skillLabel}</Spec>}
              <Spec icon="user" label="If you get stuck">Email help</Spec>
            </dl>

            <div className="n-folds">
              {(shortDescription || about.length > 0 || patternFacts.length > 0) && (
                <Fold title="About this pattern" open>
                  {shortDescription && <p>{shortDescription}</p>}
                  {about.map((x, i) => <Blocks key={i} blocks={x.blocks} />)}
                  {patternFacts.length > 0 && (
                    <dl className="n-rows">
                      {patternFacts.map((f, i) => (
                        <div key={`${f.label}-${i}`}>
                          <dt>{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </Fold>
              )}
              {materialLines.length > 0 && (
                <Fold title="What you need">
                  <ul>{materialLines.map((l, i) => <li key={i}>{l}</li>)}</ul>
                </Fold>
              )}
              {product.is_bundle && !!product.bundle_includes?.length && (
                <Fold title="In this bundle">
                  <ul>{product.bundle_includes.map((l, i) => <li key={i}>{l}</li>)}</ul>
                </Fold>
              )}
              {otherSections.map((x, i) => (
                <Fold key={i} title={sentenceCase(x.heading)}>
                  <Blocks blocks={x.blocks} />
                </Fold>
              ))}
              <Fold title="File and licence">
                <p>
                  A printable PDF in English, with US crochet terms{product.pdf_filename ? <> (<span className="break-all">{product.pdf_filename}</span>)</> : null}.
                </p>
                <p>
                  You may make and sell finished items from this pattern. Please do not resell, redistribute or share the pattern file or any copy of it.{' '}
                  <Link href="/terms">Read the full terms</Link>
                </p>
              </Fold>
              {mode === 'paid' && !product.sold_out && (
                <Fold title="Payment and refunds">
                  <p>
                    Secure checkout by {payProviderName}.{' '}
                    {payProvider === 'paddle'
                      ? 'Your download link appears right after payment and is emailed to you.'
                      : 'You will sign in or create a free account at checkout, so your PDF is saved to your downloads.'}
                  </p>
                  <p>
                    Any sales tax or VAT is calculated at checkout. If something goes wrong with your order, contact us within 14 days and we&apos;ll make it right.{' '}
                    <Link href="/refund-policy">Refund policy</Link>
                  </p>
                  {payProvider === 'paddle' && (
                    <p>
                      Payments are processed by Paddle.com Market Limited, our merchant of record. See{' '}
                      <a href="https://www.paddle.com/legal/checkout-buyer-terms" target="_blank" rel="noopener noreferrer">Paddle&apos;s Checkout Buyer Terms</a>.
                    </p>
                  )}
                </Fold>
              )}
            </div>
            <button type="button" onClick={shareListing} className="n-more mt-2">Share this pattern</button>
          </div>
        </div>
      </div>

      {relatedShown.length > 0 && (
        <section className="n-sec">
          <div className="n-in">
            <div className="n-top">
              <h2>You may also like</h2>
              <Link href={shopLink} className="n-more">See all</Link>
            </div>
            <PatternGrid variant="related">
              {relatedShown.map((p) => (
                <PatternCard key={p.id} product={p} reviewStats={carouselReviewStats.get(p.id)} />
              ))}
            </PatternGrid>
          </div>
        </section>
      )}

      <section className="n-sec n-sand">
        <div className="n-in grid gap-x-[7%] gap-y-10 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <h2>Help with the stitches</h2>
            <ul className="n-help mt-2">
              {guideLinks.map((g) => (
                <li key={g.href}>
                  <Link href={g.href}>
                    <b>{g.title}</b>
                    <span>{g.text}</span>
                  </Link>
                </li>
              ))}
              {!free && (
                <li>
                  <Link href="/free-crochet-patterns">
                    <b>Try a free pattern first</b>
                    <span>Full PDFs you can download straight away.</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="mb-2">Common questions</h2>
            {PDP_FAQ.map((f) => (
              <Fold key={f.question} title={f.question}>
                <p>{f.answer}</p>
              </Fold>
            ))}
          </div>
        </div>
      </section>

      <section id="reviews" className="n-sec scroll-mt-24">
        <div className="n-in">
          <ProductReviews
            productId={product.id}
            userId={user?.id ?? null}
            profile={profile}
            owned={owned}
            formOpen={reviewFormOpen}
            onFormOpenChange={setReviewFormOpen}
          />
        </div>
      </section>

      {alsoBoughtShown.length > 0 && (
        <section className="n-sec !pt-0">
          <div className="n-in">
            <div className="n-top">
              <h2>Customers also bought</h2>
            </div>
            <PatternGrid variant="related">
              {alsoBoughtShown.map((p) => (
                <PatternCard key={p.id} product={p} reviewStats={carouselReviewStats.get(p.id)} />
              ))}
            </PatternGrid>
          </div>
        </section>
      )}

      {/* Phone: the buy button stays in reach once the main one has scrolled away */}
      {showStickyBar && !(mode !== 'owned' && product.sold_out) && (
        <div data-sticky-bar className="fixed inset-x-0 bottom-[var(--cookie-h,0px)] z-30 flex items-center gap-4 border-t border-border bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
          <strong className={`font-heading text-[1.35rem] ${mode === 'paid' ? 'text-ink' : 'text-free'}`}>
            {mode === 'paid' ? `$${product.price.toFixed(2)}` : mode === 'free' ? 'Free' : 'Owned'}
          </strong>
          {mode === 'paid' ? (
            <button type="button" onClick={handleBuy} disabled={buying} aria-busy={buying || undefined} className="n-btn flex-1">
              {buying ? 'Opening…' : 'Buy now'}
            </button>
          ) : (
            <button type="button" onClick={mode === 'owned' ? handleOwnedDownload : handleBuy} disabled={downloadingOwned || downloadingFree} className="n-btn flex-1">
              <NIcon name="download" /> Download PDF
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Spec({ icon, label, children }: { icon: NIconName; label: string; children: ReactNode }) {
  return (
    <div>
      <NIcon name={icon} className="n-ac" />
      <span>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </span>
    </div>
  )
}
