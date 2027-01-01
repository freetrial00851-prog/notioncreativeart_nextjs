import type { ReactNode } from 'react'

type Variant = 'featured' | 'shop' | 'wishlist' | 'related'

/** Responsive product grid: 2 columns on phones, 3 on tablets, 4 on laptops (the shop has a sidebar, so it stays at 3). */
const GRID: Record<Variant, string> = {
  featured: 'n-grid',
  shop: 'n-grid',
  related: 'n-grid',
  wishlist: 'n-grid',
}

export function PatternGrid({
  variant = 'shop',
  children,
  className = '',
}: {
  variant?: Variant
  children: ReactNode
  className?: string
}) {
  return <div className={`${GRID[variant]} ${className}`}>{children}</div>
}
