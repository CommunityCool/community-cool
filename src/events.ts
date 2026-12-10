// Turns the sample event list into real dates/times relative to today.

import { eventSeeds, type EventSeed } from './data/events'

export type DemoEvent = EventSeed & { start: Date; end: Date }

function at(day: number, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  d.setDate(d.getDate() + day)
  return d
}

export function buildEvents(now = new Date(), extra: EventSeed[] = []): DemoEvent[] {
  return [...eventSeeds, ...extra]
    .map((e) => {
      if ('live' in e.when) {
        // round to quarter hours so times look like real event times
        const q = 15 * 60000
        const start = new Date(Math.floor((now.getTime() - e.when.minutesIn * 60000) / q) * q)
        const end = new Date(Math.ceil((now.getTime() + e.when.minutesLeft * 60000) / q) * q)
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
