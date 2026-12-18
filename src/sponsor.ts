// The sponsor view's monthly numbers (owner, Dec 17 2026). FAKE sample numbers for the made-up shop
// "Prairie Scoops", made the same way every time for a given month. Tested in tests/sponsor.test.ts.
// No kid names or photos, and a count of 1–4 kids shows as "Fewer than 5" (so nobody can be singled out); 0 stays 0.

import { wall, zoned } from './tz.ts'
import { getLang, t, tn } from './i18n.ts'

export const SPONSOR = 'Prairie Scoops'
// The month Prairie Scoops joined (sample). The month picker and the All time graph start here.
export const JOINED = { y: 2026, mo: 6 } // July 2026 (mo: 0–11)

// "Fewer than 5" is only for counts of 1–4 kids (owner, Dec 18 2026: "Under 5" read like an age), so nobody can be
// singled out; 0 shows as 0. Counts of events, items and logo views are shown exactly.
export const fewer5 = (n: number) => (n >= 1 && n < 5 ? t('Fewer than 5') : exact(n))
export const SMALL_NOTE = 'No kid names or photos · counts of 1–4 kids show as “Fewer than 5”' // English key: show with t(SMALL_NOTE)
export const exact = (n: number) => Math.round(n).toLocaleString('en-US')

export type MonthStats = {
  month: Date // first day of the month (Sun Prairie time)
  partial: boolean // this month (so far)
  kids: number // kids reached (saw a sponsored event or prize)
  kidsPrev: number // the month before, for the change
  cameIn: number // kids who came into the shop (each kid counted once a month)
  withParent: number // of those, how many came with a parent
  visits: number // every visit, repeat visits included
  freeItems: number // free items given at sponsored events
  events: number // events sponsored
  logoViews: number // times kids and parents saw the logo (event pages, Store)
  reach: { elementary: number; middle: number; high: number } // shares of kids reached (0–1, adds up to 1)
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
  const elementary = 0.1 + seed(y, m, 8) * 0.1
  const middle = 0.35 + seed(y, m, 7) * 0.15
  return {
    kids: r(4, 260, 420), cameIn, withParent: Math.round(cameIn * (0.25 + seed(y, m, 5) * 0.2)), visits: Math.round(cameIn * (1.2 + seed(y, m, 9) * 0.3)),
    freeItems, events, logoViews: r(6, 2600, 4800), reach: { elementary, middle, high: 1 - elementary - middle },
  }
}

// How many months back the picker can go (to the month the sponsor joined).
export function monthsSinceJoined(now: Date) {
  const w = wall(now)
  return Math.max(0, (w.y - JOINED.y) * 12 + w.mo - JOINED.mo)
}
const daysIn = (y: number, m: number) => wall(zoned(y, m + 1, 0, 12)).d

// offset 0 = this month (so far), 1 = last month, ...
export function monthStats(offset: number, now: Date, scansThisDemo = 0): MonthStats {
  const w = wall(now)
  const first = zoned(w.y, w.mo - offset, 1)
  const fw = wall(first)
  const y = fw.y, m = fw.mo
  const pw = wall(zoned(y, m - 1, 1))
  const f = full(y, m)
  const prev = full(pw.y, pw.mo)
  // the demo's current month is a growing one (a sponsor pitch shouldn't open on a drop)
  if (offset === 0) f.kids = Math.max(f.kids, Math.round(prev.kids * 1.12))
  if (offset > 0) return { month: first, partial: false, ...f, kidsPrev: prev.kids }
  const share = w.d / daysIn(y, m)
  const part = (n: number) => Math.round(n * share)
  const cameIn = part(f.cameIn) + scansThisDemo // each code scanned in the demo is a different sample kid
  return {
    month: first, partial: true, kids: part(f.kids), kidsPrev: prev.kids, cameIn, withParent: Math.min(cameIn, part(f.withParent)),
    visits: part(f.visits) + scansThisDemo, freeItems: part(f.freeItems), events: Math.max(1, part(f.events)), logoViews: part(f.logoViews), reach: f.reach,
  }
}

// Every month since the sponsor joined, oldest first (the All time graph).
export function allMonths(now: Date, scansThisDemo = 0): MonthStats[] {
  const n = monthsSinceJoined(now)
  return Array.from({ length: n + 1 }, (_, i) => monthStats(n - i, now, scansThisDemo))
}
export type TrendKey = 'kids' | 'cameIn' | 'freeItems' | 'visits' | 'logoViews'
export const trendStats: { id: TrendKey; label: string; kidCount: boolean }[] = [
  { id: 'kids', label: 'Kids reached', kidCount: true },
  { id: 'cameIn', label: 'Came into your shop', kidCount: true },
  { id: 'freeItems', label: 'Free items given', kidCount: false },
  { id: 'visits', label: 'Visits', kidCount: false },
  { id: 'logoViews', label: 'Logo seen', kidCount: false },
]
export const showStat = (k: TrendKey, n: number) => (trendStats.find((t) => t.id === k)!.kidCount ? fewer5(n) : exact(n))

// "Change vs last month", as a whole percent (this month is compared at the same point of last month).
export function change(s: MonthStats, now: Date) {
  const w = wall(now)
  const base = s.partial ? s.kidsPrev * (w.d / daysIn(w.y, w.mo)) : s.kidsPrev
  return base ? Math.round(((s.kids - base) / base) * 100) : 0
}

// ---------- My shop (owner, Dec 18 2026) ----------
// The shop card: kids see this on the shop's prizes, so they know where and when to pick up. (Made-up shop and address.)
export type ShopInfo = { name: string; address: string; hours: string }
export const startingShop: ShopInfo = { name: SPONSOR, address: '123 Main St, Sun Prairie', hours: 'Mon–Sat 12–9 PM · Sun 12–6 PM' }
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

// Prizes the shop offers: for events it sponsors (every kid who checks in gets one), or in the Store for points.
// "scoop" is the Store prize's id (src/data/prizes.ts); its Store stock comes from here.
export type ShopPrize = { id: string; name: string; use: 'events' | 'store'; points?: number; left: number }
export const startingShopPrizes: ShopPrize[] = [
  { id: 'event-scoop', name: 'Free single scoop', use: 'events', left: 25 },
  { id: 'scoop', name: 'Kids’ sundae', use: 'store', points: 300, left: 8 },
]
// How many are left: Store prizes count what kids already redeemed in the Store.
export const prizeLeft = (p: ShopPrize, redeemed: number) => Math.max(0, p.left - (p.use === 'store' ? redeemed : 0))
export const prizeWhere = (p: ShopPrize) => (p.use === 'events' ? t('For events you sponsor') : t('In the Store · {n} points', { n: p.points ?? 0 }))

// "30 scoops set aside": the prize count of an event, in short words
export function setAside(item: string, count: number) {
  if (getLang() === 'es') return tn(count, '{n} prize set aside', '{n} prizes set aside')
  const word = item.trim().split(/\s+/).pop() ?? 'prize'
  return `${count} ${count === 1 ? word : word.endsWith('s') ? word : word + 's'} set aside`
}

// Roughly how long prize stock lasts at this month's pace.
export function lastsAbout(stock: number, cameInSoFar: number, dayOfMonth: number) {
  const perWeek = (cameInSoFar / Math.max(1, dayOfMonth)) * 7
  if (stock === 0) return t('Out of stock')
  if (perWeek <= 0) return t('lasts a while')
  const weeks = stock / perWeek
  return weeks < 1 ? t('lasts under a week') : weeks < 1.5 ? t('lasts about 1 week') : t('lasts about {n} weeks', { n: Math.round(weeks) })
}
