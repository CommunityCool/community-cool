// Automatic checks for spots left and prizes for everyone. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canSayGoing, prizeCoversEveryone, prizeLabel, spotsLabel, spotsLeft } from '../src/eventExtras.ts'

test('spots left come from the attendee limit and the going count', () => {
  assert.equal(spotsLeft(undefined, 40), null)
  assert.equal(spotsLabel(spotsLeft(27, 15)), '12 spots left')
  assert.equal(spotsLabel(spotsLeft(16, 15)), '1 spot left')
  assert.equal(spotsLabel(spotsLeft(20, 25)), 'Full')
  assert.equal(canSayGoing(0, false), false)
  assert.equal(canSayGoing(0, true), true) // already going keeps the spot
  assert.equal(canSayGoing(null, false), true)
})

test('prizes only when everyone gets one: the count covers the full limit; no limit, no physical prize', () => {
  assert.equal(prizeCoversEveryone(32, 32), true)
  assert.equal(prizeCoversEveryone(32, 40), true)
  assert.equal(prizeCoversEveryone(32, 20), false)
  assert.equal(prizeCoversEveryone(undefined, 100), false)
  assert.equal(prizeLabel({ item: 'free sports drink', count: 20 }), 'Prize for everyone who checks in: free sports drink')
  assert.equal(prizeLabel({ item: 'free scoop', count: 20, sponsor: 'Prairie Scoops' }), 'Prize for everyone who checks in: free scoop (from Prairie Scoops)')
})

test('sample data: every event with a prize has a limit, and enough prizes for all of it', async () => {
  const { eventSeeds } = await import('../src/data/events.ts')
  const withPrize = eventSeeds.filter((e) => e.prize)
  assert.ok(withPrize.length >= 2)
  for (const e of withPrize) assert.ok(prizeCoversEveryone(e.capacity, e.prize!.count), `${e.id}: ${e.prize!.count} prizes for limit ${e.capacity}`)
  assert.equal(eventSeeds.find((e) => e.id === 'hoops-night')!.prize, undefined, 'drop-in, no limit: no prize')
})

test('sample data: the going count never goes over an event’s limit', async () => {
  const { eventSeeds } = await import('../src/data/events.ts')
  for (const e of eventSeeds) if (e.capacity) assert.ok(e.going <= e.capacity, `${e.id}: ${e.going} going > limit ${e.capacity}`)
})
