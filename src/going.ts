import { updateDemo } from './demoState'

// "I'm going" lives here so every screen (event page, Discover feed) behaves the same.
// When a teen newly marks an event, anyone listening (the reminder sheet) is told.
const listeners = new Set<(id: string) => void>()

// `full`: the event has an attendee limit and no spots left, so new "I'm going" taps are refused.
export function toggleGoing(id: string, full = false) {
  let added = false
  updateDemo((s) => {
    if (full && !s.going.includes(id)) return s
    added = !s.going.includes(id)
    return { ...s, going: added ? [...s.going, id] : s.going.filter((x) => x !== id) }
  })
  if (added) listeners.forEach((l) => l(id))
}

// Open the "You're going" sheet again (e.g. from the event page) to add it to a calendar.
export function showGoingSheet(id: string) {
  listeners.forEach((l) => l(id))
}

export function onGoing(l: (id: string) => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
