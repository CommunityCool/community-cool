// Hosts editing and canceling (owner, Dec 17 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyEdit, canceledShows, changeNotice, editable, notesFor } from '../src/hostChanges.ts'
import { prizeProblem } from '../src/eventExtras.ts'
import { photoReviewer } from '../src/admin.ts'

const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m)
const ev = { id: 'x', title: 'Open Gym: Volleyball', blurb: 'Bring shoes.', placeId: 'east-high', start: at(18, 18), end: at(18, 20) }
const names: Record<string, string> = { 'east-high': 'East High', 'west-high': 'West High' }

test('edits apply to the event; date, time and place changes make one short notice', () => {
  const moved = applyEdit(ev, { start: '18:30', end: '20:30' })
  assert.equal(moved.start.getHours() * 60 + moved.start.getMinutes(), 18 * 60 + 30)
  assert.equal(changeNotice(ev, moved, (id) => names[id]), 'Time changed: now 6:30 PM')
  const placed = applyEdit(ev, { placeId: 'west-high' })
  assert.equal(changeNotice(ev, placed, (id) => names[id]), 'Place changed: now West High')
  const nextDay = applyEdit(ev, { dayShift: 1 })
  assert.equal(changeNotice(ev, nextDay, (id) => names[id]), 'Date changed: now Sat, Dec 19 at 6:00 PM')
  assert.equal(changeNotice(ev, applyEdit(ev, { blurb: 'New words' }), (id) => names[id]), '', 'description only: nobody is notified')
})

test('after the start, only the description can change', () => {
  assert.equal(editable(ev, at(18, 17).getTime()), 'all')
  assert.equal(editable(ev, at(18, 18, 5).getTime()), 'description')
})

test('a canceled event stays for the rest of that day, then disappears', () => {
  const c = { reason: 'Weather', at: at(18, 9).getTime() }
  assert.equal(canceledShows(c, at(18, 23, 59).getTime()), true)
  assert.equal(canceledShows(c, at(19, 0, 1).getTime()), false)
})

test('notes go to the teen and the parent only when the teen is going', () => {
  assert.deepEqual(notesFor(false, 'x', 't', 'b', 1), [])
  const n = notesFor(true, 'x', 'Canceled — sorry! Hoops', 'Reason: Weather', 1)
  assert.deepEqual(n.map((x) => x.to), ['teen', 'parent'])
  assert.match(n[1].title, /^Jordan’s event/)
})

test('submit form prize check: needs a limit, and enough for all of it', () => {
  assert.match(prizeProblem(undefined, 50)!, /need a set spot limit/)
  assert.match(prizeProblem(30, 20)!, /30 spots means 30 prizes/)
  assert.equal(prizeProblem(30, 30), null)
})

test('photo reports go to the host’s organization first; Community Cool is the backstop', () => {
  const now = at(18, 12).getTime()
  const dana = { kind: 'adult' as const, orgId: 'parks' }
  assert.equal(photoReviewer({ at: now - 3600000 }, dana, now), 'parks')
  assert.equal(photoReviewer({ at: now - 49 * 3600000 }, dana, now), 'community-cool', 'not handled in 48 hours')
  assert.equal(photoReviewer({ at: now }, { kind: 'org', orgId: 'museum' }, now), 'community-cool', 'about an organization’s own staff')
})
