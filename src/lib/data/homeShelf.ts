import { unstable_cache } from 'next/cache'
import { createStaticClient } from '@/lib/supabase/static'
import { patternName } from '@/lib/patternName'
import type { Product } from '@/lib/types'

/** Only what a product card draws: the home page carries about 40 cards, so long text stays out of its HTML. */
const CARD_COLUMNS =
  'id,slug,title,skill_level,price,compare_at_price,category_id,images,image_alts,card_badge,sold_out,is_bundle,pdf_pages,created_at,featured'

export type HomeShelf = { id: string; label: string; items: Product[] }
export type HomeCategory = { slug: string; name: string; count: number; image: string }
export type HomeData = {
  total: number
  freeTotal: number
  hero: Product | null
  shelves: HomeShelf[]
  categories: HomeCategory[]
  studioImage: string | null
}

/** Hand-picked patterns, by short name. One that is taken offline drops out, and the newest patterns fill the gap. */
const HERO = 'Sailor Hat Seagull'
const PICKS = [
  'Chenille Bunny Dress',
  'Jointed Sitting Cat',
  'Plush Koala',
  'Mermaid Cat',
  'Dachshund Puppy',
  'Plush Sea Turtle',
  'Giraffe with Scarf',
  'Flower Granny Square Bag',
]
/** Patterns that are never featured on the home page. */
const NOT_FEATURED =
  /Turtle Backpack|^Teddy Bear Dress|Fox Keychain|with Sunflower|Colorful Kitten|Teddy Bear Hoodie|Baby Bear Dress|Plush Hippo|^Little Hen|Mini Mouse/i
const CATEGORY_PHOTOS: [slug: string, name: string, photoOf: string][] = [
  ['amigurumi', 'Amigurumi', 'Realistic Rabbit'],
  ['wearables', 'Wearables', 'Scalloped Top'],
  ['accessories', 'Accessories', 'Flower Granny Square Bag'],
  ['baby-kids', 'Baby and kids', 'Gosling Comforter'],
  ['home-decor', 'Home and decor', 'Tulip Flower'],
]
const PER_SHELF = 8

async function load(): Promise<HomeData> {
  const supabase = createStaticClient()
  const [{ data: rows, error }, { data: cats }] = await Promise.all([
    supabase.from('products').select(CARD_COLUMNS).eq('active', true).is('deleted_at', null).order('created_at', { ascending: false }),
    supabase.from('categories').select('id,slug,parent_id'),
  ])
  // Throwing keeps an empty answer out of the cache: the last good page stays up instead.
  if (error) throw new Error(error.message)
  const all = (rows ?? []) as unknown as Product[]
  // A card shows one photo, so the other photos of each pattern stay out of the page too.
  const slim = (p: Product): Product => ({ ...p, images: p.images?.slice(0, 1) ?? [], image_alts: p.image_alts?.slice(0, 1) ?? null })
  const byName = (name: string) => all.find((p) => patternName(p.title) === name && p.images?.length)
  const ids = (slug: string) => {
    const c = cats?.find((x) => x.slug === slug)
    return new Set(c ? [c.id, ...(cats ?? []).filter((x) => x.parent_id === c.id).map((x) => x.id)] : [])
  }
  const inCategory = (slug: string) => {
    const set = ids(slug)
    return all.filter((p) => p.category_id && set.has(p.category_id))
  }
  const show = all.filter((p) => p.images?.length && !NOT_FEATURED.test(patternName(p.title)))
  const has = (words: string) => (p: Product) => new RegExp(`\\b(?:${words})s?\\b`, 'i').test(p.title)
  const wearable = ids('wearables')

  const picks = PICKS.map(byName).filter((p): p is Product => !!p)
  for (const p of show) if (picks.length < PER_SHELF && !picks.includes(p)) picks.push(p)

  const shelves: HomeShelf[] = [
    { id: 'picks', label: 'Our picks', items: picks },
    { id: 'new', label: 'New', items: show },
    { id: 'keychains', label: 'Keychains', items: show.filter(has('keychain|charm')) },
    {
      id: 'dressed',
      label: 'Dressed toys',
      items: show.filter((p) => !(p.category_id && wearable.has(p.category_id)) && has('dress|sweater|overall|sundress|skirt|swimsuit|scarf')(p)),
    },
    { id: 'clothes', label: 'Clothes for you', items: inCategory('wearables').filter((p) => p.images?.length) },
  ]
    .map((s) => ({ ...s, items: s.items.slice(0, PER_SHELF).map(slim) }))
    .filter((s) => s.items.length > 0)

  const hero = byName(HERO) ?? show[0] ?? null
  return {
    total: all.length,
    freeTotal: all.filter((p) => Number(p.price) === 0).length,
    hero: hero ? slim(hero) : null,
    shelves,
    categories: CATEGORY_PHOTOS.flatMap(([slug, name, photoOf]) => {
      const list = inCategory(slug)
      const image = byName(photoOf)?.images[0] ?? list.find((p) => p.images?.length)?.images[0]
      return list.length && image ? [{ slug, name, count: list.length, image }] : []
    }),
    studioImage: byName('Little Owl')?.images[0] ?? null,
  }
}

export const getHomeData = unstable_cache(load, ['home-shelf-v1'], { revalidate: 600, tags: ['products'] })
