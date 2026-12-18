// Automatic checks for weekly streaks, badges and the past-week demo helper. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkIn, lockIn, earnedToday, enterHostCode, hostCodeFor, currentMinute, skipAhead, type PointsState } from '../src/points.ts'
import { addPastWeek, badgesFor, mondayOf, PAST_WEEK_POINTS, visitsFrom, weeklyStreak } from '../src/progress.ts'

const day = (y: number, m: number, d: number, h = 18) => new Date(y, m - 1, d, h).getTime()
const NOW = day(2026, 12, 10) // Thursday Dec 10, 2026
const fresh = (): PointsState & { redemptions: { at: number }[] } => ({ lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [], redemptions: [] })
const noCat = () => undefined

test('weeks start on Monday', () => {
  assert.equal(mondayOf(NOW).getDate(), 7)
  assert.equal(mondayOf(day(2026, 12, 13)).getDate(), 7) // Sunday belongs to the same week
  assert.equal(mondayOf(day(2026, 12, 14)).getDate(), 14)
})

test('streak counts weeks in a row, not days', () => {
  // two events in one week still count as one week
  assert.equal(weeklyStreak([day(2026, 12, 8), day(2026, 12, 9)], NOW).count, 1)
  const s = weeklyStreak([day(2026, 11, 24), day(2026, 12, 2), day(2026, 12, 9)], NOW)
  assert.equal(s.count, 3)
  assert.equal(s.thisWeekDone, true)
  assert.equal(s.weeks.length, 6)
  assert.deepEqual(s.weeks.map((w) => w.done), [false, false, false, true, true, true])
})

test('streak stays alive until the week ends, then breaks after a missed week', () => {
  const lastTwoWeeks = [day(2026, 11, 26), day(2026, 12, 3)]
  const s = weeklyStreak(lastTwoWeeks, NOW) // nothing yet this week: still 2, not lost
  assert.equal(s.count, 2)
  assert.equal(s.thisWeekDone, false)
  assert.equal(s.endsAt.getDate(), 14) // ends Monday Dec 14 at midnight
  assert.equal(weeklyStreak(lastTwoWeeks, day(2026, 12, 15)).count, 0) // missed a whole week
  assert.equal(weeklyStreak(lastTwoWeeks, day(2026, 12, 15)).best, 2)
})

test('past-week helper adds 350 points a week earlier each time, without using the daily max', () => {
  let s = fresh()
  s = addPastWeek(s, NOW)
  assert.equal(PAST_WEEK_POINTS, 350)
  assert.equal(s.walletPoints, 350)
  assert.equal(earnedToday(s, NOW), 0)
  assert.equal(weeklyStreak(visitsFrom(s.ledger, noCat).map((v) => v.at), NOW).count, 1)
  s = addPastWeek(addPastWeek(s, NOW), NOW)
  const visits = visitsFrom(s.ledger, noCat)
  assert.equal(visits.length, 9)
  assert.equal(weeklyStreak(visits.map((v) => v.at), NOW).count, 3)
  assert.ok(visits.every((v) => v.at < mondayOf(NOW).getTime()))
})

test('badges: first check-in, code, explorer, streak, full stay', () => {
  const start = (id: string) => ({ id, start: new Date(NOW - 30 * 60000), end: new Date(NOW + 150 * 60000) })
  let s = fresh()
  let b = badgesFor(s, [], weeklyStreak([], NOW))
  assert.equal(b.filter((x) => x.earned).length, 0)

  const r = checkIn(s, start('a'), NOW)
  assert.ok(r.ok)
  s = { ...s, ...lockIn(r.state, start('a'), NOW + 10 * 60000)[0] } // points lock in at 10 minutes
  const cat = (id: string) => (id === 'a' ? 'sports' as const : undefined)
  let v = visitsFrom(s.ledger, cat)
  b = badgesFor(s, v, weeklyStreak(v.map((x) => x.at), NOW))
  assert.deepEqual(b.filter((x) => x.earned).map((x) => x.id), ['first'])
  assert.equal(b.find((x) => x.id === 'explorer')!.have, 1)

  const code = enterHostCode(s, start('a'), hostCodeFor('a', currentMinute(NOW + 10 * 60000)), NOW + 10 * 60000)
  assert.ok(code.ok)
  s = { ...s, ...code.state }
  const e = start('a')
  for (let i = 0; i < 6; i++) s = { ...s, ...skipAhead(s, e, NOW)[0] }

  s = addPastWeek(addPastWeek(s, NOW), NOW) // 2 earlier weeks + this week = 3 in a row, 3 kinds
  v = visitsFrom(s.ledger, cat)
  b = badgesFor(s, v, weeklyStreak(v.map((x) => x.at), NOW))
  const got = b.filter((x) => x.earned).map((x) => x.id)
  for (const id of ['first', 'code', 'explorer', 'streak3', 'stayer']) assert.ok(got.includes(id as never), id)
  assert.ok(!got.includes('prize'))
  assert.ok(badgesFor({ ...s, redemptions: [{ at: NOW }] }, v, weeklyStreak([], NOW)).find((x) => x.id === 'prize')!.earned)
})

test('Welcome back: a check-in after 2+ weeks with none is a comeback, and can happen again', async () => {
  const { isComeback, comebacks, canAddBreak, addBreak } = await import('../src/progress.ts')
  const { zoned } = await import('../src/tz.ts')
  const thu = zoned(2026, 11, 17, 16).getTime() // Thu Dec 17 2026
  const wk = 7 * 864e5
  assert.equal(isComeback([thu], thu), false, 'a first-ever check-in is not a comeback')
  assert.equal(isComeback([thu - wk, thu], thu), false, 'last week: streak alive')
  assert.equal(isComeback([thu - 2 * wk, thu], thu), false, 'one empty week is not enough')
  assert.equal(isComeback([thu - 3 * wk, thu], thu), true, '2 empty weeks: welcome back')
  assert.equal(isComeback([thu - 3 * wk, thu, thu + 864e5], thu + 864e5), false, 'only the first check-in that week')
  assert.equal(comebacks([thu - 9 * wk, thu - 3 * wk, thu]), 2, 'earned again on a later comeback')
  assert.ok(canAddBreak([], thu) && !canAddBreak([thu - wk], thu))
  const s = addBreak({ lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [] } as any, thu)
  assert.equal(isComeback([...s.ledger.map((l: any) => l.at), thu], thu), true, 'demo helper sets up a comeback')
})
