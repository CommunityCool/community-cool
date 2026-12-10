// Automatic checks for the family rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addRemovalReason, gradesAllow, isHidden, NO_REASON, noteCheckOut, requestRemoval } from '../src/family.ts'
import { checkIn, lockIn } from '../src/points.ts'

const T = new Date(2026, 11, 10, 15, 0).getTime()

test('grade ranges: younger kids only at events that include their grade', () => {
  assert.equal(gradesAllow('All ages', 4), true)
  assert.equal(gradesAllow('Grades 6–12', 4), false)
  assert.equal(gradesAllow('Grades 6–12', 8), true)
  assert.equal(gradesAllow('Ages 11–15', 4), false) // about age 9
  assert.equal(gradesAllow('Ages 11–15', 7), true) // about age 12
})

test('a removal request hides the photo right away, once', () => {
  let s = { removals: [] as ReturnType<typeof requestRemoval<{ removals: never[] }>>['removals'] }
  assert.equal(isHidden(s, 'p1'), false)
  s = requestRemoval(s, 'p1', 'e1', 'My child is in this photo', T)
  assert.equal(isHidden(s, 'p1'), true)
  assert.equal(s.removals[0].status, 'pending')
  const again = requestRemoval(s, 'p1', 'e1', 'Something else', T + 1)
  assert.equal(again.removals.length, 1)
})

test('chaperone check-ins credit the child, not the teen', () => {
  const teen = { lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [] }
  const mia = { lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [] }
  const e = { id: 'family-build', start: new Date(T - 600000), end: new Date(T + 3600000) }
  const r = checkIn(mia, e, T)
  assert.ok(r.ok)
  if (r.ok) assert.equal(lockIn(r.state, e, T + 10 * 60000)[0].walletPoints, 50) // after 10 minutes
  assert.equal(teen.walletPoints, 0)
})

test('"left at" alerts only reach the parent if they turned them on', () => {
  const off = { leftAlerts: { jordan: false, mia: false }, parentAlerts: [] }
  const a = { kid: 'jordan' as const, eventId: 'e', at: 5, reason: 'ended' as const }
  assert.equal(noteCheckOut(off, a)[1], null)
  assert.equal(noteCheckOut(off, a)[0].parentAlerts.length, 0)
  const on = { ...off, leftAlerts: { jordan: true, mia: false } }
  const [s, sent] = noteCheckOut(on, a)
  assert.deepEqual(sent, a)
  assert.equal(s.parentAlerts.length, 1)
})

test('one tap hides a photo; the reason can be added later', () => {
  const s = requestRemoval({ removals: [] }, 'p1', 'e1', NO_REASON, 1)
  assert.ok(isHidden(s, 'p1'))
  const s2 = addRemovalReason(s, 'p1', 'My child is in this photo')
  assert.equal(s2.removals[0].reason, 'My child is in this photo')
  assert.ok(isHidden(s2, 'p1'))
})
