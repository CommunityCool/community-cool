// Phone notifications, shown as sample banners in the demo (real push needs a server: pre-launch list).
// Plain functions, tested in tests/phase2.test.ts and tests/plans.test.ts.
//
// Rules (owner, Dec 2026):
// - Only three kinds: reminders for events you're going to, "Still going?" checks, and "new one posted"
//   alerts for kinds of events you've been to (about 1 a week at most). Nothing else (no streak or popularity nudges).
// - None during school hours or at night (after 9 PM, until 7 AM). See quietHours in the community file.
//   Something that falls in quiet hours waits until quiet hours end (if the event hasn't started).
// - The teen turns notifications on/off in Me → Settings; the parent can turn each kind off too.

import type { NotifKind } from './plans.ts'
export type NudgeKind = NotifKind
export type NudgePrefs = Record<NotifKind, boolean>
export type SentNudge = { kind: NudgeKind; at: number; ref: string }
export type QuietHours = { schoolDays: number[]; schoolFrom: number; schoolUntil: number; nightFrom: number; morningUntil: number }

export { notifKinds as nudgeKinds } from './plans.ts'
import { fmtTime, minutesOfDay, wall } from './tz.ts'
import { t } from './i18n.ts'
export const allOn: NudgePrefs = { reminders: true, stillGoing: true, newPosted: true }

// Quiet hours are Sun Prairie (Central) school hours and nights, whatever the phone is set to
export function quietReason(t: number, q: QuietHours): 'school' | 'night' | null {
  const m = minutesOfDay(t)
  if (m >= q.nightFrom || m < q.morningUntil) return 'night'
  if (q.schoolDays.includes(wall(t).dow) && m >= q.schoolFrom && m < q.schoolUntil) return 'school'
  return null
}

// The first moment at or after t that isn't quiet (checked in 5-minute steps).
export function nextAllowed(t: number, q: QuietHours) {
  let x = t
  for (let i = 0; i < 2 * 24 * 12 && quietReason(x, q); i++) x = Math.floor(x / 300000) * 300000 + 300000
  return x
}

export type Verdict = { ok: true } | { ok: false; why: 'off' | 'school' | 'night' | 'weekly'; until?: number }

export function canSend(kind: NudgeKind, now: number, sent: SentNudge[], prefs: NudgePrefs, q: QuietHours): Verdict {
  if (!prefs[kind]) return { ok: false, why: 'off' }
  const quiet = quietReason(now, q)
  if (quiet) return { ok: false, why: quiet, until: nextAllowed(now, q) }
  if (kind === 'newPosted' && sent.some((n) => n.kind === 'newPosted' && now - n.at < 7 * 24 * 3600000)) return { ok: false, why: 'weekly' }
  return { ok: true }
}

export const whyText = (v: Verdict) => {
  if (v.ok) return t('Can send now')
  const until = v.until ? fmtTime(v.until) : ''
  const s = {
    off: t('Turned off'),
    school: t('Quiet: school hours, until {time}', { time: until }),
    night: t('Quiet: night time, until {time}', { time: until }),
    weekly: t('This week’s “new one posted” alert was already sent'),
  }[v.why]
  return /^1:/.test(until) ? s.replace(/\blas 1:/, 'la 1:') : s
}
