// Automatic checks for approver and Safety-team rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decide, queueFor, reviewRemoval, toSeed, visible, adminRemovePhoto } from '../src/admin.ts'
import { isHidden } from '../src/family.ts'
import type { Submission } from '../src/hostRules.ts'

const T = new Date(2026, 11, 10, 15, 0).getTime()
const sub = (id: string, approverId: string): Submission => ({
  id, hostId: 'dana', title: 'Open Gym: Volleyball', category: 'open-gym', scene: 'volleyball', placeId: 'east-high',
  day: 3, start: '18:00', end: '20:00', grades: 'Grades 6–12', blurb: 'Bump, set, spike.', approverId, status: 'pending', at: T,
})

test('each organization only sees its own queue', () => {
  const subs = [sub('a', 'parks'), sub('b', 'library'), { ...sub('c', 'parks'), status: 'approved' as const }]
  assert.deepEqual(queueFor(subs, 'parks').map((s) => s.id), ['a'])
  assert.deepEqual(queueFor(subs, 'library').map((s) => s.id), ['b'])
})

test('an org cannot approve another org’s event, and decisions happen once', () => {
  const s = { submissions: [sub('a', 'parks')] }
  assert.equal(decide(s, 'a', 'library', true).submissions[0].status, 'pending')
  const ok = decide(s, 'a', 'parks', true)
  assert.equal(ok.submissions[0].status, 'approved')
  assert.equal(decide(ok, 'a', 'parks', false, 'x').submissions[0].status, 'approved')
  assert.equal(decide(s, 'a', 'parks', false, 'Needs more details').submissions[0].note, 'Needs more details')
})

test('approved events keep their date when viewed days later', () => {
  assert.deepEqual(toSeed(sub('a', 'parks'), T).when, { day: 3, start: '18:00', end: '20:00' })
  assert.deepEqual(toSeed(sub('a', 'parks'), T + 2 * 86400000).when, { day: 1, start: '18:00', end: '20:00' })
})

test('taken-down events and suspended hosts’ events are hidden', () => {
  const ev = [{ id: 'e1', hostId: 'dana' }, { id: 'e2', hostId: 'priya' }, { id: 'e3', hostId: 'lee' }]
  assert.deepEqual(visible(ev, ['e2'], ['lee']).map((e) => e.id), ['e1'])
})

test('Safety review: keep removed, or put the photo back', () => {
  const s = { removals: [{ photoId: 'p', eventId: 'e', at: T, reason: 'r', status: 'pending' as const }] }
  assert.equal(isHidden(reviewRemoval(s, 'p', true), 'p'), true)
  assert.equal(isHidden(reviewRemoval(s, 'p', false), 'p'), false)
  assert.equal(isHidden(adminRemovePhoto({ removals: [] }, 'q', 'e', T), 'q'), true)
})
