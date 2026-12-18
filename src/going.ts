import { updateDemo, type DemoState, type MiaPlans } from './demoState'
import { allowed, leave, promote } from './plans'
import { showNotice } from './notice'
import { t } from './i18n.ts'

// "I'm going" lives here so every screen (event page, Discover feed) behaves the same.
// When someone newly marks an event, anyone listening (the reminder sheet) is told.
// `who`: 'teen' is Jordan's own "I'm going"; 'mia' is a parent's "Going with Mia" (chaperone mode, owner Dec 18 2026),
// which works the same way: it counts toward "going", uses the waitlist and "Still going?", and offers reminders.
export type Who = 'teen' | 'mia'
const listeners = new Set<(id: string, who: Who) => void>()

const teenPlans = (s: DemoState): MiaPlans => ({ going: s.going, waitlist: s.waitlist, stillGoing: s.stillGoing, released: s.released,
  remindersShown: s.remindersShown, remindMe: s.remindMe, freedFor: s.freedFor })
export const plansOf = (s: DemoState, who: Who): MiaPlans => (who === 'mia' ? s.miaPlans : teenPlans(s))
const withPlans = (s: DemoState, who: Who, f: (p: MiaPlans) => MiaPlans): DemoState =>
  who === 'mia' ? { ...s, miaPlans: f(s.miaPlans) } : { ...s, ...f(teenPlans(s)) }
export const updatePlans = (who: Who, f: (p: MiaPlans) => MiaPlans) => updateDemo((s) => withPlans(s, who, f))

// Whether event reminders come by themselves: the teen's own switch (Me → Settings, and the parent allows reminders),
// or the parent's own switch for events they go to with Mia.
export const notifOnFor = (s: DemoState, who: Who) => (who === 'mia' ? s.parentNotif.on : allowed('reminders', s.notif, s.nudgePrefs))
export const notifAskedFor = (s: DemoState, who: Who) => (who === 'mia' ? s.parentNotifAsked : s.notifAsked)
export const answerNotif = (who: Who, on: boolean) => updateDemo((s) => who === 'mia'
  ? { ...s, parentNotifAsked: true, parentNotif: { on: on || s.parentNotif.on } }
  : { ...s, notifAsked: true, notif: on ? { ...s.notif, on: true } : s.notif })

// `full`: the event has a limit and no spots left, so the tap joins the waitlist instead (owner, Dec 2026).
// Taking "I'm going" back clears every reminder and answer for that event, so the next tap starts fresh.
export function toggleGoing(id: string, full = false, who: Who = 'teen') {
  let added = false
  updatePlans(who, (p) => {
    if (p.going.includes(id)) return leave(p, id)
    if (full) return p.waitlist.includes(id) ? { ...p, waitlist: p.waitlist.filter((x) => x !== id) } : { ...p, waitlist: [...p.waitlist, id] }
    added = true
    return { ...p, going: [...p.going, id], released: p.released.filter((x) => x !== id) }
  })
  if (added) listeners.forEach((l) => l(id, who))
}

// "Can't make it" on the "Still going?" check: the spot goes to the next kid on the waitlist.
export function cantMakeIt(id: string, who: Who = 'teen') {
  updatePlans(who, (p) => ({ ...leave(p, id), released: [...p.released.filter((x) => x !== id), id] }))
}
export const stillGoingYes = (id: string, who: Who = 'teen') =>
  updatePlans(who, (p) => (p.stillGoing.includes(id) ? p : { ...p, stillGoing: [...p.stillGoing, id] }))

// Demo: someone gives their spot back, and the next one on the waitlist gets it automatically.
// The first time ever going, it asks about notifications too, the same as tapping "I'm going" (owner, Dec 18 2026).
export function spotOpens(id: string, title: string, who: Who = 'teen', firstTime = false) {
  updatePlans(who, (p) => ({ ...promote(p, id), freedFor: [...p.freedFor, id] }))
  showNotice({ title: t('A spot opened up! You’re going to {event}', { event: title }), body: who === 'mia' ? t('You and Mia were next on the waitlist. Tap to see the details.') : t('You were next on the waitlist. Tap to see the details.'), eventId: id })
  if (firstTime) listeners.forEach((l) => l(id, who))
}

// Open the "You're going" sheet again (e.g. from the event page) to set a reminder or add it to a calendar.
export function showGoingSheet(id: string, who: Who = 'teen') {
  listeners.forEach((l) => l(id, who))
}

export function onGoing(l: (id: string, who: Who) => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
