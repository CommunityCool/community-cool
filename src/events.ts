// Turns the sample event list into real dates/times relative to today.

import { eventSeeds, type EventSeed } from './data/events'
import { liveWindow } from './liveTimes'
import { at, ordinaryDay } from './dates'
import { addDays, fmtDay, fmtTime, sameDay as sameTzDay } from './tz'
import { t } from './i18n.ts'
export { at }

export type DemoEvent = EventSeed & { start: Date; end: Date }

export function buildEvents(now = new Date(), extra: EventSeed[] = []): DemoEvent[] {
  // sample events skip holidays (dates.ts); a host's own approved event keeps the day they picked
  const samples = eventSeeds.map((e) => ('day' in e.when ? { ...e, when: { ...e.when, day: ordinaryDay(e.when.day, now) } } : e))
  return [...samples, ...extra]
    .map((e) => {
      if ('live' in e.when) {
        // placed around now, but only within realistic hours (see liveTimes.ts)
        const { start, end } = liveWindow(now, e.when.minutesIn, e.when.minutesLeft)
        return { ...e, start, end }
      }
      return { ...e, start: at(e.when.day, e.when.start, now), end: at(e.when.day, e.when.end, now) }
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}

export const isLive = (e: DemoEvent, now = new Date()) => e.start <= now && now < e.end

// Days and times are Sun Prairie (Central) time, whatever the phone is set to (src/tz.ts)
export const sameDay = (a: Date, b: Date) => sameTzDay(a, b)

export function dayLabel(d: Date, now = new Date()) {
  if (sameDay(d, now)) return t('Today')
  if (sameDay(d, addDays(now, 1))) return t('Tomorrow')
  return fmtDay(d, { weekday: 'long', month: 'short', day: 'numeric' })
}

export function timeRange(e: { start: Date; end: Date }) {
  return `${fmtTime(e.start)} – ${fmtTime(e.end)}`
}
