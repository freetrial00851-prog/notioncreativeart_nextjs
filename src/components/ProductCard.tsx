'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { Product, ReviewStats } from '../lib/types'
import { useUI } from '../context/UIContext'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import { getStatusBadge, skillLevelTagLabel } from '../lib/productCardMeta'
import { prefetchProduct } from '../lib/prefetchCache'
import { preloadCartDrawer } from '../lib/overlayChunks'
import { productImageAlt } from '../lib/productImages'
import { downloadFreePattern } from '../lib/downloads'
import { isFreeProduct } from '../lib/product'
import { patternName } from '../lib/patternName'
import { LevelBars, NIcon } from './NIcon'


function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--color-gold)" aria-hidden focusable="false">
      <path d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.7 6.6 19.6l1-6.1L3.2 9.2l6.1-.9L12 2.8z" />
    </svg>
  )
}

export function ProductCard({
  product,
  priority = false,
  reviewStats,
}: {
  product: Product
  priority?: boolean
  reviewStats?: ReviewStats | null
}) {
  const { maybeOpenNewsletterPrompt, showBusyOverlay, hideBusyOverlay } = useUI()
  const { user } = useAuth()
  const { addToCart, removeFromCart, isInCart } = useCart()
  const { isWishlisted, toggleWishlist: toggleWishlistItem } = useWishlist()
  const { showToast } = useToast()
  const router = useRouter()
  const [downloadingFree, setDownloadingFree] = useState(false)

  const inCart = isInCart(product.id)
  const inWishlist = isWishlisted(product.id)
  const [heartPop, setHeartPop] = useState(0)
  const href = `/pattern/${product.slug}`
  const statusBadge = getStatusBadge(product)
  const skillLabel = skillLevelTagLabel(product.skill_level)
  const free = isFreeProduct(product)
  const showRating = !!reviewStats && reviewStats.reviewCount >= 1

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!inWishlist) setHeartPop((n) => n + 1) // pop instantly on press, not after the network round-trip
    const { added } = await toggleWishlistItem(product.id)
    if (added) {
      showToast('Saved to wishlist', 'success', {
        label: 'View Wishlist',
        onClick: () => router.push('/account/wishlist'),
      })
    } else {
      showToast('Removed from wishlist', 'info')
    }
  }

  const toggleCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (inCart) await removeFromCart(product.id)
    else await addToCart(product.id)
  }

  const downloadFree = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (downloadingFree) return
    setDownloadingFree(true)
    showBusyOverlay('download')
    const result = await downloadFreePattern(product.id, product.title, user?.id ?? null)
    hideBusyOverlay()
    setDownloadingFree(false)
    showToast(
      result.ok
        ? 'Downloading your pattern…'
        : (result.error ?? "This pattern's file isn't uploaded yet — please check back soon."),
      result.ok ? 'success' : 'error',
    )
    if (result.ok) maybeOpenNewsletterPrompt()
  }

  // Cards do not prefetch their page while scrolling past (a grid of 12+ cards downloaded several product pages and
  // their large photos before the visitor chose one, competing with the images actually on screen). Warm it on intent.
  const prefetch = () => {
    prefetchProduct(product.slug)
    router.prefetch(href)
  }

  const name = patternName(product.title)
  const badge = statusBadge && statusBadge !== 'featured' ? STATUS_LABEL[statusBadge] : null

  return (
    <article className="n-card" onMouseEnter={prefetch} onTouchStart={prefetch}>
      <span className="n-pic">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={productImageAlt(product, 0)}
            fill
            sizes="(max-width: 680px) 50vw, (max-width: 1020px) 33vw, 300px"
            loading={priority ? 'eager' : undefined}
            fetchPriority={priority ? 'high' : undefined}
            className={product.sold_out ? 'opacity-50' : undefined}
          />
        ) : null}
        {badge && <span className="n-badge">{badge}</span>}
      </span>
      <h3>
        <Link href={href} prefetch={false} title={product.title}>
          {name}
        </Link>
      </h3>
      {(skillLabel || product.pdf_pages) && (
        <p className="n-lvl">
          {skillLabel && <LevelBars level={product.skill_level} />}
          {[skillLabel, product.pdf_pages ? `${product.pdf_pages} pages` : null].filter(Boolean).join(', ')}
        </p>
      )}
      {showRating && (
        <p className="n-lvl">
          <StarIcon />
          {reviewStats!.averageRating.toFixed(1)} ({reviewStats!.reviewCount})
        </p>
      )}
      <div className="n-buyr">
        {free ? (
          <strong className="n-fr">Free</strong>
        ) : (
          <strong>${product.price.toFixed(2)}</strong>
        )}
        {product.sold_out ? null : free ? (
          <button type="button" className="n-add" onClick={downloadFree} disabled={downloadingFree} aria-label={`Get ${name} free`}>
            {downloadingFree ? 'Preparing…' : 'Get PDF'}
          </button>
        ) : (
          <button
            type="button"
            className="n-add"
            onClick={toggleCart}
            onPointerEnter={preloadCartDrawer}
            aria-label={inCart ? `Remove ${name} from cart` : `Add ${name} to cart`}
          >
            {inCart ? 'In cart' : 'Add to cart'}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={toggleWishlist}
        aria-label={inWishlist ? `Remove ${name} from saved patterns` : `Save ${name}`}
        aria-pressed={inWishlist}
        className={`n-heart ${heartPop > 0 ? 'animate-pop' : ''}`}
      >
        <NIcon name="heart" />
      </button>
    </article>
  )
}

const STATUS_LABEL: Record<NonNullable<ReturnType<typeof getStatusBadge>>, string> = {
  sold_out: 'Sold out',
  sale: 'Sale',
  new: 'New arrival',
  featured: 'Featured',
}
