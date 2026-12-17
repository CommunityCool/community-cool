// Who an event is for (owner, Dec 2026): every event gets one age tag, shown subtly on the card and page.
// The "Who it's for" filter matches tags to school levels. Plain functions, tested in tests/ages.test.ts.

export const ageTags = ['Grades K–5', 'Grades 6–8', 'Grades 9–12', 'Grades 6–12', 'All ages'] as const
export type AgeTag = (typeof ageTags)[number]

export type Level = 'elementary' | 'middle' | 'high' | 'all'
export const levels: { id: Level; label: string }[] = [
  { id: 'elementary', label: 'Elementary' },
  { id: 'middle', label: 'Middle' },
  { id: 'high', label: 'High' },
  { id: 'all', label: 'All ages' },
]

// Which levels an age tag counts for. "All ages" only matches the "All ages" choice
// (each view's default includes it, so all-ages events show for everyone by default).
export function tagLevels(tag: AgeTag): Level[] {
  switch (tag) {
    case 'Grades K–5': return ['elementary']
    case 'Grades 6–8': return ['middle']
    case 'Grades 9–12': return ['high']
    case 'Grades 6–12': return ['middle', 'high']
    default: return ['all']
  }
}

export const levelForGrade = (grade: number): Level => (grade <= 5 ? 'elementary' : grade <= 8 ? 'middle' : 'high')

// Defaults: a teen sees their own level + all ages; a parent chaperoning a younger kid sees elementary + all ages.
export const defaultLevels = (grade: number): Level[] => [levelForGrade(grade), 'all']

export const matchesLevels = (tag: AgeTag, picked: Level[]) => picked.length === 0 || tagLevels(tag).some((l) => picked.includes(l))
