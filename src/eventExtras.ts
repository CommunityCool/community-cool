// Optional extras a host can add to an event (Phase 1.5, owner asked):
// an attendee limit ("12 spots left") and a prize for every kid who checks in.
// Plain functions, tested in tests/eventExtras.test.ts.

export type EventPrize = {
  item: string // what every kid gets, e.g. "free sports drink"
  count: number // how many the host brings: must cover the event's full limit
  sponsor?: string // optional: the business that provides it (counts in that sponsor's stats)
}

// Prize rule (owner, Dec 2026): a prize only if there's one for every kid who can come.
// The count must cover the full limit; an event with no limit can't offer a physical prize.
export const prizeCoversEveryone = (capacity: number | undefined, count: number) => !!capacity && count >= capacity

export const prizeLabel = (p: EventPrize) => `Prize for everyone who checks in: ${p.item}${p.sponsor ? ` (from ${p.sponsor})` : ''}`

// Spots are counted from "I'm going". null = no limit.
export function spotsLeft(capacity: number | undefined, going: number): number | null {
  if (!capacity) return null
  return Math.max(0, capacity - going)
}

export function spotsLabel(left: number | null): string | null {
  if (left === null) return null
  return left === 0 ? 'Full' : `${left} spot${left === 1 ? '' : 's'} left`
}

// A full event can't take new "I'm going" taps; people already going keep their spot.
export const canSayGoing = (left: number | null, alreadyGoing: boolean) => alreadyGoing || left === null || left > 0

// The submit form's prize check (owner, Dec 17 2026): a prize needs a set limit, and enough for all of it.
export function prizeProblem(capacity: number | undefined, count: number): string | null {
  if (!capacity) return 'Prizes need a set spot limit, so every kid who checks in gets one. Add a spot limit above.'
  if (count < capacity) return `Add more prizes: ${capacity} spots means ${capacity} prizes, so everyone who checks in gets one.`
  return null
}
