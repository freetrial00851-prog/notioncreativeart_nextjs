import { Logo } from './Logo'

export function AuthBrandPanel() {
  return (
    <div className="hidden md:flex flex-col justify-center px-12 lg:px-16 py-16 text-white shrink-0 sticky top-0 h-screen" style={{ background: 'var(--color-accent)', width: '42%' }}>
      <div className="max-w-sm">
        <div className="mb-10">
          <Logo light />
        </div>
        <h2 className="type-h2 text-white mb-4">
          Beautiful Patterns, Made for You
        </h2>
        <p className="text-white/80 text-[14px] leading-relaxed">
          Instantly download easy-to-follow crochet patterns designed with love for makers around the world.
        </p>
      </div>
    </div>
  )
}
