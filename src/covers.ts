// Designed event covers (no photos). Each kind of event gets its own
// design language (not just a different color). Pure functions, tested in tests/covers.test.ts.

import type { CategoryId } from './data/categories'
import { fitsKind } from './activities.ts'
import { wall } from './tz.ts'
import { t } from './i18n.ts'

export type CoverStyle =
  | 'scoreboard' // school games: "CARDINALS vs VERONA · 7:15 · HOME"
  | 'dropin' // open gym: casual "DROP IN · all skill levels"
  | 'league' // other sports & fitness: varsity stripes, big number
  | 'blueprint' // workshops & classes: technical drawing
  | 'riso' // art: two-ink risograph print
  | 'editorial' // library: book-cover serif
  | 'topo' // parks: trail-map contour lines
  | 'gig' // parades & festivals: gig poster
  | 'modern' // museum: Swiss modernist shapes
  | 'plain' // kind + activity that don't fit (or "Other"): the category color, the title and the time

export type Game = { team: 'east' | 'west'; vs: string; home: boolean; sport: string }

export const coverStyles: { id: CoverStyle; label: string }[] = [
  { id: 'scoreboard', label: 'Scoreboard' },
  { id: 'dropin', label: 'Drop-in' },
  { id: 'league', label: 'Athletic' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'riso', label: 'Print' },
  { id: 'editorial', label: 'Book cover' },
  { id: 'topo', label: 'Trail map' },
  { id: 'gig', label: 'Gig poster' },
  { id: 'modern', label: 'Modern' },
  { id: 'plain', label: 'Plain' },
]

const byCategory: Record<CategoryId, CoverStyle> = {
  sports: 'league', 'open-gym': 'dropin', workshop: 'blueprint', art: 'riso',
  library: 'editorial', park: 'topo', parade: 'gig', museum: 'modern', other: 'plain',
}

// The kind of event picks the poster style, as long as the activity fits that kind; if it doesn't
// (e.g. open gym + clay, or a typed "Other"), the plain cover (owner, Dec 17 2026).
export function coverStyleFor(e: { category: CategoryId; scene?: string; game?: Game; cover?: CoverStyle }): CoverStyle {
  if (e.cover) return e.cover
  if (e.game) return 'scoreboard'
  if (!fitsKind(e.category, e.scene)) return 'plain'
  return byCategory[e.category]
}

// The short name printed on a cover: "Open Gym: Hoops Night" → "Hoops Night"
export function shortTitle(title: string): string {
  return title
    .replace(/^(Middle School )?Open Gym:\s*/i, '')
    .replace(/^Teen (Night at Explore:\s*)?/i, '')
    .replace(/^(Cardinals|Wolves)\s+/i, '')
    .replace(/:\s*Home Game$/i, '')
    .replace(/\s+Workshop$/i, '')
    .replace(/^Teen Helpers:\s*/i, '')
    .trim()
}

// Same event → same variation, so covers don't change between visits.
export function variant(id: string, n: number): number {
  let h = 2166136261
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return h % n
}

// Font size (in % of the cover's width) so the title fits: no word wider than the space,
// and all wrapped lines within the height budget (also in % of width).
// charWidth = average letter width for that style's font (wide fonts ≈ 0.8, condensed ≈ 0.5).
export function fitSize(text: string, opts: { width?: number; charWidth?: number; maxHeight?: number; lineHeight?: number; max?: number } = {}): number {
  const { width = 86, charWidth = 0.6, maxHeight = 30, lineHeight = 0.95, max = 40 } = opts
  const words = text.split(/\s+/).filter(Boolean)
  for (let f = max; f > 4; f -= 0.5) {
    const perLine = width / (f * charWidth) // letters that fit on one line
    if (Math.max(...words.map((w) => w.length)) > perLine) continue
    let lines = 1
    let used = 0
    for (const w of words) {
      const need = used ? used + 1 + w.length : w.length
      if (need > perLine) { lines++; used = w.length } else used = need
    }
    if (lines * f * lineHeight <= maxHeight) return f
  }
  return 4
}

export function clock(d: Date): { time: string; ampm: string } {
  const { h, mi } = wall(d) // Sun Prairie time
  return { time: `${h % 12 || 12}:${String(mi).padStart(2, '0')}`, ampm: h < 12 ? 'AM' : 'PM' }
}

// One or two words saying what the event actually is, for small square tiles (owner asked: no
// single letters). Comes from the event's activity; a few title words are more exact.
// In Español the dictionary words are translated (t); a word taken from the title stays as written.
const tileWords: Record<string, string> = {
  basketball: 'BASKETBALL', volleyball: 'VOLLEYBALL', soccer: 'SOCCER', futsal: 'FUTSAL', pickleball: 'PICKLEBALL', kickball: 'KICKBALL',
  stickers: 'STICKERS', controller: 'GAMING', books: 'READING', 'books-pizza': 'BOOK CLUB',
  code: 'CODING', robot: 'ROBOTICS', trail: 'TRAILS', running: 'RUNNING', clay: 'CLAY',
  paint: 'PAINTING', comics: 'COMICS', 'first-aid': 'FIRST AID', cooking: 'COOKING',
  gears: 'HANDS-ON', parade: 'PARADE', blocks: 'BUILD',
}
const titleWords: [RegExp, string][] = [
  [/futsal/i, 'FUTSAL'], [/science/i, 'SCIENCE'], [/cookie/i, 'COOKIES'], [/scavenger/i, 'SCAVENGER HUNT'],
  [/mural/i, 'MURALS'], [/zine/i, 'ZINES'], [/babysit/i, 'FIRST AID'], [/\bread/i, 'READING'],
]
export function tileWord(e: { title: string; scene?: string }): string {
  for (const [re, w] of titleWords) if (re.test(e.title)) return t(w)
  return (e.scene && tileWords[e.scene] && t(tileWords[e.scene])) || shortTitle(e.title).split(/\s+/)[0].toUpperCase()
}
