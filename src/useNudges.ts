import { useEffect, useRef } from 'react'
import { updateDemo, useDemo, type DemoState } from './demoState'
import { showNotice } from './notice'
import { quietHours } from './community/sun-prairie'
import { canSend, type NudgeKind } from './nudges'
import type { DemoEvent } from './events'
import { placeById } from './data/places'
import { allowed, confirmBy, dueReminder, manualTime, needsStillGoing, noShows, pickNewPosted, releaseUnconfirmed, reminderNotice } from './plans'
import { categoryById } from './data/categories'
import type { CategoryId } from './data/categories'

// Sends the sample phone notifications by themselves (owner, Dec 2026: only three kinds; see src/plans.ts):
// reminders (evening before + 1 hour before), "Still going?" checks, and "new one posted" (about 1 a week).
// None in school hours or at night. It waits a minute after the app opens, so nothing lands on a meeting's first tap.
// (Automated test browsers skip the notifications unless they set localStorage "cc-auto-nudges".)
// Spots that weren't confirmed in time are always given back, notifications or not.
export const FIRST_CHECK_AFTER_MS = 60000

const clock = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

export const missedCount = (d: DemoState, events: DemoEvent[], now = Date.now()) =>
  noShows(events, d.going, Object.keys(d.checkins), now, d.sampleNoShows)

export function stillGoingNotice(e: DemoEvent, by: number) {
  return { title: `Still going to ${e.title}?`, body: `Tap Yes or Can’t make it by ${clock(by)}, or your spot goes to someone on the waitlist.`, eventId: e.id }
}

// Categories the teen has checked into before (real check-ins and the demo's past-week visits).
export const triedCats = (d: DemoState, events: DemoEvent[]) => {
  const cats = new Set<CategoryId>()
  for (const id of Object.keys(d.checkins)) { const e = events.find((x) => x.id === id); if (e) cats.add(e.category) }
  for (const l of d.ledger) if (l.category) cats.add(l.category)
  return [...cats]
}

export function newPostedNotice(e: DemoEvent) {
  return { title: `New ${categoryById[e.category].label.toLowerCase()} posted`, body: `${e.title} · ${e.start.toLocaleDateString(undefined, { weekday: 'short' })} ${clock(e.start.getTime())}`, eventId: e.id }
}

export function useNudges(events: DemoEvent[]) {
  const demo = useDemo()
  const latest = useRef({ demo, events })
  latest.current = { demo, events }

  // Spots not confirmed in time go back to the waitlist (every few seconds, always on).
  useEffect(() => {
    const release = () => {
      const { demo: d, events: evs } = latest.current
      const now = Date.now()
      const [, out] = releaseUnconfirmed(d, evs, now, missedCount(d, evs, now))
      if (out.length) updateDemo((s) => releaseUnconfirmed(s, evs, now, missedCount(s, evs, now))[0])
    }
    release()
    const t = setInterval(release, 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const auto = !navigator.webdriver || localStorage.getItem('cc-auto-nudges') === 'on'
    if (!auto) return
    const check = () => {
      const { demo: d, events: evs } = latest.current
      const now = Date.now()
      const ok = (k: NudgeKind) => allowed(k, d.notif, d.nudgePrefs) && canSend(k, now, d.nudgesSent, d.nudgePrefs, quietHours).ok
      const send = (kind: NudgeKind, ref: string, n: { title: string; body: string; eventId?: string }) => {
        updateDemo((s) => ({ ...s, remindersShown: [...s.remindersShown, ref], nudgesSent: [...s.nudgesSent, { kind, at: now, ref }] }))
        showNotice(n)
      }
      const mine = evs.filter((e) => d.going.includes(e.id))
      if (d.role === 'parent') {
        // Parents get the same event reminders for events their kid is going to.
        for (const e of mine) {
          const slot = dueReminder(e, now, d.parentReminders.map((r) => r.slice(2)))
          if (slot && canSend('reminders', now, [], { reminders: true, stillGoing: true, newPosted: true }, quietHours).ok) {
            updateDemo((s) => ({ ...s, parentReminders: [...s.parentReminders, `p:${e.id}:${slot}`] }))
            showNotice(reminderNotice(e, slot, now, placeById[e.placeId].name, 'Jordan'))
            return
          }
        }
        return
      }
      if (d.role !== 'teen') return
      const missed = missedCount(d, evs, now)
      for (const e of mine) {
        // 1) "Still going?" (limited events, on the day)
        if (needsStillGoing(e, d, now, missed) && !d.remindersShown.includes(`${e.id}:still`) && ok('stillGoing'))
          return send('stillGoing', `${e.id}:still`, stillGoingNotice(e, confirmBy(e, missed)))
        // 2) reminders: automatic when notifications are on; otherwise only the ones picked with the reminder button
        const slot = dueReminder(e, now, d.remindersShown)
        if (slot && d.notif.on) {
          if (ok('reminders')) return send('reminders', `${e.id}:${slot}`, reminderNotice(e, slot, now, placeById[e.placeId].name))
        } else if (!d.notif.on) {
          for (const r of d.remindMe[e.id] ?? []) {
            const ref = `${e.id}:m-${r}`
            if (now >= manualTime(e, r) && now < e.start.getTime() && !d.remindersShown.includes(ref))
              return send('reminders', ref, reminderNotice(e, r === 'dayOf' ? 'hour' : 'eve', now, placeById[e.placeId].name))
          }
        }
      }
      // 3) "New one posted", for kinds of events the teen has been to (max about 1 a week)
      if (ok('newPosted')) {
        const e = pickNewPosted(evs, { now, triedCats: triedCats(d, evs), offCats: d.notif.offCats, going: d.going, sent: d.nudgesSent })
        if (e) send('newPosted', `new:${e.id}`, newPostedNotice(e as DemoEvent))
      }
    }
    let t: ReturnType<typeof setInterval> | undefined
    const first = setTimeout(() => { check(); t = setInterval(check, 20000) }, FIRST_CHECK_AFTER_MS)
    return () => { clearTimeout(first); if (t) clearInterval(t) }
  }, [])
}
