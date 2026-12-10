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

test('every category routes to exactly one approver', () => {
  for (const c of categories) {
    const owners = sunPrairie.approvers.filter((a) => a.approves.includes(c.id))
    assert.equal(owners.length, 1, c.id)
  }
  assert.equal(approverFor(sunPrairie, 'open-gym')?.id, 'parks')
  assert.equal(approverFor(sunPrairie, 'library')?.id, 'library')
  assert.equal(approverFor(sunPrairie, 'sports')?.id, 'district')
})

test('no-photo count includes the teen only when checked in with that setting', () => {
  const base = photoAsks('hoops-night', false, 'none')
  assert.equal(photoAsks('hoops-night', true, 'none').none, base.none + 1)
  assert.equal(photoAsks('hoops-night', true, 'group').none, base.none)
  assert.equal(photoAsks('hoops-night', true, 'back').back, base.back + 1)
})
