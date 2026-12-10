// Nudge notifications (Phase 2), shown as sample phone notifications in the demo.
// Plain functions, tested in tests/phase2.test.ts.
//
// Rules (owner):
// - At most 1 nudge a day. ("I'm going" reminders are ones the teen asked for, so they don't use up
//   the daily nudge, but they follow the same quiet hours and parent switch.)
// - None during school hours or at night (after 9 PM, until 7 AM). See quietHours in the community file.
//   A reminder that falls in quiet hours waits until quiet hours end (if the event hasn't started).
// - Parents can turn each kind off.

import { tileWord } from './covers.ts'
import { mondayOf } from './progress.ts'

export type NudgeKind = 'plans' | 'popular' | 'roundup' | 'streak'
export type NudgePrefs = Record<NudgeKind, boolean>
export type SentNudge = { kind: NudgeKind; at: number; ref: string }
export type Nudge = { kind: NudgeKind; ref: string; title: string; body: string; eventId?: string }
export type QuietHours = { schoolDays: number[]; schoolFrom: number; schoolUntil: number; nightFrom: number; morningUntil: number }

export const nudgeKinds: { id: NudgeKind; label: string; example: string }[] = [
  { id: 'plans', label: 'Reminders for plans', example: '“Hoops Night starts in 1 hour”' },
  { id: 'popular', label: 'Popular events', example: '“20+ people are going to … tomorrow”' },
  { id: 'roundup', label: 'Weekly roundup', example: '“3 events near you this week…”' },
  { id: 'streak', label: 'Streak reminders', example: '“1 event this week keeps your streak alive”' },
]
export const allOn: NudgePrefs = { plans: true, popular: true, roundup: true, streak: true }

const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes()

export function quietReason(t: number, q: QuietHours): 'school' | 'night' | null {
  const d = new Date(t)
  const m = minutesOfDay(d)
  if (m >= q.nightFrom || m < q.morningUntil) return 'night'
  if (q.schoolDays.includes(d.getDay()) && m >= q.schoolFrom && m < q.schoolUntil) return 'school'
  return null
}

// The first moment at or after t that isn't quiet (checked in 5-minute steps).
export function nextAllowed(t: number, q: QuietHours) {
  let x = t
  for (let i = 0; i < 2 * 24 * 12 && quietReason(x, q); i++) x = Math.floor(x / 300000) * 300000 + 300000
  return x
}

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

export type Verdict = { ok: true } | { ok: false; why: 'off' | 'school' | 'night' | 'daily'; until?: number }

export function canSend(kind: NudgeKind, now: number, sent: SentNudge[], prefs: NudgePrefs, q: QuietHours): Verdict {
  if (!prefs[kind]) return { ok: false, why: 'off' }
  const quiet = quietReason(now, q)
  if (quiet) return { ok: false, why: quiet, until: nextAllowed(now, q) }
  if (kind !== 'plans' && sent.some((n) => n.kind !== 'plans' && sameDay(n.at, now))) return { ok: false, why: 'daily' }
  return { ok: true }
}

export const whyText = (v: Verdict) => {
  if (v.ok) return 'Can send now'
  const until = v.until ? new Date(v.until).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : ''
  return {
    off: 'Turned off by a parent',
    school: `Quiet: school hours, until ${until}`,
    night: `Quiet: night time, until ${until}`,
    daily: 'Today’s nudge was already sent (max 1 a day)',
  }[v.why]
}

// ---------- The nudges themselves ----------
type Ev = { id: string; title: string; start: Date; end: Date; scene?: string }

export function popularText(e: Ev, going: number): Nudge {
  return {
    kind: 'popular', ref: `popular:${e.id}`, eventId: e.id,
    title: `${Math.floor(going / 10) * 10}+ people are going to ${e.title} tomorrow`,
    body: `${e.start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} · Tap to see it.`,
  }
}

export function roundupText(weekEvents: Ev[], now: number): Nudge {
  const words: string[] = []
  for (const e of weekEvents) {
    const w = tileWord(e).toLowerCase()
    if (!words.includes(w)) words.push(w)
    if (words.length === 3) break
  }
  const n = weekEvents.length
  const more = new Set(weekEvents.map((e) => tileWord(e))).size > words.length
  return {
    kind: 'roundup', ref: `roundup:${mondayOf(now).toDateString()}`,
    title: `${n} event${n === 1 ? '' : 's'} near you this week: ${words.join(', ')}${more ? ' & more' : ''}`,
    body: 'Tap to see what’s on.',
  }
}

export function streakText(weeks: number, now: number): Nudge {
  return {
    kind: 'streak', ref: `streak:${mondayOf(now).toDateString()}`,
    title: '1 event this week keeps your streak alive',
    body: `You’re on a ${weeks}-week streak. This week ends Sunday night.`,
  }
}

// Which nudge (if any) fits right now. Order: streak (Thu–Sun, streak at risk), popular event
// tomorrow (20+ going, teen not going yet, not full), weekly roundup (Mon–Wed). Never repeats a ref.
export function pickNudge(ctx: {
  now: number
  events: Ev[]
  going: string[]
  goingCount: (e: Ev) => number
  streak: { count: number; thisWeekDone: boolean }
  sent: SentNudge[]
  full?: (e: Ev) => boolean // events with no spots left are never promoted
}): Nudge | null {
  const { now, events, going, goingCount, streak, sent, full = () => false } = ctx
  const day = new Date(now).getDay()
  const out: Nudge[] = []
  if (streak.count >= 1 && !streak.thisWeekDone && [4, 5, 6, 0].includes(day)) out.push(streakText(streak.count, now))
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const pop = events
    .filter((e) => e.start.toDateString() === tomorrow.toDateString() && !going.includes(e.id) && !full(e) && goingCount(e) >= 20)
    .sort((a, b) => goingCount(b) - goingCount(a))[0]
  if (pop) out.push(popularText(pop, goingCount(pop)))
  if ([1, 2, 3].includes(day)) {
    const sunday = new Date(mondayOf(now))
    sunday.setDate(sunday.getDate() + 7)
    const week = events.filter((e) => e.end.getTime() > now && e.start < sunday)
    if (week.length) out.push(roundupText(week, now))
  }
  return out.find((n) => !sent.some((s) => s.ref === n.ref)) ?? null
}
