// Every way a check-in can end goes through here: the optional "Check out" button or the
// event ending. (Location is only checked once, at check-in, so there's no "left the area".)
// The "here now" counts update by themselves, and if the parent turned on alerts, they get one.
// Also: the 10-minute lock-in of check-in points and first-arrival prizes.
import { updateDemo } from './demoState'
import { autoCheckOut, checkOut, isLocked, lockIn, settleStay, type EndReason } from './points'
import { claimFirstPrize } from './eventExtras'
import { makeCode } from './store'
import type { DemoState } from './demoState'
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
      title: `To ${kidName[a.kid]}’s parent: ${kidName[a.kid]} ${leftWords[a.reason]} ${e.title} at ${clock(a.at)}`,
      body: placeById[e.placeId].name,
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
    return claimLocked(n2, [e])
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
    return claimLocked(next, events)
  })
  if (gained > 0) celebrate(gained, 'Stay bonus')
  sendAlerts(alerts, events)
}

// First-arrival prizes are handed out at lock-in (no drive-by prize codes either).
function claimLocked(s: DemoState, events: DemoEvent[]): DemoState {
  let next = s
  for (const e of events) {
    const c = next.checkins[e.id]
    if (c && isLocked(c) && e.firstPrize) next = claimFirstPrize(next, e, c.lockedAt ?? Date.now(), makeCode())[0]
  }
  return next
}

// Lock in (if 10 min are up), stay bonus, prizes. `label` says what the celebration shows.
export function settleOne(e: DemoEvent, run: (s: DemoState) => DemoState = (s) => s) {
  let locked = 0
  let stay = 0
  updateDemo((s0) => {
    const s = run(s0)
    const wasLocked = !s.checkins[e.id] || isLocked(s.checkins[e.id])
    const [l, lg] = lockIn(s, e, Date.now())
    const [n, sg] = settleStay(l, e, Date.now())
    locked = wasLocked ? 0 : lg
    stay = sg + (wasLocked ? lg : 0)
    return claimLocked(n, [e])
  })
  if (locked > 0) celebrate(locked, 'Points locked in!')
  if (stay > 0) celebrate(stay, 'Stay bonus')
}

export function tick(events: DemoEvent[]) {
  let locked = 0
  let stay = 0
  let miaGot = 0
  updateDemo((s) => {
    let next = s
    const now = Date.now()
    for (const e of events) {
      const c = next.checkins[e.id]
      if (c && c.endedAt === null) {
        const [l, lg] = lockIn(next, e, now)
        const [n, sg] = settleStay(l, e, now)
        next = n
        locked += lg
        stay += sg
      }
      const m = next.mia.checkins[e.id]
      if (m && m.endedAt === null) {
        const [mn, g] = settleStay(next.mia, e, now)
        next = { ...next, mia: mn }
        miaGot += g
      }
    }
    return claimLocked(next, events)
  })
  if (locked > 0) celebrate(locked, 'Points locked in!')
  if (stay > 0) celebrate(stay, 'Stay bonus')
  if (miaGot > 0) celebrate(miaGot, 'Mia’s points')
  autoEnd(events)
}
