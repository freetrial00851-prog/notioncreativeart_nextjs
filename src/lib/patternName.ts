/** Two listings whose titles start with the same word: the fuller names tell their cards apart. */
const OWN_NAMES: [start: string, name: string][] = [
  ['Hedgehog Amigurumi Crochet Pattern, Hugsy Looped Spines', 'Looped Hedgehog'],
  ['Hedgehog Crochet Pattern, Harper Variegated', 'Colourful Hedgehog'],
]

/** Short display name for a listing: "Free Baby Lion Crochet Pattern, Amigurumi with Full Mane" becomes "Baby Lion". */
export function patternName(title: string): string {
  const own = OWN_NAMES.find(([start]) => title.startsWith(start))
  if (own) return own[1]
  const first = title.split(/,|\s[|–-]\s/)[0]
  const name = first
    .replace(/^free\s+/i, '')
    .replace(/\b(?:amigurumi|crochet|pattern|pdf)\b/gi, ' ')
    .replace(/\bfor beginners\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return name || title
}

/** What is left of the title after the short name, so a page heading can show both and lose no words. */
export function patternNameRest(title: string): string {
  const name = patternName(title)
  return title.startsWith(name) ? title.slice(name.length).replace(/^[\s,|–-]+/, '') : title
}
