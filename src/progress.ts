// Weekly streaks, badges and the "past week" demo helper, as plain functions
// so they can be tested automatically (tests/progress.test.ts).

import { rules } from './rules.ts'
import type { CategoryId } from './data/categories'
import type { LedgerEntry, PointsState } from './points'

// ---------- Visits (one per check-in) ----------
export type Visit = { at: number; eventId: string; category?: CategoryId }

// Every check-in writes a "base" line to the points ledger, even on a day the
// daily max was reached, so the ledger is the full list of visits.
export function visitsFrom(ledger: LedgerEntry[], categoryOf: (eventId: string) => CategoryId | undefined): Visit[] {
  return ledger.filter((l) => l.kind === 'base').map((l) => ({ at: l.at, eventId: l.eventId, category: l.category ?? categoryOf(l.eventId) }))
}

// ---------- Weekly streak (weeks run Monday to Sunday) ----------
export function mondayOf(t: number): Date {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}
const addWeeks = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * n)
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`

export type Streak = {
  count: number // weeks in a row with at least one event (still alive if this week isn't done yet)
  thisWeekDone: boolean
  best: number // longest run ever
  weeks: { monday: Date; done: boolean; current: boolean }[] // the last 6 weeks, oldest first
  endsAt: Date // the moment this week ends (Sunday midnight)
}

export function weeklyStreak(times: number[], now: number): Streak {
  const done = new Set(times.map((t) => key(mondayOf(t))))
  const thisMonday = mondayOf(now)
  const thisWeekDone = done.has(key(thisMonday))
  let count = 0
  for (let w = thisWeekDone ? thisMonday : addWeeks(thisMonday, -1); done.has(key(w)); w = addWeeks(w, -1)) count++

  let best = 0
  const mondays = [...new Set(times.map((t) => mondayOf(t).getTime()))].sort((a, b) => a - b)
  let run = 0
  mondays.forEach((m, i) => {
    run = i > 0 && key(addWeeks(new Date(mondays[i - 1]), 1)) === key(new Date(m)) ? run + 1 : 1
    best = Math.max(best, run)
  })

  const weeks = Array.from({ length: 6 }, (_, i) => {
    const monday = addWeeks(thisMonday, i - 5)
    return { monday, done: done.has(key(monday)), current: i === 5 }
  })
  return { count, thisWeekDone, best, weeks, endsAt: addWeeks(thisMonday, 1) }
}

// ---------- Badges ----------
export type BadgeId = 'first' | 'code' | 'explorer' | 'streak3' | 'stayer' | 'prize'
export type Badge = { id: BadgeId; name: string; how: string; have: number; need: number; earned: boolean }

export function badgesFor(s: PointsState & { redemptions: { at: number }[] }, visits: Visit[], streak: Streak): Badge[] {
  const cats = new Set(visits.map((v) => v.category).filter(Boolean)).size
  const codes = s.ledger.filter((l) => l.kind === 'code').length
  const stayBy: Record<string, number> = {}
  for (const l of s.ledger) if (l.kind === 'stay') stayBy[l.eventId + (l.title ?? '')] = (stayBy[l.eventId + (l.title ?? '')] ?? 0) + l.asked
  const fullStay = Object.values(stayBy).some((n) => n >= rules.maxStayBonus)
  const list: Omit<Badge, 'earned'>[] = [
    { id: 'first', name: 'First check-in', how: 'Check in at any event', have: Math.min(visits.length, 1), need: 1 },
    { id: 'code', name: 'Code cracker', how: 'Enter a host’s code', have: Math.min(codes, 1), need: 1 },
    { id: 'explorer', name: 'Explorer', how: 'Try 3 different kinds of events', have: Math.min(cats, 3), need: 3 },
    { id: 'streak3', name: 'On a roll', how: 'Go to an event 3 weeks in a row', have: Math.min(Math.max(streak.best, streak.count), 3), need: 3 },
    { id: 'stayer', name: 'Stayed till the end', how: `Earn the full +${rules.maxStayBonus} stay bonus`, have: fullStay ? 1 : 0, need: 1 },
    { id: 'prize', name: 'First prize', how: 'Redeem a prize in the Store', have: Math.min(s.redemptions.length, 1), need: 1 },
  ]
  return list.map((b) => ({ ...b, earned: b.have >= b.need }))
}

// ---------- Demo helper: add a past week of activity ----------
// Adds three made-up visits (350 points) in the week before the earliest week
// that already has activity, so pressing it again builds a longer streak.
// These points skip the daily max (they're in the past) and are marked as demo.
export type PastVisit = { title: string; placeId: string; category: CategoryId; base: number; stay: number; code: number }
export const pastWeekVisits: PastVisit[] = [
  { title: 'Open Gym: Hoops Night', placeId: 'east-high', category: 'open-gym', base: 50, stay: 60, code: 25 },
  { title: 'Teen Sticker Design Lab', placeId: 'library', category: 'library', base: 50, stay: 50, code: 0 },
  { title: 'Sheehan Park Trail Walk', placeId: 'sheehan', category: 'park', base: 50, stay: 40, code: 25 },
]
export const PAST_WEEK_POINTS = pastWeekVisits.reduce((t, v) => t + v.base + v.stay + v.code, 0)

export function addPastWeek<S extends PointsState>(s: S, now: number): S {
  const times = s.ledger.filter((l) => l.kind === 'base').map((l) => l.at)
  const earliest = mondayOf(Math.min(now, ...times))
  const monday = addWeeks(earliest, -1)
  const days = [1, 3, 5] // Tue, Thu, Sat of that week
  const lines: LedgerEntry[] = []
  pastWeekVisits.forEach((v, i) => {
    const at = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + days[i], 16, 0).getTime()
    const base = { eventId: 'past', title: v.title, placeId: v.placeId, category: v.category, past: true }
    lines.push({ ...base, at, kind: 'base', asked: v.base, got: v.base })
    if (v.stay) lines.push({ ...base, at: at + 90 * 60000, kind: 'stay', asked: v.stay, got: v.stay })
    if (v.code) lines.push({ ...base, at: at + 20 * 60000, kind: 'code', asked: v.code, got: v.code })
  })
  lines.sort((a, b) => a.at - b.at)
  return {
    ...s,
    lifetimePoints: s.lifetimePoints + PAST_WEEK_POINTS,
    walletPoints: s.walletPoints + PAST_WEEK_POINTS,
    ledger: [...lines, ...s.ledger], // older lines first
  }
}
