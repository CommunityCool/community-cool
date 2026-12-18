// "I'm going", waitlists, "Still going?" checks, reminders and notification settings (owner, Dec 2026).
// Plain functions, tested in tests/plans.test.ts. Only events with a limit use the waitlist and "Still going?".

import type { CategoryId } from './data/categories'
import { atTime, daysBetween, fmt, fmtTime, startOfDay, wall } from './tz.ts'
import { getLang, t } from './i18n.ts'

type Ev = { id: string; title: string; start: Date; end: Date; capacity?: number; category?: CategoryId }

// ---------- Notifications: only three kinds ----------
export type NotifKind = 'reminders' | 'stillGoing' | 'newPosted'
export type NotifPrefs = { on: boolean; kinds: Record<NotifKind, boolean>; offCats: CategoryId[] }
export const notifKinds: { id: NotifKind; label: string; example: string }[] = [
  { id: 'reminders', label: 'Reminders for events you’re going to', example: 'The evening before, and 1 hour before' },
  { id: 'stillGoing', label: '“Still going?” checks', example: 'On the day, for events with a limit' },
  { id: 'newPosted', label: 'New events like ones you’ve been to', example: '“New open gym posted” · about 1 a week at most' },
]
// Off until the teen says yes at the first "I'm going" (iPhone only asks once, so we pick the moment).
export const notifOff: NotifPrefs = { on: false, kinds: { reminders: true, stillGoing: true, newPosted: true }, offCats: [] }
export const NEW_POSTED_EVERY_MS = 7 * 24 * 3600000

// Parents can switch kinds off too; a kind is sent only if the teen and the parent both allow it.
export const allowed = (k: NotifKind, teen: NotifPrefs, parent: Record<NotifKind, boolean>) => teen.on && teen.kinds[k] && parent[k]

// ---------- Reminder wording from the event's real date and time ----------
// All in Sun Prairie (Central) time, whatever the phone is set to (src/tz.ts)
const clock = (d: Date) => fmtTime(d)
const daysApart = (a: number, b: number) => daysBetween(a, b)

// Spanish: "a las 2:00" but "a la 1:00" (one o'clock is singular). English is left as it is.
export const fixHour = (s: string) => (getLang() === 'es' ? s.replace(/\blas 1:/g, 'la 1:') : s)

// "tonight at 7:15 PM", "today at 10:30 AM", "tomorrow at 4:00 PM", "Saturday at 1:00 PM"
// Español: "esta noche a las 7:15 p. m.", "mañana a las 4:00 p. m.", "el sábado a la 1:00 p. m."
export function whenPhrase(start: Date, now: number) {
  const d = daysApart(now, start.getTime())
  const time = clock(start)
  if (d === 0) return fixHour(wall(start).h >= 17 ? t('tonight at {time}', { time }) : t('today at {time}', { time }))
  if (d === 1) return fixHour(t('tomorrow at {time}', { time }))
  return fixHour(t('{day} at {time}', { day: fmt(start, { weekday: 'long' }), time }))
}

export type ReminderSlot = 'eve' | 'hour'
// The evening before (7 PM the day before) and 1 hour before.
export function reminderTimes(e: Ev): Record<ReminderSlot, number> {
  const eve = atTime(e.start, 19, 0, -1)
  return { eve: eve.getTime(), hour: e.start.getTime() - 3600000 }
}

// Which automatic reminder is due right now (each sent once; `sent` holds refs like "hoops:hour").
export function dueReminder(e: Ev, now: number, sent: string[]): ReminderSlot | null {
  if (now >= e.start.getTime()) return null
  const t = reminderTimes(e)
  if (now >= t.hour) return sent.includes(`${e.id}:hour`) ? null : 'hour'
  if (now >= t.eve) return sent.includes(`${e.id}:eve`) ? null : 'eve'
  return null
}

// Reminders whose time had already passed when they were switched on (notifications turned on, or "I'm going"
// tapped late) are skipped, never sent late (owner, Dec 18 2026: turning notifications on popped a reminder at once,
// because the evening-before reminder's time had already gone by). Marks them as handled.
export function skipPassed<S extends { remindersShown: string[] }>(s: S, events: Ev[], ids: string[], now: number): S {
  const add: string[] = []
  for (const e of events) {
    if (!ids.includes(e.id)) continue
    const t = reminderTimes(e)
    for (const slot of ['eve', 'hour'] as const) if (now >= t[slot] && !s.remindersShown.includes(`${e.id}:${slot}`)) add.push(`${e.id}:${slot}`)
  }
  return add.length ? { ...s, remindersShown: [...s.remindersShown, ...add] } : s
}

// "Sample · this would arrive at 6:15 PM" (previews in the demo are labeled, so no one mistakes them for real ones)
export const arrivesAt = (at: number, now: number) => {
  const d = daysApart(now, at), time = fmtTime(at)
  return fixHour(d === 0 ? t('Sample · this would arrive at {time}', { time })
    : d === 1 ? t('Sample · this would arrive tomorrow at {time}', { time })
    : t('Sample · this would arrive {day} at {time}', { day: fmt(at, { weekday: 'long' }), time }))
}

export function reminderNotice(e: Ev, slot: ReminderSlot, now: number, placeName: string, who?: string) {
  const v = { name: who ?? '', event: e.title, when: whenPhrase(e.start, now) }
  return slot === 'hour'
    ? { title: who ? t('Reminder: {name} is going to {event} in 1 hour', v) : t('{event} starts in 1 hour', v), body: `${cap(v.when)} · ${placeName}`, eventId: e.id }
    : { title: who ? t('Reminder: {name} is going to {event} {when}', v) : t('{event} is {when}', v), body: `${placeName} · ${t('Tap to see the details.')}`, eventId: e.id }
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

// Reminder button (only when notifications are off): "Remind me day of" always; "the day before" only if it isn't today.
export type ManualReminder = 'dayOf' | 'dayBefore'
export const manualChoices = (e: Ev, now: number): ManualReminder[] => (daysApart(now, e.start.getTime()) >= 1 ? ['dayOf', 'dayBefore'] : ['dayOf'])
export function manualTime(e: Ev, r: ManualReminder) {
  // day of: 1 hour before; day before: 7 PM the evening before
  return r === 'dayOf' ? reminderTimes(e).hour : reminderTimes(e).eve
}

// ---------- Waitlist + "Still going?" (limited events only) ----------
export const limited = (e: Ev) => !!e.capacity

// Answer by 2 hours before the start. After 2 no-shows at limited events, the kid confirms a day ahead.
export const NO_SHOW_LIMIT = 2
export const confirmBy = (e: Ev, noShows: number) => e.start.getTime() - (noShows >= NO_SHOW_LIMIT ? 24 : 2) * 3600000
// The check opens on the event day (or the day before, for a kid who must confirm earlier).
export const checkOpens = (e: Ev, noShows: number) => startOfDay(e.start).getTime() - (noShows >= NO_SHOW_LIMIT ? 86400000 : 0)

export type PlanState = { going: string[]; waitlist: string[]; stillGoing: string[]; released: string[]; remindersShown: string[]; remindMe: Record<string, ManualReminder[]> }

export const needsStillGoing = (e: Ev, s: PlanState, now: number, noShows: number) =>
  limited(e) && s.going.includes(e.id) && !s.stillGoing.includes(e.id) && now >= checkOpens(e, noShows) && now < confirmBy(e, noShows)

// Taking back "I'm going" (or "Can't make it") clears every reminder and answer for that event,
// so tapping "I'm going" again starts fresh (owner's reminder bug).
export function leave<S extends PlanState>(s: S, id: string): S {
  return {
    ...s, going: s.going.filter((x) => x !== id), stillGoing: s.stillGoing.filter((x) => x !== id),
    remindersShown: s.remindersShown.filter((r) => !r.startsWith(id + ':')), remindMe: Object.fromEntries(Object.entries(s.remindMe).filter(([k]) => k !== id)),
  }
}

// Not answered in time: the spot goes back (to the next kid on the waitlist). Returns the events released.
export function releaseUnconfirmed<S extends PlanState>(s: S, events: Ev[], now: number, noShows: number): [S, string[]] {
  let next = s
  const out: string[] = []
  for (const e of events) {
    if (limited(e) && next.going.includes(e.id) && !next.stillGoing.includes(e.id) && now >= confirmBy(e, noShows) && now < e.start.getTime()) {
      next = { ...leave(next, e.id), released: [...next.released, e.id] }
      out.push(e.id)
    }
  }
  return [next, out]
}

// A spot opened: the next kid on the waitlist gets it automatically (in the demo, that's the teen).
export function promote<S extends PlanState>(s: S, id: string): S {
  if (!s.waitlist.includes(id)) return s
  return { ...s, waitlist: s.waitlist.filter((x) => x !== id), going: [...s.going, id] }
}

// No-shows: said "I'm going" to a limited event that ended, never checked in. Only the kid ever sees this.
export const noShows = (events: Ev[], going: string[], checkedIn: string[], now: number, sample = 0) =>
  sample + events.filter((e) => limited(e) && going.includes(e.id) && !checkedIn.includes(e.id) && e.end.getTime() <= now).length

// ---------- "New one posted" ----------
// Categories the teen has checked into before (minus ones they switched off), at most one alert a week.
export function pickNewPosted(events: Ev[], ctx: { now: number; triedCats: CategoryId[]; offCats: CategoryId[]; going: string[]; sent: { at: number; ref: string }[] }) {
  const { now, triedCats, offCats, going, sent } = ctx
  if (sent.some((n) => n.ref.startsWith('new:') && now - n.at < NEW_POSTED_EVERY_MS)) return null
  const e = events.find((x) => x.category && triedCats.includes(x.category) && !offCats.includes(x.category) && x.start.getTime() > now
    && !going.includes(x.id) && !sent.some((n) => n.ref === `new:${x.id}`))
  return e ?? null
}
