// Which activities go with which kind of event (owner, Dec 17 2026: "fix odd covers").
// The submit form only offers these (plus "Other"); a kind + activity that doesn't fit gets the plain cover.
// Tested in tests/covers.test.ts.
import type { CategoryId } from './data/categories'
import { defaultScene, type SceneId } from './scenes.ts'

export const activitiesFor: Record<CategoryId, SceneId[]> = {
  'open-gym': ['basketball', 'volleyball', 'futsal', 'pickleball'],
  sports: ['basketball', 'volleyball', 'soccer', 'futsal', 'pickleball', 'kickball', 'running'],
  park: ['trail', 'running', 'kickball', 'paint'],
  art: ['paint', 'clay', 'comics', 'stickers'],
  workshop: ['gears', 'code', 'robot', 'first-aid', 'cooking'],
  parade: ['parade'],
  library: ['books', 'books-pizza', 'comics', 'stickers', 'controller', 'code'],
  museum: ['blocks', 'robot', 'paint', 'clay'],
  other: [], // "Other" kinds always get the plain cover
}

// Does this activity belong to this kind of event?
export const fitsKind = (category: CategoryId, scene?: string) =>
  activitiesFor[category].includes((scene ?? defaultScene[category]) as SceneId)
