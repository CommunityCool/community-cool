// FAKE host photos. Only approved hosts post photos. They're drawn as wide
// shots: people are tiny shapes with no faces, and nobody is named or tagged.

import type { DemoEvent } from '../events'
import type { HostPhoto } from '../hostRules'

export type PhotoScene = 'gym' | 'library-room' | 'park' | 'museum-room' | 'street' | 'classroom'

export type Photo = { id: string; scene: PhotoScene; variant: number; caption: string; when: string }

export function sceneFor(e: DemoEvent): PhotoScene {
  if (e.placeId === 'library') return 'library-room'
  if (e.placeId === 'museum') return 'museum-room'
  if (e.placeId === 'downtown') return 'street'
  if (['sheehan', 'wetmore', 'angell'].includes(e.placeId)) return 'park'
  if (e.category === 'library') return 'library-room'
  if (e.scene === 'running' || e.scene === 'trail') return 'park'
  if (e.category === 'workshop') return 'classroom'
  return 'gym'
}

const captions: Record<PhotoScene, string[]> = {
  gym: ['Great energy tonight!', 'So many new faces. Thanks for coming!', 'Full gym!'],
  'library-room': ['Look at all these creations!', 'Thanks for a fun afternoon!', 'Packed house!'],
  park: ['Perfect day to be outside.', 'Thanks for showing up, everyone!', 'What a turnout!'],
  'museum-room': ['Teen night was a hit!', 'Amazing work, everyone.', 'Thanks for coming!'],
  street: ['What a crowd!', 'Thanks for cheering on every float!', 'See you next year!'],
  classroom: ['Hands-on and having fun.', 'Great questions today!', 'Everyone finished!'],
}

export function photosFor(e: DemoEvent, live: boolean): Photo[] {
  const scene = sceneFor(e)
  const when = live ? 'Posted today' : 'From last time'
  return [0, 1, 2].map((v) => ({ id: `${e.id}-photo-${v}`, scene, variant: v, caption: captions[scene][v], when }))
}

// Sample reaction counts that look natural but never change on reload.
export function baseCount(id: string, kind: string) {
  let h = 7
  for (const ch of id + kind) h = (h * 31 + ch.charCodeAt(0)) % 9973
  return 3 + (h % 38)
}

// Photos the host posted during the demo come first, then the sample ones.
export function allPhotosFor(e: DemoEvent, live: boolean, posted: HostPhoto[]): Photo[] {
  const mine = posted.filter((p) => p.eventId === e.id).sort((a, b) => b.at - a.at)
    .map((p) => ({ id: p.id, scene: p.scene as PhotoScene, variant: p.variant, caption: p.caption, when: 'Posted just now' }))
  return [...mine, ...photosFor(e, live)]
}
