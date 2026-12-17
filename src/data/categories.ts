// Kinds of events. "approver" (which org approves this kind) is set per
// city in src/community/<city>.ts.

export type CategoryId =
  | 'park' | 'open-gym' | 'sports' | 'art' | 'workshop' | 'parade' | 'library' | 'museum' | 'other'

export const categories: { id: CategoryId; label: string; color: string }[] = [
  { id: 'park', label: 'Parks', color: '#4ade80' },
  { id: 'open-gym', label: 'Open gym', color: '#ff9f2e' },
  { id: 'sports', label: 'Sports', color: '#ff3d8b' },
  { id: 'art', label: 'Art', color: '#b07cff' },
  { id: 'workshop', label: 'Workshops', color: '#3dd6ff' },
  { id: 'parade', label: 'Parades', color: '#ffd23d' },
  { id: 'library', label: 'Library', color: '#2ee6c5' },
  { id: 'museum', label: 'Museum', color: '#ff6b5e' },
  { id: 'other', label: 'Other', color: '#a3a3b8' }, // host types a short name (EventSeed.kindName)
]

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<
  CategoryId,
  (typeof categories)[number]
>
