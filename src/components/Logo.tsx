import Link from 'next/link'

type LogoProps = {
  variant?: 'full' | 'compact' | 'footer'
  className?: string
  /** White name, for dark backgrounds. */
  light?: boolean
}

/** The mark: a white N stitched in one line on blue, with an apricot dot. */
function Mark({ size }: { size: number | string }) {
  return (
    <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden focusable="false" className="shrink-0">
      <rect width="44" height="44" rx="13" fill="#2B3FA8" />
      <path d="M14 31V15l15 15V14" fill="none" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="35" cy="9.5" r="3.6" fill="#FFC48C" />
    </svg>
  )
}

export function Logo({ variant = 'full', className = '', light = false }: LogoProps) {
  const onDark = variant === 'footer' || light
  return (
    <Link href="/" aria-label="Notion Creative Art, home" className={`n-logo ${onDark ? 'text-white' : 'text-ink'} ${className}`}>
      <Mark size={variant === 'compact' ? 38 : 44} />
      <span aria-hidden>
        Notion
        <br />
        Creative Art
      </span>
    </Link>
  )
}

/** The mark without the name, for overlays and the chat. */
export function LogoIcon({ size = 40, className = '' }: { size?: number; onAccent?: boolean; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 ${className}`} aria-hidden>
      <Mark size={size} />
    </span>
  )
}
