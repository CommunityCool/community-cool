// When the always-"happening now" sample events run. They're placed around the
// current time so check-in can be shown, but only within realistic hours
// (8 AM to 9 PM). Outside those hours they're scheduled at a normal time instead
// (later today before 8 AM, tomorrow after 9 PM). Tested in tests/liveTimes.test.ts.

import { atTime } from './tz.ts'

export const OPEN_HOUR = 8
export const CLOSE_HOUR = 21
const EVENING_HOUR = 18 // where they go when it's too early or too late
const Q = 15 * 60000

// Sun Prairie (Central) hours, whatever the phone's time zone
const at = (base: Date, dayOffset: number, hour: number) => atTime(base, hour, 0, dayOffset).getTime()
const floorQ = (t: number) => Math.floor(t / Q) * Q
const ceilQ = (t: number) => Math.ceil(t / Q) * Q

export function liveWindow(now: Date, minutesIn: number, minutesLeft: number) {
  const t = now.getTime()
  const dur = ceilQ((minutesIn + minutesLeft) * 60000)
  const open = at(now, 0, OPEN_HOUR)
  const close = at(now, 0, CLOSE_HOUR)
  let day = 0
  let anchor = t
  if (t < open) anchor = at(now, 0, EVENING_HOUR) // early morning: this evening
  else if (t >= close) { day = 1; anchor = at(now, 1, EVENING_HOUR) } // late night: tomorrow evening
  const dayOpen = at(now, day, OPEN_HOUR)
  const dayClose = at(now, day, CLOSE_HOUR)
  let start = Math.max(floorQ(anchor - minutesIn * 60000), dayOpen)
  let end = start + dur
  if (end > dayClose) {
    end = dayClose
    start = Math.max(dayOpen, end - dur)
  }
  return { start: new Date(start), end: new Date(end) }
}
