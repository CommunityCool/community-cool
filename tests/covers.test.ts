// Automatic checks for poster covers. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock, coverStyleFor, fitSize, shortTitle, tileWord, variant } from '../src/covers.ts'

test('each kind of event gets its own cover style; games get a scoreboard', () => {
  assert.equal(coverStyleFor({ category: 'sports', game: { team: 'east', vs: 'Verona', home: true, sport: 'Girls basketball' } }), 'scoreboard')
  assert.equal(coverStyleFor({ category: 'sports' }), 'league')
  assert.equal(coverStyleFor({ category: 'open-gym' }), 'dropin')
  const styles = new Set((['park', 'open-gym', 'sports', 'art', 'workshop', 'parade', 'library', 'museum'] as const).map((c) => coverStyleFor({ category: c })))
  assert.equal(styles.size, 8)
  assert.equal(coverStyleFor({ category: 'art', cover: 'gig' }), 'gig') // a host can pick another style
})

test('short titles drop the repeated words', () => {
  assert.equal(shortTitle('Open Gym: Hoops Night'), 'Hoops Night')
  assert.equal(shortTitle('Middle School Open Gym: 3-on-3'), '3-on-3')
  assert.equal(shortTitle('Cardinals Girls Basketball: Home Game'), 'Girls Basketball')
  assert.equal(shortTitle('Teen Night at Explore: Clay & Paint'), 'Clay & Paint')
})

test('variation is stable and type fits', () => {
  assert.equal(variant('hoops-night', 3), variant('hoops-night', 3))
  assert.ok(fitSize('Robotics') > fitSize('Babysitting'))
  assert.ok(fitSize('A') <= 40)
  // a long title gets smaller type so it fits the height, not just the width
  const long = 'Babysitting & First Aid Basics'
  const f = fitSize(long, { charWidth: 0.82, maxHeight: 26 })
  assert.ok(f * 0.82 * 'Babysitting'.length <= 86)
  assert.ok(fitSize('Coding Club', { charWidth: 0.82, maxHeight: 26 }) > f)
  assert.deepEqual(clock(new Date(2026, 11, 10, 19, 15)), { time: '7:15', ampm: 'PM' })
})

test('small tiles say what the event is, not a letter', () => {
  assert.equal(tileWord({ title: 'Open Gym: Futsal', scene: 'soccer' }), 'FUTSAL')
  assert.equal(tileWord({ title: 'Open Gym: Volleyball', scene: 'volleyball' }), 'VOLLEYBALL')
  assert.equal(tileWord({ title: 'Open Gym: Hoops Night', scene: 'basketball' }), 'BASKETBALL')
  assert.equal(tileWord({ title: 'Teen Video Game Tournament', scene: 'controller' }), 'GAMING')
  assert.equal(tileWord({ title: 'Teen Sticker Design Lab', scene: 'stickers' }), 'STICKERS')
  assert.equal(tileWord({ title: 'Intro to Robotics Workshop', scene: 'robot' }), 'ROBOTICS')
  assert.equal(tileWord({ title: 'Family Science Night', scene: 'gears' }), 'SCIENCE')
  assert.ok(tileWord({ title: 'Something New' }).length > 1)
})

test('activities match the kind of event; a combination that doesn’t fit gets the plain cover', async () => {
  const { activitiesFor, fitsKind } = await import('../src/activities.ts')
  assert.deepEqual(activitiesFor['open-gym'], ['basketball', 'volleyball', 'futsal', 'pickleball'])
  assert.equal(coverStyleFor({ category: 'open-gym', scene: 'basketball' }), 'dropin')
  assert.equal(coverStyleFor({ category: 'open-gym', scene: 'clay' }), 'plain')
  assert.equal(coverStyleFor({ category: 'open-gym', scene: 'other' }), 'plain')
  assert.equal(coverStyleFor({ category: 'other' }), 'plain')
  const { eventSeeds } = await import('../src/data/events.ts')
  for (const e of eventSeeds) assert.ok(fitsKind(e.category, e.scene), `${e.id}: ${e.category} + ${e.scene}`)
})
