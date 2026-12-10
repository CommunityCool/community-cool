import { useEffect, useRef } from 'react'
import { updateDemo, useDemo } from './demoState'
import { showNotice } from './notice'
import { quietHours } from './community/sun-prairie'
import { canSend, pickNudge, type Nudge, type NudgeKind } from './nudges'
import { reminderText } from './components/GoingSheet'
import { goingCount } from './counts'
import { useProgress } from './useProgress'
import type { DemoEvent } from './events'
import { spotsLeft } from './eventExtras'

// Sends the sample nudges by themselves, following the rules in nudges.ts:
// max 1 a day, none in school hours or at night, only kinds the parent allows.
// It waits a minute after the app opens, so a nudge doesn't land on top of a meeting's first tap.
// (Automated test browsers skip this unless they set localStorage "cc-auto-nudges".)
export const FIRST_CHECK_AFTER_MS = 60000

export function sendNudge(n: Pick<Nudge, 'kind' | 'ref' | 'title' | 'body' | 'eventId'>) {
  updateDemo((s) => ({ ...s, nudgesSent: [...s.nudgesSent, { kind: n.kind, at: Date.now(), ref: n.ref }] }))
  showNotice({ title: n.title, body: n.body, eventId: n.eventId })
}

export function useNudges(events: DemoEvent[]) {
  const demo = useDemo()
  const { streak } = useProgress()
  const latest = useRef({ demo, events, streak })
  latest.current = { demo, events, streak }

  useEffect(() => {
    const auto = !navigator.webdriver || localStorage.getItem('cc-auto-nudges') === 'on'
    if (!auto) return
    const check = () => {
      const { demo: d, events: evs, streak: st } = latest.current
      if (d.role !== 'teen') return
      const now = Date.now()
      const ok = (k: NudgeKind) => canSend(k, now, d.nudgesSent, d.nudgePrefs, quietHours).ok
      // 1) "I'm going" reminders, 1 hour before (wait through quiet hours; skip if the parent turned them off)
      const due = evs.find((e) => d.going.includes(e.id) && !d.remindersShown.includes(e.id) &&
        now >= e.start.getTime() - 60 * 60000 && now < e.start.getTime())
      if (due) {
        if (!d.nudgePrefs.plans) updateDemo((s) => ({ ...s, remindersShown: [...s.remindersShown, due.id] }))
        else if (ok('plans')) {
          updateDemo((s) => ({ ...s, remindersShown: [...s.remindersShown, due.id] }))
          sendNudge({ kind: 'plans', ref: `plans:${due.id}`, ...reminderText(due) })
          return
        }
      }
      // 2) at most one other nudge a day
      const n = pickNudge({ now, events: evs, going: d.going, goingCount: (e) => goingCount(e as DemoEvent, d), streak: st, sent: d.nudgesSent,
        full: (e) => spotsLeft((e as DemoEvent).capacity, goingCount(e as DemoEvent, d)) === 0 })
      if (n && ok(n.kind)) sendNudge(n)
    }
    let t: ReturnType<typeof setInterval> | undefined
    const first = setTimeout(() => { check(); t = setInterval(check, 20000) }, FIRST_CHECK_AFTER_MS)
    return () => { clearTimeout(first); if (t) clearInterval(t) }
  }, [])
}
