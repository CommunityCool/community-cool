// Turns the sample event list into real dates/times relative to today.

import { eventSeeds, type EventSeed } from './data/events'
import { liveWindow } from './liveTimes'
import { at, ordinaryDay } from './dates'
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
      return { ...e, start: at(e.when.day, e.when.start), end: at(e.when.day, e.when.end) }
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}

export const isLive = (e: DemoEvent, now = new Date()) => e.start <= now && now < e.end

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function dayLabel(d: Date, now = new Date()) {
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (sameDay(d, now)) return 'Today'
  if (sameDay(d, tomorrow)) return 'Tomorrow'
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
}

export function timeRange(e: DemoEvent) {
  const f = (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  return `${f(e.start)} – ${f(e.end)}`
}
