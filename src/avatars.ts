// Unlockable avatars (Phase 2). Kids build an avatar from a style, a color and a frame.
// Some are open from the start; the rest unlock as they level up (or from the season reward
// track), and locked ones are shown so kids see what's coming. No photos of kids, ever.
// Tested in tests/phase2.test.ts; drawn by components/Avatar.tsx.

import { levels } from './rules.ts'
import { t } from './i18n.ts'

export type StyleId = 'initial' | 'mono' | 'orbit' | 'pixel' | 'wave' | 'prism' | 'spark'
export type ColorId = 'lime' | 'ocean' | 'ember' | 'grape' | 'mint' | 'candy' | 'sunset' | 'chrome' | 'midnight' | 'gold' | 'aurora'
export type FrameId = 'none' | 'ring' | 'dash' | 'neon' | 'stars' | 'hex' | 'crown' | 'frost'

// How an item unlocks: a level (index into rules.levels) or a season reward (season id + track step).
export type Unlock = { level: number } | { season: string; step: number }
type Item<Id> = { id: Id; name: string; unlock: Unlock }

export const styles: Item<StyleId>[] = [
  { id: 'initial', name: 'Initial', unlock: { level: 0 } },
  { id: 'mono', name: 'Outline', unlock: { level: 0 } },
  { id: 'orbit', name: 'Orbit', unlock: { level: 1 } },
  { id: 'pixel', name: 'Pixel', unlock: { level: 2 } },
  { id: 'wave', name: 'Wave', unlock: { level: 3 } },
  { id: 'prism', name: 'Prism', unlock: { level: 4 } },
  { id: 'spark', name: 'Spark', unlock: { level: 6 } },
]

// Two-color gradients (a → b)
export const colors: (Item<ColorId> & { a: string; b: string })[] = [
  { id: 'lime', name: 'Lime', a: '#c6ff3d', b: '#1fbf75', unlock: { level: 0 } },
  { id: 'ocean', name: 'Ocean', a: '#3dd6ff', b: '#3b5bff', unlock: { level: 0 } },
  { id: 'ember', name: 'Ember', a: '#ff7a3d', b: '#ff3d8b', unlock: { level: 0 } },
  { id: 'grape', name: 'Grape', a: '#b48cff', b: '#5b2be0', unlock: { level: 1 } },
  { id: 'mint', name: 'Mint', a: '#8affd6', b: '#14a3a3', unlock: { level: 2 } },
  { id: 'candy', name: 'Candy', a: '#ff9de2', b: '#8b5cff', unlock: { level: 3 } },
  { id: 'sunset', name: 'Sunset', a: '#ffd23d', b: '#ff3d5a', unlock: { level: 4 } },
  { id: 'chrome', name: 'Chrome', a: '#f5f5f7', b: '#6b6b78', unlock: { level: 5 } },
  { id: 'midnight', name: 'Midnight', a: '#4f6bff', b: '#0b0b2a', unlock: { level: 6 } },
  { id: 'gold', name: 'Gold', a: '#ffe58a', b: '#c48a12', unlock: { level: 7 } },
  { id: 'aurora', name: 'Aurora', a: '#7dffcf', b: '#7d5cff', unlock: { season: 'winter', step: 2 } },
]

export const frames: Item<FrameId>[] = [
  { id: 'none', name: 'No frame', unlock: { level: 0 } },
  { id: 'ring', name: 'Ring', unlock: { level: 0 } },
  { id: 'dash', name: 'Dashed', unlock: { level: 1 } },
  { id: 'neon', name: 'Neon', unlock: { level: 3 } },
  { id: 'stars', name: 'Stars', unlock: { level: 5 } },
  { id: 'hex', name: 'Hexagon', unlock: { level: 6 } },
  { id: 'crown', name: 'Legend', unlock: { level: 7 } },
  { id: 'frost', name: 'Frost', unlock: { season: 'winter', step: 1 } },
]

export type AvatarLook = { style: StyleId; color: ColorId; frame: FrameId }
export const defaultLook: AvatarLook = { style: 'initial', color: 'lime', frame: 'ring' }

// Older saves and the sample family use a number (0-7): map it to a starter look.
const starterColors: ColorId[] = ['lime', 'ocean', 'ember', 'grape', 'mint', 'candy', 'sunset', 'midnight']
export const lookFromNumber = (n: number): AvatarLook => ({ style: 'initial', color: starterColors[n % starterColors.length], frame: 'none' })

// seasonSteps: reward-track steps reached, e.g. ['winter:1', 'winter:2']
export function isUnlocked(u: Unlock, levelIndex: number, seasonSteps: string[] = []) {
  return 'level' in u ? levelIndex >= u.level : seasonSteps.includes(`${u.season}:${u.step}`)
}

export function unlockLabel(u: Unlock) {
  if ('level' in u) return t('Level {n} · {level}', { n: u.level + 1, level: t(levels[u.level].name) })
  const reward = `${u.season[0].toUpperCase()}${u.season.slice(1)} Season reward` // e.g. "Winter Season reward" (in the Spanish list)
  return t(reward)
}

// What a level-up unlocks (shown on the Level up card)
export function unlocksAtLevel(levelIndex: number): string[] {
  const at = (u: Unlock) => 'level' in u && u.level === levelIndex
  return [
    ...styles.filter((x) => at(x.unlock)).map((x) => t('{name} style', { name: t(x.name) })),
    ...colors.filter((x) => at(x.unlock)).map((x) => t('{name} color', { name: t(x.name) })),
    ...frames.filter((x) => at(x.unlock)).map((x) => t('{name} frame', { name: t(x.name) })),
  ]
}

// Keeps a saved look valid (e.g. after Reset demo lowers the level, locked parts fall back).
export function usableLook(look: AvatarLook, levelIndex: number, seasonSteps: string[] = []): AvatarLook {
  const ok = <T extends { id: string; unlock: Unlock }>(list: T[], id: string, fallback: string) =>
    (list.find((x) => x.id === id && isUnlocked(x.unlock, levelIndex, seasonSteps)) ? id : fallback)
  return {
    style: ok(styles, look.style, defaultLook.style) as StyleId,
    color: ok(colors, look.color, defaultLook.color) as ColorId,
    frame: ok(frames, look.frame, defaultLook.frame) as FrameId,
  }
}
