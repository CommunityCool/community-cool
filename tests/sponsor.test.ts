// Sponsor view numbers (owner, Dec 17–18 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allMonths, exact, lastsAbout, monthsSinceJoined, monthStats, prizeLeft, prizeWhere, setAside, showStat, startingShopPrizes, fewer5 } from '../src/sponsor.ts'
import { zoned } from '../src/tz.ts'

test('"Fewer than 5" is only for counts of 1–4 kids; 0 is 0; other numbers are exact', () => {
  assert.equal(fewer5(0), '0')
  assert.equal(fewer5(1), 'Fewer than 5')
  assert.equal(fewer5(4), 'Fewer than 5')
  assert.equal(fewer5(5), '5')
  assert.equal(fewer5(1234), '1,234')
  assert.equal(exact(3), '3')
  assert.equal(showStat('cameIn', 3), 'Fewer than 5')
  assert.equal(showStat('visits', 3), '3')
  assert.equal(showStat('logoViews', 2570), '2,570')
})

test('monthly numbers are stable, and this month only counts so far', () => {
  const now = zoned(2026, 11, 17, 12)
  assert.deepEqual(monthStats(1, now), monthStats(1, now))
  const last = monthStats(1, now)
  const so = monthStats(0, now)
  assert.equal(last.partial, false)
  assert.ok(so.partial && so.kids < monthStats(0, zoned(2026, 11, 31, 12)).kids)
  assert.ok(last.withParent <= last.cameIn && last.visits >= last.cameIn, 'each kid once a month; visits count repeats')
  const r = last.reach
  assert.ok(Math.abs(r.elementary + r.middle + r.high - 1) < 1e-9 && r.elementary > 0 && r.high > 0, 'elementary · middle · high')
  assert.equal(monthStats(0, now, 2).cameIn, so.cameIn + 2, 'codes scanned in the demo count')
})

test('All time: every month since the sponsor joined (July 2026), this month last and "so far"', () => {
  const now = zoned(2026, 11, 18, 12)
  assert.equal(monthsSinceJoined(now), 5)
  const ms = allMonths(now)
  assert.equal(ms.length, 6)
  assert.equal(ms[0].month.getTime(), zoned(2026, 6, 1).getTime())
  assert.ok(ms[5].partial && ms.slice(0, 5).every((m) => !m.partial))
})

test('My shop prizes: how many left, where used, and "set aside" wording', () => {
  const [scoop, sundae] = startingShopPrizes
  assert.equal(prizeWhere(scoop), 'For events you sponsor')
  assert.equal(prizeWhere(sundae), 'In the Store · 300 points')
  assert.equal(prizeLeft(scoop, 3), 25, 'Store redemptions only count against Store prizes')
  assert.equal(prizeLeft(sundae, 3), 5)
  assert.equal(setAside('free single scoop', 30), '30 scoops set aside')
  assert.equal(lastsAbout(0, 10, 10), 'Out of stock')
  assert.equal(lastsAbout(21, 21, 7), 'lasts about 1 week')
  assert.equal(lastsAbout(60, 20, 14), 'lasts about 6 weeks')
})
