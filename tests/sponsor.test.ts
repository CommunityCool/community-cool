// Sponsor view numbers (owner, Dec 17 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lastsAbout, monthStats, stockLeft, under5 } from '../src/sponsor.ts'

test('any number under 5 shows as "Under 5"', () => {
  assert.equal(under5(0), 'Under 5')
  assert.equal(under5(4), 'Under 5')
  assert.equal(under5(5), '5')
  assert.equal(under5(1234), '1,234')
})

test('monthly numbers are stable, and this month only counts so far', () => {
  const now = new Date(2026, 11, 17)
  assert.deepEqual(monthStats(1, now), monthStats(1, now))
  const last = monthStats(1, now)
  const so = monthStats(0, now)
  assert.equal(last.partial, false)
  assert.ok(so.partial && so.kids < monthStats(0, new Date(2026, 11, 31)).kids)
  assert.ok(last.withParent <= last.cameIn && last.middle > 0 && last.middle < 1)
  assert.equal(monthStats(0, now, 2).cameIn, so.cameIn + 2, 'codes scanned in the demo count')
})

test('prize stock and how long it lasts', () => {
  assert.equal(stockLeft(10, 3), 32)
  assert.equal(lastsAbout(0, 10, 10), 'Out of stock')
  assert.equal(lastsAbout(21, 21, 7), 'lasts about 1 week')
  assert.equal(lastsAbout(60, 20, 14), 'lasts about 6 weeks')
})
