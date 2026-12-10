// Automatic checks for the Store rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blocker, left, makeCode, markUsed, redeem } from '../src/store.ts'

const T = new Date(2026, 11, 10, 15, 0).getTime()
const wallet = (pts: number) => ({ walletPoints: pts, lifetimePoints: pts + 1000, redemptions: [] as never[] })
const pizza = { id: 'slice', cost: 200, stock: 20 }

test('redeeming spends wallet points, never lifetime points (level stays)', () => {
  const r = redeem(wallet(505), pizza, T, 'CC-ABCD')
  assert.ok(r.ok)
  if (r.ok) {
    assert.equal(r.state.walletPoints, 305)
    assert.equal(r.state.lifetimePoints, 1505)
    assert.equal(r.redemption.status, 'ready')
  }
})

test('cannot spend points you do not have', () => {
  const r = redeem(wallet(150), pizza, T, 'CC-ABCD')
  assert.equal(r.ok, false)
  assert.equal(blocker(wallet(150), pizza), 'Need 50 more pts')
})

test('sold out and per-teen limits', () => {
  assert.equal(blocker(wallet(9999), { id: 'tee', cost: 600, stock: 0 }), 'Sold out')
  const tix = { id: 'tix', cost: 300, stock: 20, limit: 1 }
  const r = redeem(wallet(9999), tix, T, 'CC-AAAA')
  assert.ok(r.ok)
  if (r.ok) {
    assert.equal(blocker(r.state, tix), 'Limit 1 per teen')
    assert.equal(left(r.state, tix), 19)
  }
})

test('a prize can be marked used only once', () => {
  const r = redeem(wallet(505), pizza, T, 'CC-ABCD')
  assert.ok(r.ok)
  if (r.ok) {
    const used = markUsed(r.state, r.redemption.id, T + 1000)
    assert.equal(used.redemptions[0].status, 'used')
    const again = markUsed(used, r.redemption.id, T + 5000)
    assert.equal(again.redemptions[0].usedAt, T + 1000)
  }
})

test('codes are short and avoid look-alike characters', () => {
  for (let i = 0; i < 200; i++) assert.match(makeCode(), /^CC-[A-HJKMNP-Z2-9]{4}$/)
})
