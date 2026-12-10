// Chaperone mode: a parent checks in for a younger child; points go to the child.
import { updateDemo, type DemoState } from './demoState'
import { checkIn } from './points'
import { celebrate } from './celebrate'
import type { DemoEvent } from './events'

export function checkInMia(e: DemoEvent) {
  let res: ReturnType<typeof checkIn<DemoState['mia']>> | null = null
  updateDemo((s) => {
    const r = checkIn(s.mia, e, Date.now())
    res = r
    return r.ok ? { ...s, mia: r.state } : s
  })
  const r = res as ReturnType<typeof checkIn<DemoState['mia']>> | null
  if (r?.ok) celebrate(r.got, 'Checked in for Mia')
  return r
}
