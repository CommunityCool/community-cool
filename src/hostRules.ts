import type { CoverStyle, Game } from './covers'
// Host rules (which org approves an event, which picture fits it), written as
// plain functions so they can be tested automatically (tests/host.test.ts).
import type { CategoryId } from './data/categories'
import type { Community } from './community/sun-prairie'

// Picture keywords, checked in order (first match wins). Keep pictures matching the activity.
const sceneWords: [RegExp, string][] = [
  [/volley/i, 'volleyball'],
  [/basket|hoops?\b|3-on-3/i, 'basketball'],
  [/soccer|futsal/i, 'soccer'],
  [/kickball/i, 'kickball'],
  [/sticker|craft|bracelet|button/i, 'stickers'],
  [/video game|gaming|e-?sports|smash|mario|controller/i, 'controller'],
  [/book.*pizza|pizza.*book/i, 'books-pizza'],
  [/book|read|writ|poetry/i, 'books'],
  [/cod(e|ing)|program|tech|app\b|website/i, 'code'],
  [/robot|stem|lego robot/i, 'robot'],
  [/hike|trail|nature|bird|walk|clean ?up/i, 'trail'],
  [/run|5k|race|track|fitness|yoga|workout/i, 'running'],
  [/clay|pottery|ceramic/i, 'clay'],
  [/paint|mural|chalk/i, 'paint'],
  [/comic|anime|manga|draw|sketch/i, 'comics'],
  [/first aid|cpr|babysit|safety/i, 'first-aid'],
  [/cook|bak(e|ing)|kitchen|food/i, 'cooking'],
  [/parade|festival|fair|fireworks/i, 'parade'],
  [/block|lego|build/i, 'blocks'],
  [/workshop|maker|wood|fix/i, 'gears'],
]

export function suggestScene(title: string, fallback: string) {
  for (const [re, scene] of sceneWords) if (re.test(title)) return scene
  return fallback
}

// Every category is approved by exactly one organization in the city.
export function approverFor(c: Community, category: CategoryId) {
  return c.approvers.find((a) => a.approves.includes(category))
}

// How many people checked in here asked hosts not to photograph them (counts only, no names).
export function photoAsks(eventId: string, teenHere: boolean, teenSetting: string) {
  let h = 5
  for (const ch of eventId) h = (h * 31 + ch.charCodeAt(0)) % 997
  const none = 1 + (h % 3) + (teenHere && teenSetting === 'none' ? 1 : 0)
  const back = h % 2 + (teenHere && teenSetting === 'back' ? 1 : 0)
  return { none, back }
}

export type Submission = {
  id: string
  hostId: string
  title: string
  category: CategoryId
  scene: string // activity (see src/scenes.ts)
  cover?: CoverStyle // older submissions only (hosts now always get their category's cover)
  coverVariant?: number // 0–2: which of the category cover's color/pattern variants the host picked
  game?: Game // school games get a scoreboard cover
  placeId: string
  day: number // days from the day it was sent
  start: string // "HH:MM"
  end: string
  grades: string
  blurb: string
  approverId: string
  status: 'pending' | 'approved' | 'rejected'
  at: number
  note?: string // reason, when declined
}

export type HostPhoto = { id: string; eventId: string; scene: string; variant: number; caption: string; at: number }
