import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isHoliday, ordinaryDay } from '../src/dates.ts'
import { eventSeeds } from '../src/data/events.ts'
import { samplePending } from '../src/data/samplePending.ts'

const dec12 = new Date(2026, 11, 12, 15, 0) // the day the owner spotted Kickball on Christmas Eve
const dateOf = (now: Date, day: number) => { const d = new Date(now); d.setDate(d.getDate() + day); return d }

test('holiday sample dates move to the nearest ordinary day', () => {
  assert.equal(dateOf(dec12, ordinaryDay(12, dec12)).getDate(), 23) // Dec 24 → Wed Dec 23
  assert.equal(dateOf(dec12, ordinaryDay(13, dec12)).getDate(), 26) // Dec 25 → Sat Dec 26
  const o = dateOf(dec12, ordinaryDay(19, dec12)); assert.deepEqual([o.getMonth(), o.getDate()], [11, 30]) // Dec 31 → Dec 30
  const j = dateOf(dec12, ordinaryDay(20, dec12)); assert.deepEqual([j.getMonth(), j.getDate()], [0, 2]) // Jan 1 → Jan 2
  assert.equal(ordinaryDay(5, dec12), 5) // ordinary days stay put
})

test('never moved to today or earlier', () => {
  const dec23 = new Date(2026, 11, 23, 15, 0)
  assert.equal(ordinaryDay(1, dec23), 3) // Dec 24, Dec 25 are holidays → Dec 26
})

test('no sample event or sample request lands on Dec 24, 25, 31 or Jan 1, whatever day the demo is shown', () => {
  for (let i = 0; i < 366; i++) {
    const now = new Date(2026, 0, 1 + i, 15, 0)
    for (const e of eventSeeds) {
      if (!('day' in e.when)) continue
      const d = dateOf(now, ordinaryDay(e.when.day, now))
      assert.ok(!isHoliday(d) || e.when.day < 1, `${e.id} on ${d.toDateString()} (today ${now.toDateString()})`)
    }
    for (const s of samplePending(now.getTime())) assert.ok(!isHoliday(dateOf(new Date(s.at), s.day)), `${s.id} from ${now.toDateString()}`)
  }
})
