// The points rules, written as plain functions so they can be tested
// automatically (see tests/points.test.ts). All numbers come from rules.ts.

import { levels, rules } from './rules.ts'
import { t } from './i18n.ts'

export type CheckIn = {
  eventId: string
  at: number // when they checked in (ms)
  extraMin: number // demo-only "skip ahead" minutes
  stay: number // stay-bonus points already counted
  code: boolean // host code bonus already used
  endedAt: number | null // when they checked out (tap or event end)
  endReason?: EndReason // why the check-in ended
  // No drive-by points: check-in points wait here until the kid has been there lockInMinutes.
  // null = still waiting; a time = locked in then. (Missing on older saved check-ins = already locked.)
  lockedAt?: number | null
  pending?: { kind: LedgerEntry['kind']; asked: number }[]
  // The event's end time, saved when the check-in starts. Everything (stay bonus, auto check-out) uses this,
  // so a check-in can't keep running if the event's listed times change later (sample events shift with the clock).
  endsAt?: number
  gps?: boolean // checked in with real GPS (location checked once, at check-in)
  viaCode?: boolean // location was off, so the host code confirmed they're there
  // Checked out and back in while the event was live, after the points had locked in: minutes stayed before.
  // The stay bonus keeps counting from there (still max +60 per event).
  priorMin?: number
}

// How a check-in ends: automatically when the event ends, or the optional Check out button.
// (No location tracking after check-in, so there is no "left the area".)
export type EndReason = 'manual' | 'ended'

export type LedgerEntry = {
  at: number
  eventId: string
  kind: 'base' | 'stay' | 'code' | 'follow' | 'demo'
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

// When a check-in ends at the latest: its saved end time (older saves: the event's end).
export const endOf = (c: CheckIn, e: Ev) => c.endsAt ?? e.end.getTime()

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

// `going`: the kid tapped "I'm going" earlier, so they get the follow-through bonus.
// (Saying "I'm going" and not coming costs nothing.) Points are pending until lock-in (see lockIn).
export function checkIn<S extends PointsState>(s: S, e: Ev, now: number, opts: { going?: boolean } = {}): CheckInResult<S> {
  const old = s.checkins[e.id]
  if (old && old.endedAt === null) return { ok: false, reason: t('You already checked in to this event. One check-in per event.') }
  if (now < e.start.getTime()) return { ok: false, reason: t('Check-in opens when the event starts.') }
  if (now >= e.end.getTime()) return { ok: false, reason: t('This event is over.') }
  // Checking back in after a check-out, while the event is still on.
  if (old && isLocked(old)) {
    // Points already locked in: they stay, and are never given again. The stay bonus continues from here.
    const priorMin = stayMinutes(old, e, old.endedAt!) // already includes any earlier visits
    const c: CheckIn = { ...old, at: now, endsAt: e.end.getTime(), extraMin: 0, priorMin, endedAt: null, endReason: undefined, pending: [] }
    return { ok: true, state: { ...s, checkins: { ...s.checkins, [e.id]: c } }, got: 0 }
  }
  // Not locked yet (or a first check-in): the 10-minute timer starts from 0.
  const pending: CheckIn['pending'] = [{ kind: 'base', asked: rules.basePoints }]
  if (opts.going) pending.push({ kind: 'follow', asked: rules.followThroughBonus })
  const c: CheckIn = { eventId: e.id, at: now, endsAt: e.end.getTime(), extraMin: 0, stay: 0, code: false, endedAt: null, lockedAt: null, pending }
  return { ok: true, state: { ...s, checkins: { ...s.checkins, [e.id]: c } }, got: 0 }
}

export const isLocked = (c: CheckIn) => c.lockedAt !== null // undefined (older saves) counts as locked
export const pendingPoints = (c: CheckIn) => (c.pending ?? []).reduce((t, p) => t + p.asked, 0)

// Minutes until the check-in points lock in (0 when locked).
export function lockInLeft(c: CheckIn, e: Ev, now: number) {
  return isLocked(c) ? 0 : Math.max(0, rules.lockInMinutes - stayMinutes(c, e, now))
}

// Once the kid has stayed lockInMinutes, give the pending points (daily max applies then).
// Checking out (or the event ending) before that means no points.
export function lockIn<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const c = s.checkins[e.id]
  if (!c || isLocked(c) || stayMinutes(c, e, now) < rules.lockInMinutes) return [s, 0]
  const at = Math.min(now, c.endedAt ?? Infinity, endOf(c, e))
  let next: S = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, lockedAt: at, pending: [] } } }
  let got = 0
  for (const p of c.pending ?? []) {
    const [n, g] = award(next, e.id, p.kind, p.asked, at)
    next = n
    got += g
  }
  return [next, got]
}

const codeMatches = (e: Ev, code: string, now: number) =>
  code === hostCodeFor(e.id, currentMinute(now)) || code === hostCodeFor(e.id, currentMinute(now) - 1)

// Backup when location is off or denied: the host's code proves you're there.
// Gives the check-in (+ follow-through) and the host code bonus, like any other check-in with a code.
export function checkInWithCode<S extends PointsState>(s: S, e: Ev, code: string, now: number, opts: { going?: boolean } = {}): CheckInResult<S> {
  const old = s.checkins[e.id]
  if ((!old || old.endedAt !== null) && now >= e.start.getTime() && now < e.end.getTime() && !codeMatches(e, code, now))
    return { ok: false, reason: t('That code doesn’t match. Codes change every minute, so check the host’s screen again.') }
  const r = checkIn(s, e, now, opts)
  if (!r.ok) return r
  const c = r.state.checkins[e.id]
  // Back in after the points locked: the host code bonus is given at most once per event.
  if (isLocked(c)) {
    const withC = { ...r.state, checkins: { ...r.state.checkins, [e.id]: { ...c, viaCode: true, code: true } } }
    if (c.code) return { ok: true, state: withC, got: 0 }
    const [next, got] = award(withC, e.id, 'code', rules.hostCodeBonus, now)
    return { ok: true, state: next, got }
  }
  const pending = [...(c.pending ?? []), { kind: 'code' as const, asked: rules.hostCodeBonus }]
  return { ok: true, state: { ...r.state, checkins: { ...r.state.checkins, [e.id]: { ...c, viaCode: true, code: true, pending } } }, got: 0 }
}

// Minutes counted toward the stay bonus: stops at check-out and when the event ends.
export function stayMinutes(c: CheckIn, e: Ev, now: number) {
  const stopAt = Math.min(now, c.endedAt ?? Infinity, endOf(c, e))
  const real = Math.max(0, (stopAt - c.at) / 60000)
  const maxPossible = (endOf(c, e) - c.at) / 60000
  return Math.min(real + c.extraMin, maxPossible) + (c.priorMin ?? 0)
}

export function stayBonusFor(minutes: number) {
  return Math.min(Math.floor(minutes / 15) * rules.bonusPer15Min, rules.maxStayBonus)
}

// Count any new stay bonus earned since last time. Safe to call often.
export function settleStay<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const [locked, lockGot] = lockIn(s, e, now)
  const c = locked.checkins[e.id]
  if (!c || !isLocked(c)) return [locked, lockGot]
  const earned = stayBonusFor(stayMinutes(c, e, now))
  if (earned <= c.stay) return [locked, lockGot]
  const withC = { ...locked, checkins: { ...locked.checkins, [e.id]: { ...c, stay: earned } } }
  const [next, got] = award(withC, e.id, 'stay', earned - c.stay, now)
  return [next, lockGot + got]
}

export function hostCodeFor(eventId: string, minute: number) {
  let h = 2166136261
  for (const ch of `${eventId}:${minute}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return String(h % 10000).padStart(4, '0')
}
export const currentMinute = (now: number) => Math.floor(now / 60000)

// `got` = points paid now; `lockedNow` = check-in points that locked in on this same tap (when the 10 minutes had
// passed but the app hadn't settled them yet, e.g. the phone was asleep).
export function enterHostCode<S extends PointsState>(s0: S, e: Ev, code: string, now: number): CheckInResult<S> & { lockedNow?: number } {
  const c0 = s0.checkins[e.id]
  // Past the 10-minute mark? Lock the check-in points first, so the code counts right away.
  const [s, lockedNow] = c0 && c0.endedAt === null && !c0.code && codeMatches(e, code, now) ? lockIn(s0, e, now) : [s0, 0]
  const c = s.checkins[e.id]
  if (!c) return { ok: false, reason: t('Check in first.') }
  if (c.code) return { ok: false, reason: t('You already got the host code bonus here.') }
  if (c.endedAt !== null || now >= endOf(c, e)) return { ok: false, reason: t('Your check-in has ended.') }
  // The code changes every minute; the one from the minute before still works.
  if (!codeMatches(e, code, now))
    return { ok: false, reason: t('That code doesn’t match. Codes change every minute, so check the host’s screen again.') }
  if (!isLocked(c)) {
    const pending = [...(c.pending ?? []), { kind: 'code' as const, asked: rules.hostCodeBonus }]
    return { ok: true, state: { ...s, checkins: { ...s.checkins, [e.id]: { ...c, code: true, pending } } }, got: 0 }
  }
  const withC = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, code: true } } }
  const [next, got] = award(withC, e.id, 'code', rules.hostCodeBonus, now)
  return { ok: true, state: next, got: got + lockedNow, lockedNow }
}

export function checkOut<S extends PointsState>(s: S, e: Ev, now: number, reason: EndReason = 'manual'): [S, number] {
  const c0 = s.checkins[e.id]
  const at = Math.min(now, c0 ? endOf(c0, e) : e.end.getTime()) // never later than the saved end
  const [settled, got] = settleStay(s, e, at)
  const c = settled.checkins[e.id]
  if (!c || c.endedAt !== null) return [settled, got]
  // Left before the lock-in time: the pending points are dropped.
  const dropped = isLocked(c) ? {} : { pending: [] }
  return [{ ...settled, checkins: { ...settled.checkins, [e.id]: { ...c, ...dropped, endedAt: at, endReason: reason } } }, got]
}

// Automatic check-out at each check-in's saved end time (also run when the app opens, so nothing
// keeps running while the app was closed). Works even if the event moved or is gone from the list.
// Returns the ids that were just checked out.
// The 4th value is the points each check-out earned, by event id.
export function autoCheckOut<S extends PointsState>(s: S, events: Ev[], now: number): [S, string[], number, Record<string, number>] {
  let next = s
  let got = 0
  const ended: string[] = []
  const byEvent: Record<string, number> = {}
  for (const c0 of Object.values(s.checkins)) {
    const listed = events.find((x) => x.id === c0.eventId)
    const e: Ev = listed ?? { id: c0.eventId, start: new Date(c0.at), end: new Date(c0.endsAt ?? c0.at) }
    const c = next.checkins[e.id]
    if (c && c.endedAt === null && now >= endOf(c, e)) {
      const [n, g] = checkOut(next, e, now, 'ended')
      next = n
      got += g
      byEvent[e.id] = g
      ended.push(e.id)
    }
  }
  return [next, ended, got, byEvent]
}

// "While you were away": a check-in whose saved end time passed a while before the app could notice
// (app closed or in the background). The app checks every 5 s, so anything older than this was missed.
export const AWAY_MS = 15_000
export function endedWhileAway(c: CheckIn, e: Ev, now: number) {
  return c.endedAt === null && now - endOf(c, e) > AWAY_MS
}

// Demo only: pretend 15 more minutes have passed.
export function skipAhead<S extends PointsState>(s: S, e: Ev, now: number): [S, number] {
  const c = s.checkins[e.id]
  if (!c || c.endedAt !== null) return [s, 0]
  const withC = { ...s, checkins: { ...s.checkins, [e.id]: { ...c, extraMin: c.extraMin + 15 } } }
  return settleStay(withC, e, now)
}

export function isActive(c: CheckIn, e: Ev, now: number) {
  return c.endedAt === null && now < endOf(c, e)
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
