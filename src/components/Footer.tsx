import Link from 'next/link'
import { Logo } from './Logo'
import { CookieSettingsButton } from './CookieSettingsButton'

const EXPLORE = [
  { label: 'All patterns', to: '/shop' },
  { label: 'New arrivals', to: '/shop?sort=newest' },
  { label: 'Bundles', to: '/shop/bundles' },
  { label: 'Free patterns', to: '/free-crochet-patterns' },
  { label: 'Beginner patterns', to: '/crochet-patterns-for-beginners' },
  { label: 'Amigurumi animals', to: '/amigurumi-animals' },
  { label: 'Keychains and minis', to: '/mini-amigurumi-and-keychains' },
  { label: 'Dressed amigurumi', to: '/amigurumi-in-clothes-and-hats' },
  { label: 'Crochet guides', to: '/guides' },
]

const HELP = [
  { label: 'FAQs', to: '/faq' },
  { label: 'About us', to: '/about' },
  { label: 'Contact us', to: '/contact' },
  { label: 'Refund policy', to: '/refund-policy' },
]

const ACCOUNT = [
  { label: 'My account', to: '/account/downloads' },
  { label: 'My purchases', to: '/account/orders' },
  { label: 'Wishlist', to: '/account/wishlist' },
  { label: 'Cart', to: '/cart' },
  { label: 'Lost your download?', to: '/resend-download' },
]

const LINK = 'inline-flex min-h-11 items-center text-[1rem] text-[#D9DBE6] hover:underline md:min-h-10'

/** Dark footer: brand, three link columns, small legal row. */
export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-footer text-white">
      <div className="max-w-site mx-auto page-gutter pb-7 pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pb-10 md:grid-cols-[2fr_1fr_1fr_1fr] md:gap-9">
          <div className="col-span-2 md:col-span-1">
            <Logo variant="footer" />
            <p className="mt-4 max-w-[26em] text-[#D9DBE6]">Crochet patterns for toys, clothes and home, as PDF downloads.</p>
            <p className="mt-3 text-[#D9DBE6]">
              Questions?{' '}
              <a href="mailto:patterns@notioncreativeart.com" className="break-all text-white underline underline-offset-4 hover:no-underline">
                patterns@notioncreativeart.com
              </a>
            </p>
          </div>
          <FooterCol title="Explore" links={EXPLORE} />
          <FooterCol title="Here to help" links={HELP} />
          <FooterCol title="Your account" links={ACCOUNT} />
        </div>

        <div className="flex flex-col gap-3 border-t border-[#3A4058] pt-5 text-[1rem] text-[#D9DBE6] md:flex-row md:items-center md:justify-between">
          <span>© {year} Notion Creative Art. All rights reserved.</span>
          <span className="flex flex-wrap items-center gap-x-1">
            <Link href="/privacy" className="inline-flex min-h-11 items-center px-1 hover:text-white md:min-h-0">
              Privacy
            </Link>
            ·
            <Link href="/terms" className="inline-flex min-h-11 items-center px-1 hover:text-white md:min-h-0">
              Terms
            </Link>
            ·
            <Link href="/refund-policy" className="inline-flex min-h-11 items-center px-1 hover:text-white md:min-h-0">
              Refund policy
            </Link>
            ·
            <CookieSettingsButton />
          </span>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <p className="mb-1.5 font-heading text-[1.05rem] text-white">{title}</p>
      <ul>
        {links.map((l) => (
          <li key={l.to}>
            <Link href={l.to} className={LINK}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
