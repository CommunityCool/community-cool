// Automatic checks for the points rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  award, checkIn, checkOut, earnedToday, enterHostCode, hostCodeFor, currentMinute,
  settleStay, skipAhead, autoCheckOut, checkInWithCode, lockIn, lockInLeft, isActive, stayBonusFor, levelFor, demoBoost, endedWhileAway, AWAY_MS, type PointsState,
} from '../src/points.ts'
import { levels, rules } from '../src/rules.ts'

const T0 = new Date(2026, 11, 9, 18, 0).getTime() // 6:00 PM local
const min = (m: number) => m * 60000
const ev = (id: string, startMin = -30, endMin = 120) => ({ id, start: new Date(T0 + min(startMin)), end: new Date(T0 + min(endMin)) })
const fresh = (): PointsState => ({ lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [] })

// Check in and stay the 10 minutes it takes for the check-in points to lock in.
function mustCheckIn(s: PointsState, e: ReturnType<typeof ev>, at = T0) {
  const r = checkIn(s, e, at)
  assert.ok(r.ok, 'check-in should work')
  return lockIn(r.state, e, at + min(rules.lockInMinutes))[0]
}

test('base points: same for every event', () => {
  const s = mustCheckIn(fresh(), ev('a'))
  assert.equal(s.walletPoints, rules.basePoints)
  assert.equal(s.lifetimePoints, rules.basePoints)
})

test('one check-in per event', () => {
  const s = mustCheckIn(fresh(), ev('a'))
  const again = checkIn(s, ev('a'), T0 + min(5))
  assert.equal(again.ok, false)
})

test('only during event hours', () => {
  assert.equal(checkIn(fresh(), ev('early', 30, 120), T0).ok, false)
  assert.equal(checkIn(fresh(), ev('over', -120, -1), T0).ok, false)
})

test('stay bonus: +10 per full 15 minutes, capped at +60', () => {
  assert.equal(stayBonusFor(14), 0)
  assert.equal(stayBonusFor(15), 10)
  assert.equal(stayBonusFor(44), 20)
  assert.equal(stayBonusFor(90), 60)
  assert.equal(stayBonusFor(300), 60)
  const e = ev('a')
  let s = mustCheckIn(fresh(), e)
  ;[s] = settleStay(s, e, T0 + min(31))
  assert.equal(s.walletPoints, 50 + 20)
  ;[s] = settleStay(s, e, T0 + min(31)) // calling again gives nothing extra
  assert.equal(s.walletPoints, 70)
})

test('stay bonus stops when the event ends and at check-out', () => {
  const short = ev('short', -10, 20) // ends 20 min after check-in
  let s = mustCheckIn(fresh(), short)
  ;[s] = settleStay(s, short, T0 + min(200))
  assert.equal(s.walletPoints, 50 + 10)
  const e = ev('b')
  let t = mustCheckIn(fresh(), e)
  ;[t] = checkOut(t, e, T0 + min(16))
  ;[t] = settleStay(t, e, T0 + min(100))
  assert.equal(t.walletPoints, 50 + 10)
})

test('demo skip-ahead adds 15 minutes at a time', () => {
  const e = ev('a')
  let s = mustCheckIn(fresh(), e)
  for (let i = 0; i < 8; i++) [s] = skipAhead(s, e, T0)
  assert.equal(s.walletPoints, 50 + 60)
})

test('host code: right code works once, wrong code fails, last minute’s code still works', () => {
  const e = ev('a')
  const s = mustCheckIn(fresh(), e)
  const now = T0 + min(12)
  assert.equal(enterHostCode(s, e, '----', now).ok, false)
  const prev = hostCodeFor('a', currentMinute(now) - 1)
  const r = enterHostCode(s, e, prev, now)
  assert.ok(r.ok)
  if (r.ok) {
    assert.equal(r.state.walletPoints, 50 + rules.hostCodeBonus)
    assert.equal(enterHostCode(r.state, e, hostCodeFor('a', currentMinute(now)), now).ok, false)
  }
  assert.equal(enterHostCode(s, e, hostCodeFor('a', currentMinute(now) - 2), now).ok, false)
})

test('daily max: never more than the limit in one day, but resets the next day', () => {
  let s = fresh()
  for (const id of ['a', 'b', 'c', 'd', 'e']) s = mustCheckIn(s, ev(id))
  assert.equal(earnedToday(s, T0), rules.dailyMax)
  assert.equal(s.walletPoints, rules.dailyMax)
  const [tomorrow, got] = award(s, 'x', 'base', 50, T0 + min(24 * 60))
  assert.equal(got, 50)
  assert.equal(tomorrow.walletPoints, rules.dailyMax + 50)
})

test('levels: based on lifetime points, with progress to the next level', () => {
  assert.equal(levelFor(0).name, 'Rookie')
  assert.equal(levelFor(149).name, 'Rookie')
  assert.equal(levelFor(150).name, 'Explorer')
  const mid = levelFor(275) // Explorer 150 → Regular 400
  assert.equal(mid.number, 2)
  assert.equal(mid.toNext, 125)
  assert.equal(mid.progress, 0.5)
  const top = levelFor(999999)
  assert.equal(top.name, levels[levels.length - 1].name)
  assert.equal(top.next, null)
  assert.equal(top.progress, 1)
})

test('spending wallet points never lowers the level', () => {
  let s = demoBoost(fresh(), 500, T0)
  const before = levelFor(s.lifetimePoints).number
  s = { ...s, walletPoints: s.walletPoints - 400 } // a store purchase
  assert.equal(levelFor(s.lifetimePoints).number, before)
  assert.equal(s.walletPoints, 100)
})

test('demo boost skips the daily max and does not use it up', () => {
  const s = demoBoost(fresh(), 350, T0)
  assert.equal(s.walletPoints, 350)
  assert.equal(earnedToday(s, T0), 0)
  assert.ok(checkIn(s, ev('a'), T0).ok)
})

test('auto check-out when the event ends: stay bonus stops at the end, reason recorded', () => {
  const e = ev('auto', -30, 60)
  let s = mustCheckIn(fresh(), e)
  const [s2, ended] = autoCheckOut(s, [e], T0 + min(30))
  assert.deepEqual(ended, []) // still going
  const [s3, ended2] = autoCheckOut(s2, [e], T0 + min(200))
  assert.deepEqual(ended2, ['auto'])
  assert.equal(s3.checkins.auto.endReason, 'ended')
  assert.equal(s3.checkins.auto.endedAt, e.end.getTime()) // checked out at the end time, not later
  assert.equal(s3.checkins.auto.stay, 40) // 60 minutes stayed
  assert.deepEqual(autoCheckOut(s3, [e], T0 + min(300))[1], []) // only once
  s = s3
})

test('manual check-out keeps its reason', () => {
  const e = ev('m')
  const s = mustCheckIn(fresh(), e)
  assert.equal(checkOut(s, e, T0 + min(20))[0].checkins.m.endReason, 'manual')
})

test('follow-through: +10 only if you said I’m going; no penalty otherwise', () => {
  const e = ev('f')
  const yes = checkIn(fresh(), e, T0, { going: true })
  const no = checkIn(fresh(), e, T0)
  assert.ok(yes.ok && no.ok)
  const [y] = lockIn(yes.state, e, T0 + min(10))
  const [n] = lockIn(no.state, e, T0 + min(10))
  assert.equal(y.walletPoints, rules.basePoints + rules.followThroughBonus)
  assert.equal(n.walletPoints, rules.basePoints)
  assert.ok(y.ledger.some((l) => l.kind === 'follow'))
})

test('location off: check in with the host code instead', () => {
  const e = ev('c')
  const bad = checkInWithCode(fresh(), e, '0000' === hostCodeFor('c', currentMinute(T0)) ? '1111' : '0000', T0)
  assert.equal(bad.ok, false)
  const r = checkInWithCode(fresh(), e, hostCodeFor('c', currentMinute(T0)), T0, { going: true })
  assert.ok(r.ok)
  assert.equal(r.got, 0) // nothing until 10 minutes
  assert.equal(lockIn(r.state, e, T0 + min(10))[0].walletPoints, rules.basePoints + rules.followThroughBonus + rules.hostCodeBonus)
  assert.ok(r.state.checkins.c.viaCode && r.state.checkins.c.code)
  assert.equal(enterHostCode(r.state, e, hostCodeFor('c', currentMinute(T0)), T0).ok, false) // bonus only once
})

test('no drive-by points: nothing until 10 minutes, then the check-in points lock in', () => {
  const e = ev('d')
  const r = checkIn(fresh(), e, T0, { going: true })
  assert.ok(r.ok)
  assert.equal(r.got, 0)
  assert.equal(r.state.walletPoints, 0)
  assert.equal(lockInLeft(r.state.checkins.d, e, T0 + min(4)), 6)
  assert.equal(lockIn(r.state, e, T0 + min(9))[1], 0) // 9 minutes: still waiting
  const [locked, got] = lockIn(r.state, e, T0 + min(10))
  assert.equal(got, rules.basePoints + rules.followThroughBonus)
  assert.equal(lockIn(locked, e, T0 + min(30))[1], 0) // only once
  // settleStay (runs every few seconds) also locks in
  assert.equal(settleStay(r.state, e, T0 + min(11))[0].walletPoints, rules.basePoints + rules.followThroughBonus)
})

test('checking out (or the event ending) before 10 minutes means no points', () => {
  const e = ev('q', -30, 6) // ends 6 minutes after check-in
  const r = checkIn(fresh(), e, T0)
  assert.ok(r.ok)
  const [out] = checkOut(r.state, e, T0 + min(5))
  assert.equal(out.walletPoints, 0)
  assert.equal(lockIn(out, e, T0 + min(30))[1], 0) // can't lock in later
  const [ended] = autoCheckOut(r.state, [e], T0 + min(20))
  assert.equal(ended.walletPoints, 0)
})

test('host code entered before 10 minutes waits too; demo skip-ahead locks everything in', () => {
  const e = ev('h')
  const r = checkIn(fresh(), e, T0)
  assert.ok(r.ok)
  const code = enterHostCode(r.state, e, hostCodeFor('h', currentMinute(T0 + min(2))), T0 + min(2))
  assert.ok(code.ok)
  assert.equal(code.state.walletPoints, 0)
  const [s] = skipAhead(code.state, e, T0 + min(2)) // 17 minutes counted
  assert.equal(s.walletPoints, rules.basePoints + rules.hostCodeBonus + rules.bonusPer15Min)
})

test('stale check-ins: the saved end time wins, even when sample event times shift later', () => {
  const e = ev('s', -30, 45) // ends 45 minutes after check-in
  const r = checkIn(fresh(), e, T0)
  assert.ok(r.ok)
  assert.equal(r.state.checkins.s.endsAt, T0 + min(45))
  // 90 minutes later the sample event has slid with the clock and looks "live" again
  const shifted = ev('s', 60, 200)
  const back = T0 + min(90)
  const [out, ended] = autoCheckOut(r.state, [shifted], back)
  assert.deepEqual(ended, ['s'])
  const c = out.checkins.s
  assert.equal(c.endedAt, T0 + min(45), 'checked out at the saved end, not later')
  assert.equal(c.endReason, 'ended')
  assert.equal(c.stay, 30, '45 minutes → +30, never the 90 minutes that passed')
  assert.equal(isActive(c, shifted, back), false)
  // closed even if the event is no longer in the list at all
  assert.deepEqual(autoCheckOut(r.state, [], back)[1], ['s'])
})

test('"while you were away": only check-ins whose end passed before the app could notice', () => {
  const e = ev('w', -30, 45)
  const r = checkIn(fresh(), e, T0)
  assert.ok(r.ok)
  const c = r.state.checkins.w
  assert.equal(endedWhileAway(c, e, T0 + min(30)), false, 'still running')
  assert.equal(endedWhileAway(c, e, T0 + min(45) + 5000), false, 'just ended while the app was open (checked every 5 s)')
  assert.equal(endedWhileAway(c, e, T0 + min(45) + AWAY_MS + 1), true, 'ended while the app was closed')
  // the points earned at that check-out are reported per event, so the popup can name it
  const [, ended, got, byEvent] = autoCheckOut(r.state, [e], T0 + min(90))
  assert.deepEqual(ended, ['w'])
  assert.equal(byEvent.w, got)
  assert.equal(got, 80, '50 check-in points lock in + 30 stay bonus: the popup shows the real total')
  assert.equal(endedWhileAway({ ...c, endedAt: T0 + min(45) }, e, T0 + min(90)), false, 'already checked out')
})
