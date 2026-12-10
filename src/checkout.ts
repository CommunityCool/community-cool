// Every way a check-in can end goes through here: the optional "Check out" button,
// the event ending, or (real GPS) leaving the area. The "here now" counts update by
// themselves, and if the parent turned on "left at" alerts, they get one.
import { updateDemo } from './demoState'
import { autoCheckOut, checkOut, type EndReason } from './points'
import { noteCheckOut, leftWords, type ParentAlert } from './family'
import { showNotice } from './notice'
import { celebrate } from './celebrate'
import { placeById } from './data/places'
import type { DemoEvent } from './events'

const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const kidName = { jordan: 'Jordan', mia: 'Mia' } as const

function sendAlerts(alerts: ParentAlert[], events: DemoEvent[]) {
  for (const a of alerts) {
    const e = events.find((x) => x.id === a.eventId)
    if (!e) continue
    showNotice({
      title: `To ${kidName[a.kid]}’s parent: ${kidName[a.kid]} ${leftWords[a.reason]} ${e.title}`,
      body: `at ${clock(a.at)} · ${placeById[e.placeId].name}`,
      eventId: e.id,
    })
  }
}

export function endCheckIn(e: DemoEvent, reason: EndReason, events: DemoEvent[] = [e]) {
  let gained = 0
  const alerts: ParentAlert[] = []
  updateDemo((s) => {
    if (!s.checkins[e.id] || s.checkins[e.id].endedAt !== null) return s
    const [n, got] = checkOut(s, e, Date.now(), reason)
    gained = got
    const [n2, a] = noteCheckOut(n, { kid: 'jordan', eventId: e.id, at: n.checkins[e.id].endedAt!, reason })
    if (a) alerts.push(a)
    return n2
  })
  if (gained > 0) celebrate(gained, 'Stay bonus')
  sendAlerts(alerts, events)
}

// Runs every few seconds: checks the teen (and Mia) out of events that have ended.
export function autoEnd(events: DemoEvent[]) {
  const alerts: ParentAlert[] = []
  let gained = 0
  updateDemo((s) => {
    const now = Date.now()
    const [n, ended, got] = autoCheckOut(s, events, now)
    const [mia, miaEnded] = autoCheckOut(n.mia, events, now)
    gained = got
    if (!ended.length && !miaEnded.length) return s
    let next = { ...n, mia }
    for (const id of ended) {
      const [n2, a] = noteCheckOut(next, { kid: 'jordan', eventId: id, at: next.checkins[id].endedAt!, reason: 'ended' })
      next = n2
      if (a) alerts.push(a)
    }
    for (const id of miaEnded) {
      const [n2, a] = noteCheckOut(next, { kid: 'mia', eventId: id, at: next.mia.checkins[id].endedAt!, reason: 'ended' })
      next = n2
      if (a) alerts.push(a)
    }
    return next
  })
  if (gained > 0) celebrate(gained, 'Stay bonus')
  sendAlerts(alerts, events)
}
