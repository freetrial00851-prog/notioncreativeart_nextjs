type Row = { id: string; category_id?: string | null; created_at: string }
type Cat = { id: string; slug: string; parent_id?: string | null }

/**
 * Default order of /shop: three toys, then one pattern from another category (each category in turn), newest first
 * inside every group. The order depends only on the rows, and mixing the first N results again gives the same N,
 * so the server-rendered first page and the full list in the browser agree.
 */
export function mixOrder<T extends Row>(rows: T[], categories: Cat[]): T[] {
  const byId = new Map(categories.map((c) => [c.id, c]))
  const groupOf = (r: T) => {
    const own = r.category_id ? byId.get(r.category_id) : undefined
    const root = own?.parent_id ? byId.get(own.parent_id) ?? own : own
    return root?.slug ?? ''
  }
  const newest = [...rows].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime() || (a.id < b.id ? -1 : 1),
  )
  const toys: T[] = []
  const others = new Map<string, T[]>()
  for (const r of newest) {
    const group = groupOf(r)
    if (group === 'amigurumi') toys.push(r)
    else others.set(group, [...(others.get(group) ?? []), r])
  }
  const names = [...others.keys()].sort()
  // Fixed positions in one shared list of categories, so a shorter list takes its turns in the same order.
  const queues = names.map((n) => others.get(n) as T[])
  const rest: T[] = []
  for (let round = 0; queues.some((q) => q.length > round); round++) {
    for (const q of queues) if (q.length > round) rest.push(q[round])
  }
  const out: T[] = []
  let t = 0
  let o = 0
  while (t < toys.length || o < rest.length) {
    for (let i = 0; i < 3 && t < toys.length; i++) out.push(toys[t++])
    if (o < rest.length) out.push(rest[o++])
  }
  return out
}
