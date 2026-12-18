// Every way a check-in can end goes through here: the optional "Check out" button or the
// event ending. (Location is only checked once, at check-in, so there's no "left the area".)
// The "here now" counts update by themselves, and if the parent turned on alerts, they get one.
// Also: the 10-minute lock-in of check-in points.
import { updateDemo } from './demoState'
import { autoCheckOut, checkOut, endedWhileAway, isLocked, lockIn, settleStay, type EndReason } from './points'
import type { DemoState } from './demoState'
import { noteCheckOut, leftWords, type ParentAlert } from './family'
import { showNotice } from './notice'
import { celebrate } from './celebrate'
import { placeById } from './data/places'
import type { DemoEvent } from './events'
import { fmtTime } from './tz.ts'
import { t } from './i18n.ts'

const clock = (t: number) => fmtTime(t)
const kidName = { jordan: 'Jordan', mia: 'Mia' } as const

function sendAlerts(alerts: ParentAlert[], events: DemoEvent[]) {
  for (const a of alerts) {
    const e = events.find((x) => x.id === a.eventId)
    if (!e) continue
    showNotice({
      title: t('To {kid}’s parent: {kid} {left} {title} at {time}', { kid: kidName[a.kid], left: t(leftWords[a.reason]), title: e.title, time: clock(a.at) }),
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
    return n2
  })
  if (gained > 0) celebrate(gained, t('Stay bonus'))
  sendAlerts(alerts, events)
}

// Runs every few seconds: checks the teen (and Mia) out of events that have ended.
// `away` = points tick() already settled for check-ins that ended while the app was closed.
export function autoEnd(events: DemoEvent[], away: Record<string, number> = {}) {
  const alerts: ParentAlert[] = []
  let gained = 0
  const awayGot: Record<string, number> = { ...away }
  updateDemo((s) => {
    const now = Date.now()
    for (const c of Object.values(s.checkins)) {
      const e = events.find((x) => x.id === c.eventId) ?? { id: c.eventId, start: new Date(c.at), end: new Date(c.endsAt ?? c.at) }
      if (endedWhileAway(c, e, now)) awayGot[c.eventId] ??= 0
    }
    const [n, ended, got, byEvent] = autoCheckOut(s, events, now)
    const [mia, miaEnded] = autoCheckOut(n.mia, events, now)
    gained = got
    for (const [id, g] of Object.entries(byEvent)) if (id in awayGot) { awayGot[id] += g; gained -= g }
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
  if (gained > 0) celebrate(gained, t('Stay bonus'))
  celebrateAway(awayGot, events)
  sendAlerts(alerts, events)
}

// One popup per event that ended while the app was closed: "While you were away: +30 from Hoops Night".
function celebrateAway(got: Record<string, number>, events: DemoEvent[]) {
  for (const [id, n] of Object.entries(got)) {
    if (n > 0) celebrate(n, awayLabel(n, events.find((e) => e.id === id)?.title ?? t('your last event')), t('While you were away'))
  }
}
export const awayLabel = (n: number, title: string) => t('+{n} from {title}', { n, title })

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
    return n
  })
  if (locked > 0) celebrate(locked, t('Points locked in!'))
  if (stay > 0) celebrate(stay, t('Stay bonus'))
}

export function tick(events: DemoEvent[]) {
  let locked = 0
  let stay = 0
  let miaGot = 0
  const away: Record<string, number> = {}
  updateDemo((s) => {
    let next = s
    const now = Date.now()
    for (const e of events) {
      const c = next.checkins[e.id]
      if (c && c.endedAt === null) {
        const wasAway = endedWhileAway(c, e, now)
        const [l, lg] = lockIn(next, e, now)
        const [n, sg] = settleStay(l, e, now)
        next = n
        if (wasAway) away[e.id] = lg + sg
        else { locked += lg; stay += sg }
      }
      const m = next.mia.checkins[e.id]
      if (m && m.endedAt === null) {
        const [mn, g] = settleStay(next.mia, e, now)
        next = { ...next, mia: mn }
        miaGot += g
      }
    }
    return next
  })
  if (locked > 0) celebrate(locked, t('Points locked in!'))
  if (stay > 0) celebrate(stay, t('Stay bonus'))
  if (miaGot > 0) celebrate(miaGot, t('Mia’s points'))
  autoEnd(events, away)
}
