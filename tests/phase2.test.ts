// Phase 2: school challenge, I'm bored, unlockable avatars, nudges, seasons.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeLeagues, challengeTable, lastWeekTable, leagueOf, schoolsIn, weekFraction, resetsAt } from '../src/schoolChallenge.ts'
import { boredPicks } from '../src/bored.ts'
import { colors, frames, isUnlocked, styles, unlocksAtLevel, usableLook, lookFromNumber } from '../src/avatars.ts'
import { canSend, nextAllowed, pickNudge, popularText, quietReason, roundupText, allOn, type SentNudge } from '../src/nudges.ts'
import { currentSeason, daysLeft, minutesOut, recapFor, recapOpen, seasonBadges, seasonPoints, seasonVisits, seasonWindow, trackStatus } from '../src/season.ts'
import { leagues, schools, quietHours } from '../src/community/sun-prairie.ts'
import type { LedgerEntry } from '../src/points.ts'

const at = (y: number, mo: number, d: number, h = 12, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime()
// Thursday Dec 10, 2026, 5 PM
const THU = at(2026, 12, 10, 17)

// ---------- School challenge ----------
test('school challenge: ranked by share of app users, not by raw totals', () => {
  const big = { id: 'big', name: 'Big', short: 'Big', placeId: 'x', league: 'high', appUsers: 2000, weeklyRate: 0.2 }
  const small = { id: 'small', name: 'Small', short: 'Small', placeId: 'y', league: 'high', appUsers: 200, weeklyRate: 0.4 }
  const rows = challengeTable([big, small], THU, { checkedInThisWeek: false }, 1)
  const b = rows.find((r) => r.id === 'big')!
  const s = rows.find((r) => r.id === 'small')!
  assert.ok(b.checkedIn > s.checkedIn, 'the big school has more check-ins in total')
  assert.equal(rows[0].id, 'small', 'but the small school ranks first: a bigger share checked in')
  assert.equal(s.rank, 1)
  for (const r of rows) assert.ok(Math.abs(r.share - r.checkedIn / r.users) < 1e-9)
})

test('school challenge: resets every Monday, and the teen counts only for their own school', () => {
  const monday = at(2026, 12, 7, 0, 0)
  assert.equal(weekFraction(monday), 0)
  const fresh = challengeTable(schools, monday, { school: 'prairie-view', checkedInThisWeek: false })
  assert.ok(fresh.every((r) => r.checkedIn === 0), 'Monday 12 AM: everyone starts at 0')
  const withMe = challengeTable(schools, monday, { school: 'prairie-view', checkedInThisWeek: true })
  assert.equal(withMe.find((r) => r.id === 'prairie-view')!.checkedIn, 1)
  assert.equal(withMe.filter((r) => r.checkedIn > 0).length, 1)
  assert.equal(new Date(resetsAt(THU)).toDateString(), new Date(at(2026, 12, 14)).toDateString())
  assert.equal(new Date(resetsAt(THU)).getHours(), 0)
  // only school names and numbers: nothing about students
  assert.deepEqual(Object.keys(fresh[0]).sort(), ['checkedIn', 'id', 'mine', 'name', 'rank', 'share', 'short', 'users'])
  assert.equal(lastWeekTable(schools, THU).length, schools.length)
})

test('school challenge: separate Middle School and High School leagues', () => {
  assert.equal(leagueOf(schools, 'prairie-view'), 'middle', 'Jordan plays in the middle school league')
  assert.deepEqual(schoolsIn(schools, 'middle').map((s) => s.short).sort(), ['Central Heights', 'Patrick Marsh', 'Prairie View'])
  assert.deepEqual(schoolsIn(schools, 'high').map((s) => s.short).sort(), ['East High', 'West High'])
  assert.equal(schools.every((s) => leagues.some((l) => l.id === s.league)), true, 'every school is in a known league')
  // a league's table only holds its own schools; ranks start at 1 in each league
  for (const l of leagues) {
    const rows = challengeTable(schoolsIn(schools, l.id), THU, { school: 'prairie-view', checkedInThisWeek: true })
    assert.equal(rows[0].rank, 1)
    assert.equal(rows.some((r) => r.mine), l.id === 'middle')
    assert.ok(lastWeekTable(schoolsIn(schools, l.id), THU)[0], 'each league has a last-week winner')
  }
  // a school's numbers are the same whichever table it's in
  const all = challengeTable(schools, THU).find((r) => r.id === 'east')!
  const high = challengeTable(schoolsIn(schools, 'high'), THU).find((r) => r.id === 'east')!
  assert.equal(all.checkedIn, high.checkedIn)
  // a 3rd league is just data: add it and its schools, and the toggle offers it
  const elem = [...leagues, { id: 'elementary', label: 'Elem', name: 'Elementary' }]
  assert.equal(activeLeagues(elem, schools).length, 2, 'no toggle option until the league has schools')
  const withElem = [...schools, { id: 'royal-oaks', name: 'Royal Oaks Elementary', short: 'Royal Oaks', placeId: 'royal-oaks', league: 'elementary', appUsers: 120, weeklyRate: 0.3 }]
  assert.equal(activeLeagues(elem, withElem).length, 3)
  assert.equal(challengeTable(schoolsIn(withElem, 'elementary'), THU).length, 1)
})

test('school challenge sample: Prairie View chases the middle school lead, about 2 points back', () => {
  const mid = schools.filter((s) => s.league === 'middle')
  for (let w = 0; w < 20; w++) {
    const thu = THU + w * 7 * 86400000
    const rows = challengeTable(mid, thu, { school: 'prairie-view', checkedInThisWeek: true })
    const pv = rows.find((r) => r.id === 'prairie-view')!
    assert.equal(pv.rank, 2, 'Prairie View is 2nd')
    const gap = rows[0].share - pv.share
    assert.ok(gap > 0.01 && gap < 0.03, `about 2 points behind (gap ${gap})`)
    assert.notEqual(lastWeekTable(mid, thu)[0].id, 'prairie-view', 'another school won last week')
  }
})

// ---------- I'm bored ----------
const spot = { lat: 43.18, lng: -89.25 }
const places: Record<string, { lat: number; lng: number }> = { near: { lat: 43.181, lng: -89.251 }, far: { lat: 43.2, lng: -89.2 } }
const ev = (id: string, startMin: number, endMin: number, placeId: string) =>
  ({ id, placeId, start: new Date(THU + startMin * 60000), end: new Date(THU + endMin * 60000) })

test('I’m bored: events in the next 2 hours, closest first', () => {
  const list = [ev('far-live', -30, 60, 'far'), ev('near-soon', 90, 180, 'near'), ev('later', 150, 200, 'near'), ev('over', -90, -5, 'near')]
  const r = boredPicks(list, THU, spot, (id) => places[id])
  assert.equal(r.mode, 'soon')
  assert.deepEqual(r.items.map((x) => x.e.id), ['near-soon', 'far-live'])
  assert.equal(r.items[1].live, true)
  assert.equal(r.items[0].startsInMin, 90)
})

test('I’m bored: nothing on soon → the next 3 upcoming events', () => {
  const list = [ev('d', 600, 700, 'near'), ev('a', 200, 300, 'far'), ev('c', 500, 600, 'near'), ev('b', 300, 400, 'near')]
  const r = boredPicks(list, THU, spot, (id) => places[id])
  assert.equal(r.mode, 'next')
  assert.deepEqual(r.items.map((x) => x.e.id), ['a', 'b', 'c'])
})

// ---------- Avatars ----------
test('avatars: some open from the start, the rest unlock by level; season items by reward track', () => {
  const open = (lvl: number) => styles.filter((x) => isUnlocked(x.unlock, lvl)).length
  assert.ok(open(0) >= 2 && open(0) < styles.length, 'a few styles open at Rookie, the rest locked')
  assert.equal(open(7), styles.length, 'everything (level-based) open at the top level')
  const frost = frames.find((f) => f.id === 'frost')!
  assert.equal(isUnlocked(frost.unlock, 7), false, 'season items need the season reward, not a level')
  assert.equal(isUnlocked(frost.unlock, 0, ['winter:1']), true)
  assert.ok(unlocksAtLevel(1).includes('Orbit style'))
  assert.ok(colors.every((c) => /^#/.test(c.a) && /^#/.test(c.b)))
  // a look with locked parts falls back to starter parts
  assert.deepEqual(usableLook({ style: 'spark', color: 'gold', frame: 'crown' }, 0), { style: 'initial', color: 'lime', frame: 'ring' })
  assert.equal(lookFromNumber(5).style, 'initial')
})

// ---------- Nudges ----------
test('nudges: quiet during school hours and at night', () => {
  assert.equal(quietReason(at(2026, 12, 10, 10), quietHours), 'school') // Thursday 10 AM
  assert.equal(quietReason(at(2026, 12, 10, 15, 45), quietHours), null) // after school
  assert.equal(quietReason(at(2026, 12, 12, 10), quietHours), null) // Saturday 10 AM
  assert.equal(quietReason(at(2026, 12, 10, 21, 5), quietHours), 'night')
  assert.equal(quietReason(at(2026, 12, 10, 6, 30), quietHours), 'night')
  assert.equal(new Date(nextAllowed(at(2026, 12, 10, 10), quietHours)).getHours() * 60 + new Date(nextAllowed(at(2026, 12, 10, 10), quietHours)).getMinutes(), 15 * 60 + 30)
})

test('nudges: max 1 a day, parents can turn kinds off, reminders the teen asked for don’t use up the day', () => {
  const now = at(2026, 12, 10, 16)
  assert.deepEqual(canSend('popular', now, [], allOn, quietHours), { ok: true })
  const sent: SentNudge[] = [{ kind: 'roundup', at: at(2026, 12, 10, 15, 40), ref: 'r' }]
  assert.equal((canSend('streak', now, sent, allOn, quietHours) as { why: string }).why, 'daily')
  assert.equal(canSend('streak', at(2026, 12, 11, 16), sent, allOn, quietHours).ok, true, 'next day is fine')
  assert.equal(canSend('plans', now, sent, allOn, quietHours).ok, true)
  assert.equal(canSend('plans', now, [{ kind: 'plans', at: now - 1000, ref: 'p' }], allOn, quietHours).ok, true)
  assert.equal((canSend('popular', now, [], { ...allOn, popular: false }, quietHours) as { why: string }).why, 'off')
  assert.equal((canSend('popular', at(2026, 12, 10, 11), [], allOn, quietHours) as { why: string }).why, 'school')
})

const e = (id: string, title: string, day: number, scene?: string) =>
  ({ id, title, scene, start: new Date(at(2026, 12, day, 16)), end: new Date(at(2026, 12, day, 18)) })

test('nudges: wording', () => {
  assert.equal(popularText(e('x', 'Open Gym: Hoops Night', 11), 41).title, '40+ people are going to Open Gym: Hoops Night tomorrow')
  const r = roundupText([e('a', 'Art Night', 8, 'paint'), e('b', 'Hoops', 9, 'basketball'), e('c', 'Bots', 9, 'robot'), e('d', 'Cooking', 10, 'cooking')], at(2026, 12, 7, 16))
  assert.equal(r.title, '4 events near you this week: painting, basketball, robotics & more')
})

test('nudges: which one fits, never the same twice', () => {
  const events = [e('pop', 'Robotics Night', 11, 'robot'), e('quiet', 'Zine Club', 11)]
  const ctx = { now: THU, events, going: [], goingCount: (x: { id: string }) => (x.id === 'pop' ? 24 : 5), streak: { count: 2, thisWeekDone: false }, sent: [] as SentNudge[] }
  const first = pickNudge(ctx)!
  assert.equal(first.kind, 'streak', 'Thursday with the streak at risk: streak first')
  const second = pickNudge({ ...ctx, sent: [{ kind: 'streak', at: THU, ref: first.ref }] })!
  assert.equal(second.kind, 'popular')
  assert.equal(second.eventId, 'pop')
  assert.equal(pickNudge({ ...ctx, streak: { count: 2, thisWeekDone: true }, going: ['pop'] }), null)
  assert.equal(pickNudge({ ...ctx, streak: { count: 2, thisWeekDone: true }, full: (x) => x.id === 'pop' }), null, 'never promotes a full event')
  const monday = pickNudge({ ...ctx, now: at(2026, 12, 7, 16), events: [e('a', 'Art', 8, 'paint')], streak: { count: 0, thisWeekDone: false } })!
  assert.equal(monday.kind, 'roundup')
})

// ---------- Seasons ----------
test('season: Winter runs December to February; recap opens in the last week', () => {
  const w = seasonWindow(currentSeason, THU)
  assert.equal(new Date(w.start).toDateString(), new Date(2026, 11, 1).toDateString())
  assert.equal(new Date(w.end).toDateString(), new Date(2027, 2, 1).toDateString())
  assert.equal(seasonWindow(currentSeason, at(2027, 1, 15)).start, w.start, 'January is the same winter')
  assert.equal(daysLeft(currentSeason, THU), 81)
  assert.equal(recapOpen(currentSeason, THU), false)
  assert.equal(recapOpen(currentSeason, at(2027, 2, 23)), true)
  assert.ok(currentSeason.track.length >= 5 && currentSeason.track.length <= 6)
})

const line = (when: number, kind: LedgerEntry['kind'], got: number, placeId = 'library'): LedgerEntry =>
  ({ at: when, eventId: 'e' + when, kind, asked: got, got, placeId })

test('season: points, reward track, badges and the recap count only this season', () => {
  const ledger = [
    line(at(2026, 11, 28), 'base', 50), // November: last season
    line(at(2026, 12, 5), 'base', 50, 'sheehan'), // a Saturday
    line(at(2026, 12, 5, 13), 'stay', 60, 'sheehan'),
    line(at(2026, 12, 9), 'base', 50),
  ]
  assert.equal(seasonPoints(ledger, currentSeason, THU), 160)
  const t = trackStatus(currentSeason, 160)
  assert.deepEqual(t.steps, ['winter:1'])
  assert.equal(t.next!.step, 2)
  const visits = seasonVisits(ledger, currentSeason, THU, () => undefined)
  assert.equal(visits.length, 2)
  const b = seasonBadges(currentSeason, visits, THU)
  assert.deepEqual(b.filter((x) => x.earned).map((x) => x.id), ['first-frost', 'snow-day'])
  const r = recapFor(currentSeason, 'Sun Prairie', ledger, THU, () => undefined, 125)
  assert.deepEqual({ title: r.title, events: r.events, points: r.points, badges: r.badges, places: r.places, minutes: r.minutesOut },
    { title: 'Your Winter in Sun Prairie', events: 2, points: 160, badges: 2, places: 2, minutes: 125 })
  assert.equal(r.topStep!.step, 1)
})

test('minutes out: real stays plus sample past visits (from their stay bonus)', () => {
  const past = { ...line(at(2026, 12, 2), 'stay', 60), past: true }
  assert.equal(minutesOut([{ at: at(2026, 12, 9), minutes: 40 }], [past]), 130)
  assert.equal(minutesOut([{ at: at(2026, 11, 9), minutes: 40 }], [past], at(2026, 12, 1)), 90)
})
