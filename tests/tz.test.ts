// Sun Prairie time: every event time is Central (America/Chicago), whatever zone the phone is in.
// These checks use exact UTC moments, so they pass in any time zone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, atTime, centralStamp, dayNo, fmtDay, fmtTime, hm, sameDay, wall, zoned } from '../src/tz.ts'
import { googleCalendarUrl } from '../src/calendar.ts'

test('Central wall time: 11 PM UTC on Dec 10 is 5 PM in Sun Prairie', () => {
  const t = Date.UTC(2026, 11, 10, 23, 0)
  const w = wall(t)
  assert.deepEqual([w.y, w.mo, w.d, w.h, w.mi, w.dow], [2026, 11, 10, 17, 0, 4])
  assert.equal(fmtTime(t), '5:00 PM')
  assert.equal(fmtDay(t), 'Thu, Dec 10')
  assert.equal(hm(t), '17:00')
})

test('zoned() finds the moment for a Sun Prairie date and time, across daylight saving', () => {
  assert.equal(zoned(2026, 11, 10, 17, 0).getTime(), Date.UTC(2026, 11, 10, 23, 0)) // CST = UTC−6
  assert.equal(zoned(2026, 6, 4, 21, 0).getTime(), Date.UTC(2026, 6, 5, 2, 0)) // CDT = UTC−5
  // the day clocks spring forward (Mar 8 2026): 6 PM is still 6 PM
  assert.equal(wall(zoned(2026, 2, 8, 18, 0)).h, 18)
  assert.equal(wall(addDays(zoned(2026, 2, 7, 18, 0), 1)).h, 18)
})

test('a late evening in Sun Prairie is still the same Sun Prairie day (not tomorrow in UTC)', () => {
  const ten = zoned(2026, 11, 10, 22, 0) // 4 AM Dec 11 in UTC
  assert.ok(sameDay(ten, zoned(2026, 11, 10, 8, 0)))
  assert.equal(dayNo(atTime(ten, 0, 0, 1)) - dayNo(ten), 1)
})

test('Add to calendar: Google gets Central wall times and names America/Chicago', () => {
  const start = zoned(2026, 11, 10, 17, 0), end = zoned(2026, 11, 10, 19, 0)
  assert.equal(centralStamp(start), '20261210T170000')
  const u = new URL(googleCalendarUrl({ id: 'x', title: 'Teen Art Night', start, end, place: 'Library', about: 'Sample' }))
  assert.equal(u.searchParams.get('dates'), '20261210T170000/20261210T190000')
  assert.equal(u.searchParams.get('ctz'), 'America/Chicago')
})
