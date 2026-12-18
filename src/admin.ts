import { at } from './dates.ts'
import { dayNo } from './tz.ts'
// Approver and Safety-team rules, written as plain functions so they can be
// tested automatically (tests/admin.test.ts).
import type { Submission } from './hostRules'
import type { EventSeed } from './data/events'
import type { Removal } from './family'

export type AuditEntry = { at: number; who: string; what: string }

type WithSubs = { submissions: Submission[] }

// Each organization only sees the events it approves.
export const queueFor = (subs: Submission[], orgId: string) => subs.filter((s) => s.approverId === orgId && s.status === 'pending')

export function decide<S extends WithSubs>(s: S, id: string, orgId: string, approve: boolean, note?: string): S {
  const sub = s.submissions.find((x) => x.id === id)
  if (!sub || sub.approverId !== orgId || sub.status !== 'pending') return s // not yours, or already decided
  return { ...s, submissions: s.submissions.map((x) => (x.id === id ? { ...x, status: approve ? 'approved' : 'rejected', note } : x)) }
}

const dayNumber = (t: number) => dayNo(t) // Sun Prairie days

// An approved submission becomes a normal event (its day counted from when it was sent).
export function toSeed(sub: Submission, now: number): EventSeed {
  return {
    id: sub.id, title: sub.title, category: sub.category, scene: sub.scene as EventSeed['scene'], placeId: sub.placeId,
    hostId: sub.hostId, approverId: sub.approverId, grades: sub.grades, blurb: sub.blurb, going: 0, checkedIn: Math.min(6, sub.capacity ?? 6), // small sample here-now count, only shown while live
    cover: sub.cover, coverVariant: sub.coverVariant, game: sub.game,
    capacity: sub.capacity, prize: sub.prize, kindName: sub.kindName, activityName: sub.activityName,
    when: { day: sub.day - (dayNumber(now) - dayNumber(sub.at)), start: sub.start, end: sub.end },
  }
}

// What teens and parents can see: not taken down, and not from a suspended host.
export const visible = <E extends { id: string; hostId: string }>(events: E[], removedEvents: string[], suspended: string[]) =>
  events.filter((e) => !removedEvents.includes(e.id) && !suspended.includes(e.hostId))

export function reviewRemoval<S extends { removals: Removal[] }>(s: S, photoId: string, keepRemoved: boolean): S {
  return { ...s, removals: s.removals.map((r) => (r.photoId === photoId && r.status === 'pending' ? { ...r, status: keepRemoved ? 'removed' : 'restored' } : r)) }
}

// The Safety team can take a photo down directly.
export function adminRemovePhoto<S extends { removals: Removal[] }>(s: S, photoId: string, eventId: string, now: number): S {
  return { ...s, removals: [...s.removals.filter((r) => r.photoId !== photoId), { photoId, eventId, at: now, reason: 'Removed by the Safety team', status: 'removed' }] }
}

export function toggle(list: string[], id: string, on: boolean) {
  return on ? [...new Set([...list, id])] : list.filter((x) => x !== id)
}

// What a submission's cover looks like before it's approved (queue cards, host's list).
export function submissionCover(sub: Submission, now: number) {
  const seed = toSeed(sub, now)
  const w = seed.when as { day: number; start: string; end: string }
  return { ...seed, start: at(w.day, w.start), end: at(w.day, w.end) }
}

// Who reviews a photo report (owner, Dec 17 2026): first the approving organization the host belongs to.
// The Community Cool team (the owner) is the backstop: anything not handled within 48 hours, and reports about
// an organization's own staff (the organization posted it itself), so nobody reviews their own photos.
export const REVIEW_HOURS = 48
export function photoReviewer(r: { at: number }, host: { kind: 'adult' | 'org'; orgId: string } | undefined, now: number): string {
  if (!host || host.kind === 'org') return 'community-cool'
  if (now - r.at > REVIEW_HOURS * 3600000) return 'community-cool'
  return host.orgId
}
