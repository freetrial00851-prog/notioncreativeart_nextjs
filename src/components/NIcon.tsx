const PATHS = {
  search: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0m16 9-4-4',
  heart: 'M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2.3A4.3 4.3 0 0 1 20 9c0 6-8 11-8 11Z',
  bag: 'M5 8h14l-1 12H6L5 8Zm4 0a3 3 0 0 1 6 0',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'm6 6 12 12M18 6 6 18',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  page: 'M7 3h7l4 4v14H7V3Zm3 9h5m-5 4h5',
  user: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-5 4-7 8-7s7 2 8 7',
  right: 'm9 5 7 7-7 7',
  back: 'M4 10h11a5 5 0 0 1 0 10H9M4 10l4-4m-4 4 4 4',
  down: 'm6 9 6 6 6-6',
  hook: 'M5 20 17 8M15 4c3-1 5 1 4 4l-3 1-2-2 1-3Z',
  level: 'M5 20v-5m7 5V9m7 11V4',
} as const

export type NIconName = keyof typeof PATHS

/** Line icon of the storefront design. Decorative: the text next to it carries the meaning. */
export function NIcon({ name, className = '' }: { name: NIconName; className?: string }) {
  return (
    <svg className={`n-ic ${className}`} viewBox="0 0 24 24" aria-hidden focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}

/** Skill level as one, two or three bars. Always shown with the level written next to it. */
export function LevelBars({ level }: { level: string | null | undefined }) {
  const n = level === 'advanced' ? 3 : level === 'intermediate' ? 2 : 1
  return (
    <span className="n-dots" aria-hidden>
      {[1, 2, 3].map((i) => (
        <i key={i} className={i <= n ? 'n-on' : undefined} />
      ))}
    </span>
  )
}
