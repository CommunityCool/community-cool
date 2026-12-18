// Hosts editing and canceling events (owner, Dec 17 2026). Pure rules, tested in tests/hostChanges.test.ts.
// - Pending: the host edits or withdraws it; the approver always sees the latest version.
// - Approved, before the start: edits go live right away. Date, time or place changes notify everyone going
//   (and their parents); the approver gets a heads-up and can undo.
// - Cancel: a reason from a list; everyone going gets "Canceled — sorry!" with the reason. The event stays
//   marked "Canceled" for the rest of that day, then disappears.
// - After the start: only the description can change.
import { atTime, fmtDay, fmtTime, hm, sameDay } from './tz.ts'
import { t } from './i18n.ts'

export type EventEdit = { title?: string; blurb?: string; placeId?: string; dayShift?: number; start?: string; end?: string }
export type Cancel = { reason: string; at: number }
export type ChangeAlert = { id: string; eventId: string; title: string; orgId: string; what: string; at: number; before?: EventEdit; undone?: boolean }
export type InboxNote = { id: string; to: 'teen' | 'parent'; title: string; body: string; eventId?: string; at: number; shown?: boolean }

// English keys: show with t(reason)
export const cancelReasons = ['Weather', 'Not enough people signed up', 'Host is sick', 'Place isn’t available', 'Something else came up']

type Ev = { id: string; title: string; blurb: string; placeId: string; start: Date; end: Date }

// Sun Prairie (Central) time
const withTime = (d: Date, t: string, shift = 0) => {
  const [h, m] = t.split(':').map(Number)
  return atTime(d, h, m, shift)
}

// An event with the host's edits applied.
export function applyEdit<E extends Ev>(e: E, ed?: EventEdit): E {
  if (!ed) return e
  return {
    ...e,
    title: ed.title ?? e.title,
    blurb: ed.blurb ?? e.blurb,
    placeId: ed.placeId ?? e.placeId,
    start: withTime(e.start, ed.start ?? hm(e.start), ed.dayShift ?? 0),
    end: withTime(e.end, ed.end ?? hm(e.end), ed.dayShift ?? 0),
  }
}

// What a host may change right now.
export const editable = (e: { start: Date }, now: number) =>
  e.start.getTime() > now ? 'all' as const : 'description' as const

// Canceled events stay (marked "Canceled") for the rest of the day they were canceled, then disappear.
export const canceledShows = (c: Cancel, now: number) => sameDay(new Date(c.at), new Date(now))

const nice = (d: Date) => fmtTime(d)
const day = (d: Date) => fmtDay(d)

// The one-line notice for people going: "Time changed: now 6:30 PM". Empty when nothing they need to know changed.
export function changeNotice(before: Ev, after: Ev, placeName: (id: string) => string): string {
  const parts: string[] = []
  if (!sameDay(before.start, after.start)) parts.push(t('Date changed: now {day} at {time}', { day: day(after.start), time: nice(after.start) }))
  else if (before.start.getTime() !== after.start.getTime() || before.end.getTime() !== after.end.getTime()) parts.push(t('Time changed: now {time}', { time: nice(after.start) }))
  if (before.placeId !== after.placeId) parts.push(t('Place changed: now {place}', { place: placeName(after.placeId) }))
  return parts.join(' · ')
}

// Notes for the teen and the parent about an event the teen is going to (or waitlisted for).
export function notesFor(teenGoing: boolean, eventId: string, title: string, body: string, now: number, kid = 'Jordan'): InboxNote[] {
  if (!teenGoing) return []
  return [
    { id: `t:${eventId}:${now}`, to: 'teen', title, body, eventId, at: now },
    { id: `p:${eventId}:${now}`, to: 'parent', title: t('{kid}’s event: {title}', { kid, title }), body, eventId, at: now },
  ]
}
