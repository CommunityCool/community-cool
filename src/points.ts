// The points rules, written as plain functions so they can be tested
// automatically (see tests/points.test.ts). All numbers come from rules.ts.

import { levels, rules } from './rules.ts'

export type CheckIn = {
  eventId: string
  at: number // when they checked in (ms)
  extraMin: number // demo-only "skip ahead" minutes
  stay: number // stay-bonus points already counted
  code: boolean // host code bonus already used
  endedAt: number | null // when they checked out (or left the area)
  gps?: boolean // checked in with real GPS (stay is watched)
}

export type LedgerEntry = {
  at: number
  eventId: string
  kind: 'base' | 'stay' | 'code' | 'demo'
  asked: number
  got: number
  // Only on demo "past week" lines, whose made-up events aren't in the event list:
  title?: string
  placeId?: string
  category?: import('./data/categories').CategoryId
  past?: boolean
}

export type PointsState = {
  lifetimePoints: number
  walletPoints: number
  checkins: Record<string, CheckIn>
  ledger: LedgerEntry[]
}

type Ev = { id: string; start: Date; end: Date }

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

export function earnedToday<S extends PointsState>(s: S, now: number) {
  // demo-helper points don't count toward the daily max
  return s.ledger.filter((l) => l.kind !== 'demo' && sameDay(l.at, now)).reduce((t, l) => t + l.got, 0)
}

// Give points, but never past the daily max. Returns the new state and how many were given.
export function award<S extends PointsState>(s: S, eventId: string, kind: LedgerEntry['kind'], asked: number, now: number): [S, number] {
  const room = Math.max(0, rules.dailyMax - earnedToday(s, now))
  const got = Math.max(0, Math.min(asked, room))
  return [
    {
      ...s,
      lifetimePoints: s.lifetimePoints + got,
      walletPoints: s.walletPoints + got,
      ledger: [...s.ledger, { at: now, eventId, kind, asked, got }],
    },
    got,
  ]
}

export type CheckInResult<S> = { ok: true; state: S; got: number } | { ok: false; reason: string }

export function checkIn<S extends PointsState>(s: S, e: Ev, now: number): CheckInResult<S> {
  if (s.checkins[e.id]) return { ok: false, reason: 'You already checked in to this event. One check-in per event.' }
  if (now < e.start.getTime()) return { ok: false, reason: 'Check-in opens when the event starts.' }
  if (now >= e.end.getTime()) return { ok: false, reason: 'This event is over.' }
  const c: CheckIn = { eventId: e.id, at: now, extraMin: 0, stay: 0, code: false, endedAt: null }
  const [next, got] = award({ ...s, checkins: { ...s.checkins, [e.id]: c } }, e.id, 'base', rules.basePoints, now)
  return { ok: true, state: next, got }
}

// Minutes counted toward the stay bonus: stops at check-out and when the event ends.
export function stayMinutes(c: CheckIn, e: Ev, now: number) {
  const stopAt = Math.min(now, c.endedAt ?? Infinity, e.end.getTime())
  const real = Math.max(0, (stopAt - c.at) / 60000)
  const maxPossible = (e.end.getTime() - c.at) / 60000
  return Math.min(real + c.extraMin, maxPossible)
}

export function stayBonusFor(minutes: number) {
  return Math.min(Math.floor(minutes / 15) * rules.bonusPer15Min, rules.maxStayBonus)
}

// Count any new stay bonus earned since last time. Safe to call often.
export function settleStay<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const c = s.checkins[e.id]
  if (!c) return [s, 0]
  const earned = stayBonusFor(stayMinutes(c, e, now))
  if (earned <= c.stay) return [s, 0]
  const withC = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, stay: earned } } }
  return award(withC, e.id, 'stay', earned - c.stay, now)
}

export function hostCodeFor(eventId: string, minute: number) {
  let h = 2166136261
  for (const ch of `${eventId}:${minute}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return String(h % 10000).padStart(4, '0')
}
export const currentMinute = (now: number) => Math.floor(now / 60000)

export function enterHostCode<S extends PointsState>(s: S, e: Ev, code: string, now: number): CheckInResult<S> {
  const c = s.checkins[e.id]
  if (!c) return { ok: false, reason: 'Check in first.' }
  if (c.code) return { ok: false, reason: 'You already got the host code bonus here.' }
  if (c.endedAt !== null || now >= e.end.getTime()) return { ok: false, reason: 'Your check-in has ended.' }
  const m = currentMinute(now)
  // The code changes every minute; the one from the minute before still works.
  if (code !== hostCodeFor(e.id, m) && code !== hostCodeFor(e.id, m - 1))
    return { ok: false, reason: 'That code doesn’t match. Codes change every minute, so check the host’s screen again.' }
  const withC = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, code: true } } }
  const [next, got] = award(withC, e.id, 'code', rules.hostCodeBonus, now)
  return { ok: true, state: next, got }
}

export function checkOut<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const [settled, got] = settleStay(s, e, now)
  const c = settled.checkins[e.id]
  if (!c || c.endedAt !== null) return [settled, got]
  return [{ ...settled, checkins: { ...settled.checkins, [e.id]: { ...c, endedAt: now } } }, got]
}

// Demo only: pretend 15 more minutes have passed.
export function skipAhead<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const c = s.checkins[e.id]
  if (!c || c.endedAt !== null) return [s, 0]
  const withC = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, extraMin: c.extraMin + 15 } } }
  return settleStay(withC, e, now)
}

export function isActive(c: CheckIn, e: Ev, now: number) {
  return c.endedAt === null && now < e.end.getTime()
}

// ---- Levels: based on lifetime points, which never go down ----
export function levelFor(lifetime: number) {
  let i = 0
  while (i + 1 < levels.length && lifetime >= levels[i + 1].minPoints) i++
  const cur = levels[i]
  const next = levels[i + 1] ?? null
  const progress = next ? (lifetime - cur.minPoints) / (next.minPoints - cur.minPoints) : 1
  return { index: i, number: i + 1, name: cur.name, min: cur.minPoints, next, toNext: next ? next.minPoints - lifetime : 0, progress }
}

// Demo only: add points without the daily max (e.g. "a week of activity").
export function demoBoost<S extends PointsState>(s: S, pts: number, now: number): S {
  return {
    ...s,
    lifetimePoints: s.lifetimePoints + pts,
    walletPoints: s.walletPoints + pts,
    ledger: [...s.ledger, { at: now, eventId: 'demo', kind: 'demo', asked: pts, got: pts }],
  }
}
