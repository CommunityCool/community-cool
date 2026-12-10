// "I'm bored" (Phase 2): one tap shows what's on in the next 2 hours, closest first.
// If nothing is on, the next 3 upcoming events. Tested in tests/phase2.test.ts.
//
// "Closest" is measured from the teen's school (a place they picked when signing up), NOT from
// the phone's location: the app promises it checks location only when you tap Check in.

import { distanceMeters } from './geo.ts'

type Ev = { id: string; start: Date; end: Date; placeId: string }
type Spot = { lat: number; lng: number }

export const BORED_WINDOW_MIN = 120

export type BoredPick<E> = { e: E; meters: number; live: boolean; startsInMin: number }

export function boredPicks<E extends Ev>(events: E[], now: number, from: Spot, placeOf: (id: string) => Spot):
  { mode: 'soon' | 'next'; items: BoredPick<E>[] } {
  const pick = (e: E): BoredPick<E> => ({
    e,
    meters: distanceMeters(from, placeOf(e.placeId)),
    live: e.start.getTime() <= now && now < e.end.getTime(),
    startsInMin: Math.max(0, Math.round((e.start.getTime() - now) / 60000)),
  })
  const soon = events
    .filter((e) => e.end.getTime() > now && e.start.getTime() <= now + BORED_WINDOW_MIN * 60000)
    .map(pick)
    .sort((a, b) => a.meters - b.meters || a.e.start.getTime() - b.e.start.getTime())
  if (soon.length) return { mode: 'soon', items: soon }
  const next = events
    .filter((e) => e.start.getTime() > now)
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 3)
    .map(pick)
  return { mode: 'next', items: next }
}
