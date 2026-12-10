// The event list everyone sees: sample events + approved submissions,
// minus anything the Safety team took down or from a suspended host.
import { useMemo } from 'react'
import { useDemo } from './demoState'
import { buildEvents } from './events'
import { toSeed, visible } from './admin'

export function useEvents({ includeHidden = false } = {}) {
  const { submissions, removedEvents, suspended } = useDemo()
  return useMemo(() => {
    const now = Date.now()
    const all = buildEvents(new Date(now), submissions.filter((s) => s.status === 'approved').map((s) => toSeed(s, now)))
    return includeHidden ? all : visible(all, removedEvents, suspended)
  }, [submissions, removedEvents, suspended, includeHidden])
}
