// The sponsor view's monthly numbers (owner, Dec 17 2026). FAKE sample numbers for the made-up shop
// "Prairie Scoops", made the same way every time for a given month. Tested in tests/sponsor.test.ts.
// Totals only: no kid names or photos, and any number under 5 shows as "Under 5" (so nobody can be singled out).

export const SPONSOR = 'Prairie Scoops'
export const STOCK_START = 25 // "Free single scoop" stock in the Store at the start of the demo

export const under5 = (n: number) => (n < 5 ? 'Under 5' : Math.round(n).toLocaleString('en-US'))

export type MonthStats = {
  month: Date // first day of the month
  partial: boolean // this month (so far)
  kids: number // kids reached (saw a sponsored event or prize)
  kidsPrev: number // the month before, for the change
  cameIn: number // prizes redeemed at the counter
  withParent: number // of those, how many came with a parent
  freeItems: number // free items given at sponsored events
  events: number // events sponsored
  logoViews: number // times the logo was seen (event pages, Store)
  middle: number // share of kids reached in middle school (0–1); the rest are high school
}

const seed = (y: number, m: number, k: number) => {
  let h = 2166136261 ^ (y * 12 + m) ^ (k * 7919)
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
  return (h % 1000) / 1000 // 0–1
}

function full(y: number, m: number) {
  const r = (k: number, lo: number, hi: number) => Math.round(lo + seed(y, m, k) * (hi - lo))
  const events = r(1, 3, 6)
  const freeItems = events * r(2, 14, 24)
  const cameIn = r(3, 22, 48)
  return { kids: r(4, 260, 420), cameIn, withParent: Math.round(cameIn * (0.25 + seed(y, m, 5) * 0.2)), freeItems, events, logoViews: r(6, 2600, 4800), middle: 0.4 + seed(y, m, 7) * 0.2 }
}

// offset 0 = this month (so far), 1 = last month, ...
export function monthStats(offset: number, now: Date, scansThisDemo = 0): MonthStats {
  const first = new Date(now.getFullYear(), now.getMonth() - offset, 1)
  const y = first.getFullYear(), m = first.getMonth()
  const prevFirst = new Date(y, m - 1, 1)
  const f = full(y, m)
  const prev = full(prevFirst.getFullYear(), prevFirst.getMonth())
  // the demo's current month is a growing one (a sponsor pitch shouldn't open on a drop)
  if (offset === 0) f.kids = Math.max(f.kids, Math.round(prev.kids * 1.12))
  if (offset > 0) return { month: first, partial: false, ...f, kidsPrev: prev.kids }
  const daysIn = new Date(y, m + 1, 0).getDate()
  const share = now.getDate() / daysIn
  const part = (n: number) => Math.round(n * share)
  const cameIn = part(f.cameIn) + scansThisDemo
  return {
    month: first, partial: true, kids: part(f.kids), kidsPrev: prev.kids, cameIn, withParent: Math.min(cameIn, part(f.withParent)),
    freeItems: part(f.freeItems), events: Math.max(1, part(f.events)), logoViews: part(f.logoViews), middle: f.middle,
  }
}

// "Change vs last month", as a whole percent (this month is compared at the same point of last month).
export function change(s: MonthStats, now: Date) {
  const base = s.partial ? s.kidsPrev * (now.getDate() / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()) : s.kidsPrev
  return base ? Math.round(((s.kids - base) / base) * 100) : 0
}

// Prize stock left, and roughly how long it lasts at this month's pace.
export function stockLeft(added: number, scans: number) {
  return Math.max(0, STOCK_START + added - scans)
}
export function lastsAbout(stock: number, cameInSoFar: number, dayOfMonth: number) {
  const perWeek = (cameInSoFar / Math.max(1, dayOfMonth)) * 7
  if (stock === 0) return 'Out of stock'
  if (perWeek <= 0) return 'lasts a while'
  const weeks = stock / perWeek
  return weeks < 1 ? 'lasts under a week' : weeks < 1.5 ? 'lasts about 1 week' : `lasts about ${Math.round(weeks)} weeks`
}
