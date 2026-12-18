// "Here now" sample counts (owner, Dec 18 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { eventSeeds } from '../src/data/events.ts'

test('no event shows "0 here now" while live, and never more than its spot limit or going', () => {
  for (const e of eventSeeds) {
    assert.ok(e.checkedIn > 0, `${e.id} has a here-now count`)
    if (e.capacity) assert.ok(e.checkedIn <= e.capacity, `${e.id} stays within its spot limit`)
    assert.ok(e.checkedIn <= e.going, `${e.id} not more here than going`)
  }
  assert.equal(eventSeeds.find((e) => e.id === 'girls-bball')!.checkedIn, 27)
})

test('checking in adds 1, checking out takes it back, checking in again adds nothing', async () => {
  const { hereNow } = await import('../src/counts.ts')
  const now = Date.now()
  const e = { id: 'x', checkedIn: 27, start: new Date(now - 3600e3), end: new Date(now + 3600e3) } as any
  const demo = (checkins: any) => ({ checkins, mia: { checkins: {} } }) as any
  assert.equal(hereNow(e, demo({}), now), 27)
  const c = { eventId: 'x', at: now - 60e3, endedAt: null }
  assert.equal(hereNow(e, demo({ x: c }), now), 28)
  assert.equal(hereNow(e, demo({ x: { ...c, endedAt: now } }), now), 27)
  assert.equal(hereNow(e, demo({ x: { ...c, endedAt: null } }), now), 28) // "Check in again" reuses the same check-in
})
