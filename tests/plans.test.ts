// Going, waitlists, "Still going?", reminders and notifications (owner, Dec 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  allowed, checkOpens, confirmBy, dueReminder, leave, manualChoices, needsStillGoing, noShows, notifOff, pickNewPosted,
  promote, releaseUnconfirmed, reminderNotice, whenPhrase, type PlanState,
} from '../src/plans.ts'

const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m) // December 2026
const ev = (id: string, d: number, h: number, m = 0, capacity?: number) => ({ id, title: id, start: at(d, h, m), end: at(d, h + 2, m), capacity, category: 'open-gym' as const })
const plan = (p: Partial<PlanState> = {}): PlanState => ({ going: [], waitlist: [], stillGoing: [], released: [], remindersShown: [], remindMe: {}, ...p })

test('reminder wording comes from the real date and time', () => {
  const now = at(17, 15).getTime()
  assert.equal(whenPhrase(at(17, 19, 15), now), 'tonight at 7:15 PM')
  assert.equal(whenPhrase(at(17, 16), now), 'today at 4:00 PM')
  assert.equal(whenPhrase(at(18, 16), now), 'tomorrow at 4:00 PM')
  assert.equal(whenPhrase(at(19, 13), now), 'Saturday at 1:00 PM')
  // an event tonight never says "tomorrow" (owner's bug)
  const tonight = ev('girls', 17, 19, 15)
  assert.equal(reminderNotice(tonight, 'hour', at(17, 18, 15).getTime(), 'East High').title, 'girls starts in 1 hour')
  assert.equal(reminderNotice(tonight, 'hour', at(17, 18, 15).getTime(), 'East High').body, 'Tonight at 7:15 PM · East High')
  assert.equal(reminderNotice(ev('t', 18, 16), 'eve', at(17, 19).getTime(), 'Library').title, 't is tomorrow at 4:00 PM')
  assert.match(reminderNotice(tonight, 'hour', at(17, 18, 15).getTime(), 'East High', 'Jordan').title, /^Reminder: Jordan is going to girls/)
})

test('automatic reminders: the evening before and 1 hour before, each once', () => {
  const e = ev('x', 18, 16)
  assert.equal(dueReminder(e, at(17, 18).getTime(), []), null)
  assert.equal(dueReminder(e, at(17, 19, 5).getTime(), []), 'eve')
  assert.equal(dueReminder(e, at(17, 19, 5).getTime(), ['x:eve']), null)
  assert.equal(dueReminder(e, at(18, 15, 10).getTime(), ['x:eve']), 'hour')
  assert.equal(dueReminder(e, at(18, 16, 1).getTime(), []), null, 'started: no reminder')
})

test('reminder button choices: "day before" only when the event isn’t today', () => {
  assert.deepEqual(manualChoices(ev('a', 17, 19), at(17, 9).getTime()), ['dayOf'])
  assert.deepEqual(manualChoices(ev('a', 18, 19), at(17, 9).getTime()), ['dayOf', 'dayBefore'])
})

test('taking back "I’m going" clears every reminder and answer, so going again starts fresh', () => {
  const s = plan({ going: ['x'], stillGoing: ['x'], remindersShown: ['x:eve', 'x:hour', 'y:hour'], remindMe: { x: ['dayOf'], y: ['dayOf'] } })
  const out = leave(s, 'x')
  assert.deepEqual(out.going, [])
  assert.deepEqual(out.stillGoing, [])
  assert.deepEqual(out.remindersShown, ['y:hour'])
  assert.deepEqual(out.remindMe, { y: ['dayOf'] })
  // going again: the 1-hour reminder is due again, with the right words
  const again = { ...out, going: ['x'] }
  assert.equal(dueReminder(ev('x', 17, 19), at(17, 18, 10).getTime(), again.remindersShown), 'hour')
})

test('"Still going?": limited events only, on the day; no answer by 2 hours before gives the spot back', () => {
  const e = ev('lim', 17, 18, 0, 20)
  const open = ev('open', 17, 18)
  const s = plan({ going: ['lim', 'open'] })
  assert.equal(needsStillGoing(e, s, at(16, 20).getTime(), 0), false, 'not the day before')
  assert.equal(needsStillGoing(e, s, at(17, 9).getTime(), 0), true)
  assert.equal(needsStillGoing(open, s, at(17, 9).getTime(), 0), false, 'no limit: no check')
  assert.equal(needsStillGoing(e, { ...s, stillGoing: ['lim'] }, at(17, 9).getTime(), 0), false)
  assert.equal(new Date(confirmBy(e, 0)).getHours(), 16)
  const [kept] = releaseUnconfirmed({ ...s, stillGoing: ['lim'] }, [e, open], at(17, 16, 30).getTime(), 0)
  assert.deepEqual(kept.going, ['lim', 'open'], 'answered yes: keeps the spot')
  const [next, out] = releaseUnconfirmed(s, [e, open], at(17, 16, 30).getTime(), 0)
  assert.deepEqual(out, ['lim'])
  assert.deepEqual(next.going, ['open'], 'unlimited events never lose the spot')
  assert.deepEqual(next.released, ['lim'])
})

test('quiet no-show rule: after 2 no-shows at limited events, confirm a day ahead', () => {
  const past = [ev('a', 10, 16, 0, 20), ev('b', 12, 16, 0, 20), ev('c', 13, 16)]
  const now = at(17, 9).getTime()
  assert.equal(noShows(past, ['a', 'b', 'c'], [], now), 2, 'unlimited events don’t count')
  assert.equal(noShows(past, ['a', 'b'], ['a'], now), 1, 'checked in: not a no-show')
  const e = ev('lim', 18, 18, 0, 20)
  assert.equal(new Date(confirmBy(e, 2)).getDate(), 17, 'a day ahead')
  assert.equal(new Date(checkOpens(e, 2)).getDate(), 17)
  assert.equal(needsStillGoing(e, plan({ going: ['lim'] }), at(17, 9).getTime(), 2), true)
  assert.equal(needsStillGoing(e, plan({ going: ['lim'] }), at(17, 9).getTime(), 0), false)
})

test('waitlist: a freed spot goes to the next kid automatically', () => {
  const s = plan({ waitlist: ['full'] })
  const p = promote(s, 'full')
  assert.deepEqual(p.waitlist, [])
  assert.deepEqual(p.going, ['full'])
  assert.equal(promote(plan(), 'full').going.length, 0, 'not on the waitlist: nothing happens')
})

test('notifications: off until the teen says yes; kinds need both the teen and the parent', () => {
  const all = { reminders: true, stillGoing: true, newPosted: true }
  assert.equal(allowed('reminders', notifOff, all), false)
  const on = { ...notifOff, on: true }
  assert.equal(allowed('reminders', on, all), true)
  assert.equal(allowed('reminders', on, { ...all, reminders: false }), false)
  assert.equal(allowed('newPosted', { ...on, kinds: { ...on.kinds, newPosted: false } }, all), false)
})

test('"new one posted": only kinds you’ve been to, not switched off, about once a week', () => {
  const now = at(17, 16).getTime()
  const events = [{ ...ev('art', 20, 16), category: 'art' as const }, ev('gym', 19, 18)]
  assert.equal(pickNewPosted(events, { now, triedCats: ['open-gym'], offCats: [], going: [], sent: [] })?.id, 'gym')
  assert.equal(pickNewPosted(events, { now, triedCats: ['open-gym'], offCats: ['open-gym'], going: [], sent: [] }), null)
  assert.equal(pickNewPosted(events, { now, triedCats: ['open-gym'], offCats: [], going: [], sent: [{ at: now - 86400000, ref: 'new:x' }] }), null)
  assert.equal(pickNewPosted(events, { now, triedCats: ['open-gym'], offCats: [], going: [], sent: [{ at: now - 8 * 86400000, ref: 'new:gym' }] }), null, 'never the same twice')
})

test('reminders switched on after their time are skipped, never sent late; previews say when they would arrive', async () => {
  const { skipPassed, arrivesAt, dueReminder } = await import('../src/plans.ts')
  const { zoned } = await import('../src/tz.ts')
  const e = { id: 'x', title: 'X', start: zoned(2026, 11, 18, 19, 15), end: zoned(2026, 11, 18, 21, 0) }
  const now = zoned(2026, 11, 18, 15, 0).getTime() // 3 PM the same day: the 7 PM evening-before reminder has passed
  assert.equal(dueReminder(e, now, []), 'eve', 'without the fix it would pop right away')
  const s = skipPassed({ remindersShown: [] as string[] }, [e], ['x'], now)
  assert.deepEqual(s.remindersShown, ['x:eve'])
  assert.equal(dueReminder(e, now, s.remindersShown), null)
  assert.equal(dueReminder(e, zoned(2026, 11, 18, 18, 20).getTime(), s.remindersShown), 'hour', 'the 1-hour reminder still comes')
  assert.equal(arrivesAt(zoned(2026, 11, 18, 18, 15).getTime(), now), 'Sample · this would arrive at 6:15 PM')
  assert.equal(arrivesAt(zoned(2026, 11, 19, 19, 0).getTime(), now), 'Sample · this would arrive tomorrow at 7:00 PM')
})
