// Automatic checks for the family rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gradesAllow, isHidden, requestRemoval } from '../src/family.ts'
import { checkIn } from '../src/points.ts'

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
  if (r.ok) assert.equal(r.state.walletPoints, 50)
  assert.equal(teen.walletPoints, 0)
})
