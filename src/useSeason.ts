import { useMemo } from 'react'
import { useDemo } from './demoState'
import { useEvents } from './useEvents'
import { currentCommunity } from './community/sun-prairie'
import { stayMinutes } from './points'
import { currentSeason, daysLeft, minutesOut, recapFor, recapOpen, seasonBadges, seasonPoints, seasonVisits, seasonWindow, trackStatus } from './season'

// Everything about the current season for this teen, worked out from the points ledger.
export function useSeason() {
  const demo = useDemo()
  const events = useEvents({ includeHidden: true })
  return useMemo(() => {
    const now = Date.now()
    const s = currentSeason
    const w = seasonWindow(s, now)
    const placeOf = (id: string) => events.find((e) => e.id === id)?.placeId
    const points = seasonPoints(demo.ledger, s, now)
    const track = trackStatus(s, points)
    const visits = seasonVisits(demo.ledger, s, now, placeOf)
    const stays = Object.values(demo.checkins).map((c) => {
      const e = events.find((x) => x.id === c.eventId)
      return { at: c.at, minutes: e ? stayMinutes(c, e, now) : 0 }
    })
    const minutes = minutesOut(stays, demo.ledger, w.start, w.end)
    return {
      season: s, window: w, points, track, visits, minutes,
      badges: seasonBadges(s, visits, now),
      daysLeft: daysLeft(s, now),
      recapOpen: recapOpen(s, now),
      recap: recapFor(s, currentCommunity.name, demo.ledger, now, placeOf, minutes),
    }
  }, [demo.ledger, demo.checkins, events])
}
