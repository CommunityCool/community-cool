// Automatic checks for spots left and first-X prizes. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canSayGoing, claimFirstPrize, prizesLeft, spotsLabel, spotsLeft } from '../src/eventExtras.ts'

test('spots left come from the attendee limit and the going count', () => {
  assert.equal(spotsLeft(undefined, 40), null)
  assert.equal(spotsLabel(spotsLeft(27, 15)), '12 spots left')
  assert.equal(spotsLabel(spotsLeft(16, 15)), '1 spot left')
  assert.equal(spotsLabel(spotsLeft(20, 25)), 'Full')
  assert.equal(canSayGoing(0, false), false)
  assert.equal(canSayGoing(0, true), true) // already going keeps the spot
  assert.equal(canSayGoing(null, false), true)
})

test('first X to check in get a prize: once, and only while any are left', () => {
  const e = { id: 'x', firstPrize: { count: 25, prize: 'free sports drink', claimed: 23 } }
  const [s1, r1] = claimFirstPrize({ eventRewards: [] }, e, 1, 'CC-AAAA')
  assert.equal(r1?.place, 24)
  assert.equal(prizesLeft(e.firstPrize, s1.eventRewards, 'x'), 1)
  const [, again] = claimFirstPrize(s1, e, 2, 'CC-BBBB')
  assert.equal(again, null)
  const gone = { id: 'y', firstPrize: { count: 10, prize: 'sticker sheet', claimed: 10 } }
  assert.equal(claimFirstPrize({ eventRewards: [] }, gone, 1, 'C')[1], null)
  assert.equal(prizesLeft(gone.firstPrize, [], 'y'), 0)
  assert.equal(claimFirstPrize({ eventRewards: [] }, { id: 'z' }, 1, 'C')[1], null)
})

test('sample data: the going count never goes over an event’s limit', async () => {
  const { eventSeeds } = await import('../src/data/events.ts')
  for (const e of eventSeeds) if (e.capacity) assert.ok(e.going <= e.capacity, `${e.id}: ${e.going} going > limit ${e.capacity}`)
})
