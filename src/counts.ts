// The numbers shown on events. Counts only, never names. The sample count plus
// the demo teen (and Mia, when a parent checked her in) while their check-in is active.
import type { DemoEvent } from './events'
import type { DemoState } from './demoState'
import { isActive } from './points'

export function hereNow(e: DemoEvent, demo: DemoState, now = Date.now()) {
  let n = e.checkedIn
  const c = demo.checkins[e.id]
  if (c && isActive(c, e, now)) n++
  const m = demo.mia.checkins[e.id]
  if (m && isActive(m, e, now)) n++
  return n
}

// A spot the teen got from the waitlist replaces the kid who gave it back; a spot the teen gave back goes to
// the next kid on the waitlist (limited events), so the count stays the same.
export const goingCount = (e: DemoEvent, demo: DemoState) =>
  e.going + (demo.going.includes(e.id) ? 1 : 0) - (demo.freedFor.includes(e.id) ? 1 : 0) + (e.capacity && demo.released.includes(e.id) && !demo.going.includes(e.id) ? 1 : 0)
