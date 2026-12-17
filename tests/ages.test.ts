// Age tags and the "Who it's for" filter (owner, Dec 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ageTags, defaultLevels, matchesLevels, tagLevels } from '../src/ages.ts'
import { gradesAllow } from '../src/family.ts'

test('every sample event has exactly one known age tag, including some K–5 and family events', async () => {
  const { eventSeeds } = await import('../src/data/events.ts')
  for (const e of eventSeeds) assert.ok((ageTags as readonly string[]).includes(e.grades), `${e.id}: ${e.grades}`)
  assert.ok(eventSeeds.filter((e) => e.grades === 'Grades K–5').length >= 3)
  assert.ok(eventSeeds.filter((e) => e.grades === 'All ages').length >= 5)
})

test('defaults: a teen sees their level + all ages (K–5 hidden); a chaperone parent sees elementary + all ages', () => {
  const teen = defaultLevels(8)
  assert.deepEqual(teen, ['middle', 'all'])
  assert.equal(matchesLevels('Grades K–5', teen), false)
  assert.equal(matchesLevels('Grades 6–12', teen), true)
  assert.equal(matchesLevels('All ages', teen), true)
  const mia = defaultLevels(4)
  assert.deepEqual(mia, ['elementary', 'all'])
  assert.equal(matchesLevels('Grades K–5', mia), true)
  assert.equal(matchesLevels('Grades 6–8', mia), false)
  assert.equal(matchesLevels('Grades 9–12', ['high']), true)
  assert.deepEqual(tagLevels('Grades 6–12'), ['middle', 'high'])
  assert.equal(matchesLevels('Grades K–5', []), true, 'nothing picked = everything')
})

test('chaperone check reads "Grades K–5"', () => {
  assert.equal(gradesAllow('Grades K–5', 4), true)
  assert.equal(gradesAllow('Grades K–5', 6), false)
  assert.equal(gradesAllow('Grades 6–8', 4), false)
})
