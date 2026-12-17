import { updateDemo } from './demoState'
import { leave, promote } from './plans'
import { showNotice } from './notice'

// "I'm going" lives here so every screen (event page, Discover feed) behaves the same.
// When a teen newly marks an event, anyone listening (the reminder sheet) is told.
const listeners = new Set<(id: string) => void>()

// `full`: the event has a limit and no spots left, so the tap joins the waitlist instead (owner, Dec 2026).
// Taking "I'm going" back clears every reminder and answer for that event, so the next tap starts fresh.
export function toggleGoing(id: string, full = false) {
  let added = false
  updateDemo((s) => {
    if (s.going.includes(id)) return leave(s, id)
    if (full) return s.waitlist.includes(id) ? { ...s, waitlist: s.waitlist.filter((x) => x !== id) } : { ...s, waitlist: [...s.waitlist, id] }
    added = true
    return { ...s, going: [...s.going, id], released: s.released.filter((x) => x !== id) }
  })
  if (added) listeners.forEach((l) => l(id))
}

// "Can't make it" on the "Still going?" check: the spot goes to the next kid on the waitlist.
export function cantMakeIt(id: string) {
  updateDemo((s) => ({ ...leave(s, id), released: [...s.released.filter((x) => x !== id), id] }))
}
export const stillGoingYes = (id: string) => updateDemo((s) => (s.stillGoing.includes(id) ? s : { ...s, stillGoing: [...s.stillGoing, id] }))

// Demo: someone gives their spot back, and the teen (next on the waitlist) gets it automatically.
export function spotOpens(id: string, title: string) {
  updateDemo((s) => ({ ...promote(s, id), freedFor: [...s.freedFor, id] }))
  showNotice({ title: `A spot opened up! You’re going to ${title}`, body: 'You were next on the waitlist. Tap to see the details.', eventId: id })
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
