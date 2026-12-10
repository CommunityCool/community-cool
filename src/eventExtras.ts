// Optional extras a host can add to an event (Phase 1.5, owner asked):
// an attendee limit ("12 spots left") and "first X to check in get a prize".
// Plain functions, tested in tests/eventExtras.test.ts.

export type FirstPrize = {
  count: number // how many prizes (the first X to check in)
  prize: string // e.g. "free sports drink"
  claimed: number // sample: already given out before the demo teen arrives
}

// A prize won at an event (shown on the check-in and the Me tab).
export type EventReward = { eventId: string; place: number; prize: string; code: string; at: number }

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

export function prizesLeft(fp: FirstPrize | undefined, rewards: EventReward[], eventId: string): number | null {
  if (!fp) return null
  const mine = rewards.some((r) => r.eventId === eventId) ? 1 : 0
  return Math.max(0, fp.count - fp.claimed - mine)
}

// Called right after a successful check-in. Gives the prize if any are left (once per event).
export function claimFirstPrize<S extends { eventRewards: EventReward[] }>(
  s: S, e: { id: string; firstPrize?: FirstPrize }, now: number, code: string,
): [S, EventReward | null] {
  const fp = e.firstPrize
  if (!fp || s.eventRewards.some((r) => r.eventId === e.id)) return [s, null]
  if (fp.claimed >= fp.count) return [s, null]
  const r: EventReward = { eventId: e.id, place: fp.claimed + 1, prize: fp.prize, code, at: now }
  return [{ ...s, eventRewards: [...s.eventRewards, r] }, r]
}
