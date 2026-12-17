// The Winter Season (Phase 2). To start the next season: copy this file (e.g. spring.ts),
// change the values, and point `currentSeason` in src/season.ts at it. Nothing else changes.
import type { Season } from '../season.ts'

export const winter: Season = {
  id: 'winter',
  name: 'Winter Season',
  short: 'Winter',
  startMonth: 11, // December (months count from 0)
  lengthMonths: 3, // December, January, February
  icon: 'snowflake',
  // The season's own look: icy blue → violet, on deep navy
  look: { a: '#9be7ff', b: '#8b7dff', deep: '#0c1530', glow: '#9be7ff55' },
  // Badges that only exist this season
  badges: [
    { id: 'first-frost', name: 'First Frost', how: 'Check in at any event this winter', icon: 'snowflake', need: 1, measure: 'visits' },
    { id: 'snow-day', name: 'Snow Day', how: 'Go to an event on a Saturday or Sunday', icon: 'sun', need: 1, measure: 'weekend' },
    { id: 'warm-up', name: 'Warm-Up', how: 'Go to 5 events this winter', icon: 'flame', need: 5, measure: 'visits' },
    { id: 'wanderer', name: 'Winter Wanderer', how: 'Visit 4 different places this winter', icon: 'pin', need: 4, measure: 'places' },
    { id: 'polar-streak', name: 'Polar Streak', how: 'Keep a 4-week streak this winter', icon: 'mountain', need: 4, measure: 'streak' },
  ],
  // The season reward track: season points (earned since the season started) unlock each step.
  track: [
    { step: 1, points: 100, name: 'Frost avatar frame', detail: 'Shows up in your avatar picker', kind: 'avatar' },
    { step: 2, points: 250, name: 'Aurora avatar color', detail: 'Shows up in your avatar picker', kind: 'avatar' },
    { step: 3, points: 450, name: 'Free hot cocoa', detail: 'Morning Mug Café (sample sponsor)', kind: 'pickup' },
    { step: 4, points: 700, name: 'Winter sticker sheet', detail: 'Pick up at the Public Library', kind: 'pickup' },
    { step: 5, points: 1000, name: '1-hour arcade pass', detail: 'Pixel Plaza Arcade (sample sponsor)', kind: 'pickup' },
    { step: 6, points: 1400, name: 'Community Cool beanie', detail: 'Pick up at Community Schools · plus a gold stamp on your recap', kind: 'pickup' },
  ],
}
