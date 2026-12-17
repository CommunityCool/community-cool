// What an event is about (its "activity"). Each one has a label and one icon from
// the Lucide icon set (lucide.dev, ISC license): the ONLY icons the app uses.
// The activity also picks the words on poster covers. No drawings.

import type { CategoryId } from './data/categories'

export const scenes = {
  basketball: { label: 'Basketball', icon: 'basketball' },
  volleyball: { label: 'Volleyball', icon: 'volleyball' },
  soccer: { label: 'Soccer', icon: 'goal' },
  futsal: { label: 'Futsal', icon: 'goal' },
  pickleball: { label: 'Pickleball', icon: 'circle-dot' },
  kickball: { label: 'Kickball', icon: 'circle-dot' },
  stickers: { label: 'Stickers / crafts', icon: 'sticker' },
  controller: { label: 'Video games', icon: 'gamepad' },
  books: { label: 'Books / reading', icon: 'book' },
  'books-pizza': { label: 'Books + pizza', icon: 'pizza' },
  code: { label: 'Coding / tech', icon: 'code' },
  robot: { label: 'Robotics / STEM', icon: 'bot' },
  trail: { label: 'Parks / trails', icon: 'trees' },
  running: { label: 'Running / fitness', icon: 'footprints' },
  clay: { label: 'Clay / pottery', icon: 'amphora' },
  paint: { label: 'Painting / murals', icon: 'palette' },
  comics: { label: 'Comics / drawing', icon: 'pen' },
  'first-aid': { label: 'First aid / safety', icon: 'first-aid' },
  cooking: { label: 'Cooking', icon: 'chef' },
  gears: { label: 'Workshop / hands-on', icon: 'wrench' },
  parade: { label: 'Parade / festival', icon: 'party' },
  blocks: { label: 'Museum / play', icon: 'blocks' },
  other: { label: 'Other', icon: 'sparkles' }, // host typed its own activity name (plain cover)
} as const

export type SceneId = keyof typeof scenes

export const defaultScene: Record<CategoryId, SceneId> = {
  park: 'trail', 'open-gym': 'basketball', sports: 'soccer', art: 'paint',
  workshop: 'gears', parade: 'parade', library: 'books', museum: 'blocks', other: 'other',
}

// Small icon for each category (chips, map sheet)
export const categoryIcon: Record<CategoryId, string> = {
  park: 'trees', 'open-gym': 'basketball', sports: 'trophy', art: 'palette',
  workshop: 'wrench', parade: 'party', library: 'library', museum: 'landmark', other: 'sparkles',
}
