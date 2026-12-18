import { useEffect, useRef } from 'react'
import { updateDemo, useDemo, type DemoState } from './demoState'
import { showNotice } from './notice'
import { fmt, fmtTime } from './tz'
import { quietHours } from './community/sun-prairie'
import { allOn, canSend, nextAllowed, type NudgeKind } from './nudges'
import type { DemoEvent } from './events'
import { placeById } from './data/places'
import { allowed, arrivesAt, confirmBy, dueReminder, manualTime, needsStillGoing, noShows, pickNewPosted, releaseUnconfirmed, reminderNotice, skipPassed } from './plans'
import { categoryById } from './data/categories'
import type { CategoryId } from './data/categories'
import { fixHour } from './plans'
import { t } from './i18n'

// Sends the sample phone notifications by themselves (owner, Dec 2026: only three kinds; see src/plans.ts):
// reminders (evening before + 1 hour before), "Still going?" checks, and "new one posted" (about 1 a week).
// None in school hours or at night. It waits a minute after the app opens, so nothing lands on a meeting's first tap.
// (Automated test browsers skip the notifications unless they set localStorage "cc-auto-nudges".)
// Spots that weren't confirmed in time are always given back, notifications or not.
export const FIRST_CHECK_AFTER_MS = 60000

const clock = (t: number) => fmtTime(t)

export const missedCount = (d: DemoState, events: DemoEvent[], now = Date.now()) =>
  noShows(events, d.going, Object.keys(d.checkins), now, d.sampleNoShows)
const miaMissed = (d: DemoState, events: DemoEvent[], now = Date.now()) =>
  noShows(events, d.miaPlans.going, Object.keys(d.mia.checkins), now)

// The label on a demo preview: when it would really arrive (Sun Prairie time; quiet hours push it later).
export const sampleLine = (t: number, now = Date.now()) => arrivesAt(nextAllowed(Math.max(now, t), quietHours), now)

export function stillGoingNotice(e: DemoEvent, by: number, sample?: string) {
  return { sample, title: t('Still going to {event}?', { event: e.title }), body: fixHour(t('Tap Yes or Can’t make it by {time}, or your spot goes to someone on the waitlist.', { time: clock(by) })), eventId: e.id }
}

// Categories the teen has checked into before (real check-ins and the demo's past-week visits).
export const triedCats = (d: DemoState, events: DemoEvent[]) => {
  const cats = new Set<CategoryId>()
  for (const id of Object.keys(d.checkins)) { const e = events.find((x) => x.id === id); if (e) cats.add(e.category) }
  for (const l of d.ledger) if (l.category) cats.add(l.category)
  return [...cats]
}

export function newPostedNotice(e: DemoEvent) {
  return { title: t('New {kind} posted', { kind: t(categoryById[e.category].label).toLowerCase() }), body: `${e.title} · ${fmt(e.start, { weekday: 'short' })} ${clock(e.start.getTime())}`, eventId: e.id }
}

export function useNudges(events: DemoEvent[]) {
  const demo = useDemo()
  const latest = useRef({ demo, events })
  latest.current = { demo, events }

  // Reminders switched on after their time had passed are skipped, not sent late (see skipPassed in plans.ts).
  const seen = useRef({ on: demo.notif.on, going: demo.going, pOn: demo.parentNotif.on, mGoing: demo.miaPlans.going })
  useEffect(() => {
    const prev = seen.current
    seen.current = { on: demo.notif.on, going: demo.going, pOn: demo.parentNotif.on, mGoing: demo.miaPlans.going }
    const fresh = (on: boolean, wasOn: boolean, going: string[], was: string[]) => (on && !wasOn ? going : going.filter((id) => !was.includes(id)))
    const ids = fresh(demo.notif.on, prev.on, demo.going, prev.going)
    const mIds = fresh(demo.parentNotif.on, prev.pOn, demo.miaPlans.going, prev.mGoing)
    const evs = latest.current.events, now = Date.now()
    if (ids.length) updateDemo((s) => skipPassed(s, evs, ids, now))
    if (mIds.length) updateDemo((s) => ({ ...s, miaPlans: skipPassed(s.miaPlans, evs, mIds, now) }))
  }, [demo.notif.on, demo.going, demo.parentNotif.on, demo.miaPlans.going])

  // Spots not confirmed in time go back to the waitlist (every few seconds, always on).
  useEffect(() => {
    const release = () => {
      const { demo: d, events: evs } = latest.current
      const now = Date.now()
      const [, out] = releaseUnconfirmed(d, evs, now, missedCount(d, evs, now))
      if (out.length) updateDemo((s) => releaseUnconfirmed(s, evs, now, missedCount(s, evs, now))[0])
      const [, outMia] = releaseUnconfirmed(d.miaPlans, evs, now, miaMissed(d, evs, now))
      if (outMia.length) updateDemo((s) => ({ ...s, miaPlans: releaseUnconfirmed(s.miaPlans, evs, now, miaMissed(s, evs, now))[0] }))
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
        // Events the parent is going to with Mia: the same reminders and "Still going?" checks, on the parent's switch.
        const quietOk = canSend('reminders', now, [], allOn, quietHours).ok
        const sendMia = (ref: string, n: { title: string; body: string; eventId?: string }) => {
          updateDemo((s) => ({ ...s, miaPlans: { ...s.miaPlans, remindersShown: [...s.miaPlans.remindersShown, ref] } }))
          showNotice(n)
        }
        const mp = d.miaPlans, mm = miaMissed(d, evs, now)
        for (const e of evs.filter((x) => mp.going.includes(x.id))) {
          if (!quietOk) break
          if (d.parentNotif.on && needsStillGoing(e, mp, now, mm) && !mp.remindersShown.includes(`${e.id}:still`))
            return sendMia(`${e.id}:still`, stillGoingNotice(e, confirmBy(e, mm)))
          const slot = dueReminder(e, now, mp.remindersShown)
          if (slot && d.parentNotif.on) return sendMia(`${e.id}:${slot}`, reminderNotice(e, slot, now, placeById[e.placeId].name))
          if (!d.parentNotif.on) for (const r of mp.remindMe[e.id] ?? []) {
            const ref = `${e.id}:m-${r}`
            if (now >= manualTime(e, r) && now < e.start.getTime() && !mp.remindersShown.includes(ref))
              return sendMia(ref, reminderNotice(e, r === 'dayOf' ? 'hour' : 'eve', now, placeById[e.placeId].name))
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
