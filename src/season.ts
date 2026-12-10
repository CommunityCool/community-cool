// Seasons (Phase 2): a season has its own look, badge set, reward track and an end-of-season recap.
// Each season's details live in src/seasons/<name>.ts; this file is the logic for any season.
// Tested in tests/phase2.test.ts.

import { weeklyStreak } from './progress.ts'
import type { LedgerEntry } from './points'
import { winter } from './seasons/winter.ts'

export type SeasonBadgeDef = {
  id: string; name: string; how: string; icon: string; need: number
  measure: 'visits' | 'weekend' | 'places' | 'streak'
}
export type SeasonReward = { step: number; points: number; name: string; detail: string; kind: 'avatar' | 'pickup' }
export type Season = {
  id: string
  name: string // "Winter Season"
  short: string // "Winter" (used in "Your Winter in Sun Prairie")
  startMonth: number // 0 = January
  lengthMonths: number
  icon: string
  look: { a: string; b: string; deep: string; glow: string }
  badges: SeasonBadgeDef[]
  track: SeasonReward[]
}

// The season the app is running now. Swap this line to start the next season.
export const currentSeason: Season = winter

const DAY = 24 * 3600 * 1000
export const RECAP_OPENS_DAYS_BEFORE_END = 7

// The season's dates around `now` (the most recent start on or before now).
export function seasonWindow(s: Season, now: number) {
  const d = new Date(now)
  let y = d.getFullYear()
  if (d.getMonth() < s.startMonth) y-- // e.g. January belongs to the winter that started last December
  const start = new Date(y, s.startMonth, 1)
  const end = new Date(y, s.startMonth + s.lengthMonths, 1) // first moment after the season
  return { start: start.getTime(), end: end.getTime() }
}

export function daysLeft(s: Season, now: number) {
  return Math.max(0, Math.ceil((seasonWindow(s, now).end - now) / DAY))
}

export function recapOpen(s: Season, now: number) {
  const { end } = seasonWindow(s, now)
  return now >= end - RECAP_OPENS_DAYS_BEFORE_END * DAY
}

const inSeason = (t: number, w: { start: number; end: number }) => t >= w.start && t < w.end

// Points earned since the season started (spending in the Store doesn't lower them).
export function seasonPoints(ledger: LedgerEntry[], s: Season, now: number) {
  const w = seasonWindow(s, now)
  return ledger.filter((l) => inSeason(l.at, w)).reduce((t, l) => t + l.got, 0)
}

export function trackStatus(s: Season, points: number) {
  const next = s.track.find((r) => points < r.points) ?? null
  const reached = s.track.filter((r) => points >= r.points)
  const prev = reached.at(-1)?.points ?? 0
  return {
    reached,
    next,
    // progress toward the next step, 0..1
    progress: next ? (points - prev) / (next.points - prev) : 1,
    // for the avatar picker: "winter:1", "winter:2" …
    steps: reached.map((r) => `${s.id}:${r.step}`),
  }
}

type Visit = { at: number; placeId?: string }

export function seasonVisits(ledger: LedgerEntry[], s: Season, now: number, placeOf: (eventId: string) => string | undefined): Visit[] {
  const w = seasonWindow(s, now)
  return ledger.filter((l) => l.kind === 'base' && inSeason(l.at, w)).map((l) => ({ at: l.at, placeId: l.placeId ?? placeOf(l.eventId) }))
}

export function seasonBadges(s: Season, visits: Visit[], now: number) {
  const places = new Set(visits.map((v) => v.placeId).filter(Boolean)).size
  const weekend = visits.filter((v) => [0, 6].includes(new Date(v.at).getDay())).length
  const streak = weeklyStreak(visits.map((v) => v.at), now)
  const have = (m: SeasonBadgeDef['measure']) =>
    m === 'visits' ? visits.length : m === 'weekend' ? weekend : m === 'places' ? places : Math.max(streak.best, streak.count)
  return s.badges.map((b) => {
    const h = Math.min(have(b.measure), b.need)
    return { ...b, have: h, earned: h >= b.need }
  })
}

export type Recap = {
  title: string // "Your Winter in Sun Prairie"
  events: number
  points: number
  badges: number
  minutesOut: number
  places: number
  bestStreak: number
  topStep: SeasonReward | null
}

export function recapFor(s: Season, city: string, ledger: LedgerEntry[], now: number,
  placeOf: (eventId: string) => string | undefined, minutesOut: number): Recap {
  const visits = seasonVisits(ledger, s, now, placeOf)
  const pts = seasonPoints(ledger, s, now)
  return {
    title: `Your ${s.short} in ${city}`,
    events: visits.length,
    points: pts,
    badges: seasonBadges(s, visits, now).filter((b) => b.earned).length,
    minutesOut: Math.round(minutesOut),
    places: new Set(visits.map((v) => v.placeId).filter(Boolean)).size,
    bestStreak: weeklyStreak(visits.map((v) => v.at), now).best,
    topStep: trackStatus(s, pts).reached.at(-1) ?? null,
  }
}

// Minutes out at events: real check-ins (time stayed) plus the demo's sample past visits
// (worked out from their stay bonus: +10 for every 15 minutes).
export function minutesOut(
  checkins: { at: number; minutes: number }[], ledger: LedgerEntry[], from = -Infinity, to = Infinity,
) {
  const real = checkins.filter((c) => c.at >= from && c.at < to).reduce((t, c) => t + c.minutes, 0)
  const past = ledger.filter((l) => l.past && l.kind === 'stay' && l.at >= from && l.at < to).reduce((t, l) => t + (l.asked / 10) * 15, 0)
  return real + past
}
