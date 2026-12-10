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

export const goingCount = (e: DemoEvent, demo: DemoState) => e.going + (demo.going.includes(e.id) ? 1 : 0)
