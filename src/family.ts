// Family rules (parent approval, chaperone mode, photo removal), written as
// plain functions so they can be tested automatically (tests/family.test.ts).

export type Removal = {
  photoId: string
  eventId: string
  at: number
  reason: string
  status: 'pending' | 'removed' | 'restored' // pending = hidden right away while the Safety team reviews
}

// Does an event's grade range include this child? Reads "All ages",
// "Grades 6–12" and "Ages 11–15" (grade ≈ age − 5).
export function gradesAllow(grades: string, grade: number) {
  if (/all ages/i.test(grades)) return true
  const m = grades.match(/(\d+)\s*[–-]\s*(\d+)/)
  if (!m) return false
  const [lo, hi] = [Number(m[1]), Number(m[2])]
  const g = /^ages/i.test(grades.trim()) ? grade + 5 : grade
  return g >= lo && g <= hi
}

type WithRemovals = { removals: Removal[] }

export function requestRemoval<S extends WithRemovals>(s: S, photoId: string, eventId: string, reason: string, now: number): S {
  if (s.removals.some((r) => r.photoId === photoId && r.status !== 'restored')) return s // already asked
  return { ...s, removals: [...s.removals.filter((r) => r.photoId !== photoId), { photoId, eventId, at: now, reason, status: 'pending' }] }
}

// A photo is hidden as soon as any parent asks, and stays hidden unless the Safety team restores it.
export function isHidden(s: WithRemovals, photoId: string) {
  return s.removals.some((r) => r.photoId === photoId && r.status !== 'restored')
}
