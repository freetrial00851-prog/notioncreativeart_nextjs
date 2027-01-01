import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

const VARIANT: Record<Variant, string> = {
  primary: 'border-2 border-primary bg-primary text-primary-contrast hover:border-primary-hover hover:bg-primary-hover disabled:opacity-50',
  secondary: 'border-2 border-ink bg-white text-ink hover:bg-ink hover:text-white disabled:opacity-50',
  ghost: 'border-2 border-transparent bg-transparent text-primary underline decoration-2 underline-offset-4 hover:no-underline disabled:opacity-50',
}

const SIZE: Record<Size, string> = {
  md: 'min-h-12 px-[1.5em] text-[1rem]',
  lg: 'min-h-[52px] px-[1.7em] text-[1.0625rem]',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  loading?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
}

/** Shared button */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  iconLeft,
  iconRight,
  className = '',
  children,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-[14px] font-bold transition-[transform,box-shadow,background-color] ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      {...rest}
    >
      {iconLeft}
      {loading ? 'Please wait…' : children}
      {iconRight}
    </button>
  )
}
