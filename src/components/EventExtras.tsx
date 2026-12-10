import type { DemoEvent } from '../events'
import { useDemo } from '../demoState'
import { goingCount } from '../counts'
import { prizesLeft, spotsLabel, spotsLeft } from '../eventExtras'
import { Icon } from './Icon'

// "12 spots left" and "First 25 to check in get a free sports drink" (both optional per event).
export function useSpots(e: DemoEvent) {
  const demo = useDemo()
  const left = spotsLeft(e.capacity, goingCount(e, demo))
  return { left, label: spotsLabel(left), full: left === 0 }
}

export function EventExtras({ e, compact = false }: { e: DemoEvent; compact?: boolean }) {
  const demo = useDemo()
  const { label, full } = useSpots(e)
  const prize = prizesLeft(e.firstPrize, demo.eventRewards, e.id)
  if (!label && prize === null) return null
  return (
    <div className={'ev-extras' + (compact ? ' compact' : '')}>
      {label && <span className={'xt-spots' + (full ? ' full' : '')}><Icon name="ticket" size={compact ? 13 : 16} /> {label}{!compact && e.capacity ? ` · limit ${e.capacity}` : ''}</span>}
      {e.firstPrize && prize !== null && (
        <span className={'xt-prize' + (prize === 0 ? ' gone' : '')}>
          <Icon name="gift" size={compact ? 13 : 16} />
          {compact
            ? (prize === 0 ? 'Prizes gone' : `First ${e.firstPrize.count} get a prize`)
            : prize === 0 ? `First ${e.firstPrize.count} to check in got a ${e.firstPrize.prize} (all given out)`
            : `First ${e.firstPrize.count} to check in get a ${e.firstPrize.prize} · ${prize} left`}
        </span>
      )}
    </div>
  )
}
