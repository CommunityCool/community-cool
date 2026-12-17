// The event list everyone sees: sample events + approved submissions, with hosts' live edits applied,
// minus anything the Safety team took down, from a suspended host, or canceled on an earlier day.
import { useMemo } from 'react'
import { useDemo } from './demoState'
import { buildEvents, type DemoEvent } from './events'
import { toSeed, visible } from './admin'
import { applyEdit, canceledShows } from './hostChanges'

export function useEvents({ includeHidden = false } = {}) {
  const { submissions, removedEvents, suspended, eventEdits, canceled } = useDemo()
  return useMemo(() => {
    const now = Date.now()
    const all: DemoEvent[] = buildEvents(new Date(now), submissions.filter((s) => s.status === 'approved').map((s) => toSeed(s, now)))
      .map((e) => ({ ...applyEdit(e, eventEdits[e.id]), canceled: canceled[e.id] }))
      .filter((e) => !e.canceled || canceledShows(e.canceled, now))
      .sort((a, b) => a.start.getTime() - b.start.getTime())
    return includeHidden ? all : visible(all, removedEvents, suspended)
  }, [submissions, removedEvents, suspended, eventEdits, canceled, includeHidden])
}
