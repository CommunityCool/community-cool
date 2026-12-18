// The numbers shown on events. Counts only, never names. The sample count plus
// the demo teen (and Mia, when a parent checked her in) while their check-in is active.
import type { DemoEvent } from './events'
import type { DemoState } from './demoState'
import { isActive } from './points.ts'

export function hereNow(e: DemoEvent, demo: DemoState, now = Date.now()) {
  let n = e.checkedIn
  const c = demo.checkins[e.id]
  if (c && isActive(c, e, now)) n++
  const m = demo.mia.checkins[e.id]
  if (m && isActive(m, e, now)) n++
  return n
}

// After the event ends (owner, Dec 18 2026): "checked in" = everyone who came, the demo teen and Mia included.
export const checkedInTotal = (e: DemoEvent, demo: DemoState) => e.checkedIn + (demo.checkins[e.id] ? 1 : 0) + (demo.mia.checkins[e.id] ? 1 : 0)

// A spot someone got from the waitlist replaces the kid who gave it back; a spot given back goes to
// the next kid on the waitlist (limited events), so the count stays the same.
// Counts the teen's "I'm going" and a parent's "Going with Mia" (owner, Dec 18 2026).
type Plans = { going: string[]; released: string[]; freedFor: string[] }
const mine = (e: DemoEvent, p: Plans) =>
  (p.going.includes(e.id) ? 1 : 0) - (p.freedFor.includes(e.id) ? 1 : 0) + (e.capacity && p.released.includes(e.id) && !p.going.includes(e.id) ? 1 : 0)
export const goingCount = (e: DemoEvent, demo: DemoState) => e.going + mine(e, demo) + mine(e, demo.miaPlans)
