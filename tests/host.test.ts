// Automatic checks for host rules. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { approverFor, photoAsks, suggestScene } from '../src/hostRules.ts'
import { sunPrairie } from '../src/community/sun-prairie.ts'
import { categories } from '../src/data/categories.ts'

test('pictures match the activity in the title', () => {
  assert.equal(suggestScene('Open Gym: Volleyball', 'basketball'), 'volleyball')
  assert.equal(suggestScene('Friday Hoops', 'trail'), 'basketball')
  assert.equal(suggestScene('Teen Smash Bros tournament', 'books'), 'controller')
  assert.equal(suggestScene('Books & Pizza Club', 'books'), 'books-pizza')
  assert.equal(suggestScene('Babysitting & first aid basics', 'gears'), 'first-aid')
  assert.equal(suggestScene('Something new', 'paint'), 'paint') // no keyword: category picture
})

test('approval goes to the host’s own organization, whatever the kind of event', async () => {
  const { hosts, hostById } = await import('../src/data/hosts.ts')
  for (const h of hosts) assert.ok(approverFor(sunPrairie, h), `${h.id} has an approving organization`)
  assert.equal(approverFor(sunPrairie, hostById.dana)?.id, 'parks')
  assert.equal(approverFor(sunPrairie, hostById.lee)?.name, 'Community Schools')
  // sample events and waiting submissions are approved by their host's organization
  const { eventSeeds } = await import('../src/data/events.ts')
  for (const e of eventSeeds) assert.equal(e.approverId, hostById[e.hostId].orgId, e.id)
  const { samplePending } = await import('../src/data/samplePending.ts')
  for (const s of samplePending(Date.now())) assert.equal(s.approverId, hostById[s.hostId].orgId, s.id)
  assert.ok(!sunPrairie.approvers.some((a) => /Community Ed/.test(a.name)), 'renamed to Community Schools')
})

test('no-photo count includes the teen only when checked in with that setting', () => {
  const base = photoAsks('hoops-night', false, 'group')
  assert.equal(photoAsks('hoops-night', true, 'group').back, base.back)
  assert.equal(photoAsks('hoops-night', true, 'back').back, base.back + 1)
})
