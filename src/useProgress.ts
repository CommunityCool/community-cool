import { useMemo } from 'react'
import { useDemo } from './demoState'
import { useEvents } from './useEvents'
import { badgesFor, visitsFrom, weeklyStreak } from './progress'

// The teen's visits, weekly streak and badges, worked out from the points ledger.
export function useProgress() {
  const demo = useDemo()
  const events = useEvents()
  return useMemo(() => {
    const cat = (id: string) => events.find((e) => e.id === id)?.category
    const visits = visitsFrom(demo.ledger, cat)
    const streak = weeklyStreak(visits.map((v) => v.at), Date.now())
    const badges = badgesFor(demo, visits, streak)
    return { visits, streak, badges }
  }, [demo, events])
}
