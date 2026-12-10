// Automatic checks: sample "live" events stay within 8 AM–9 PM. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liveWindow } from '../src/liveTimes.ts'

const day = (h: number, m = 0) => new Date(2026, 11, 10, h, m)
const inHours = (w: { start: Date; end: Date }) =>
  w.start.getHours() >= 8 && (w.end.getHours() < 21 || (w.end.getHours() === 21 && w.end.getMinutes() === 0)) &&
  w.start.toDateString() === w.end.toDateString()

test('during the day, the event is happening now', () => {
  const now = day(15, 10)
  const w = liveWindow(now, 35, 100)
  assert.ok(w.start <= now && now < w.end)
  assert.ok(inHours(w))
})

test('every time of day stays within 8 AM to 9 PM', () => {
  for (let h = 0; h < 24; h++) for (const m of [0, 7, 30, 52]) {
    const now = day(h, m)
    for (const [a, b] of [[35, 100], [20, 95], [15, 105]]) {
      const w = liveWindow(now, a, b)
      assert.ok(inHours(w), `${h}:${m} → ${w.start.toTimeString()}–${w.end.toTimeString()}`)
      const isOpen = h >= 8 && h < 21
      assert.equal(w.start <= now && now < w.end, isOpen, `live at ${h}:${m}?`)
    }
  }
})

test('late at night it moves to tomorrow evening; early morning to this evening', () => {
  const late = liveWindow(day(23, 30), 35, 100)
  assert.equal(late.start.getDate(), 11)
  assert.equal(late.start.getHours(), 17)
  const early = liveWindow(day(6, 0), 35, 100)
  assert.equal(early.start.getDate(), 10)
  assert.equal(early.start.getHours(), 17)
})

test('just after opening it starts at 8 AM; near closing it ends at 9 PM', () => {
  assert.equal(liveWindow(day(8, 10), 35, 100).start.getHours(), 8)
  const w = liveWindow(day(20, 50), 35, 100)
  assert.equal(w.end.getHours(), 21)
  assert.ok(w.start <= day(20, 50))
})
