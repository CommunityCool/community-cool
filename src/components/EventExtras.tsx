import type { DemoEvent } from '../events'
import { useDemo } from '../demoState'
import { goingCount } from '../counts'
import { prizeLabel, spotsLabel, spotsLeft } from '../eventExtras'
import { Icon } from './Icon'
import { t } from '../i18n'

// "12 spots left" and "Prize for everyone who checks in: sticker sheet" (both optional per event).
export function useSpots(e: DemoEvent) {
  const demo = useDemo()
  const left = spotsLeft(e.capacity, goingCount(e, demo))
  return { left, label: spotsLabel(left), full: left === 0 }
}

export function EventExtras({ e, compact = false }: { e: DemoEvent; compact?: boolean }) {
  const { label, full } = useSpots(e)
  if (!label && !e.prize) return null
  return (
    <div className={'ev-extras' + (compact ? ' compact' : '')}>
      {label && <span className={'xt-spots' + (full ? ' full' : '')}><Icon name="ticket" size={compact ? 13 : 16} /> {label}{!compact && e.capacity ? ` · ${t('limit {n}', { n: e.capacity })}` : ''}</span>}
      {e.prize && (
        <span className="xt-prize">
          <Icon name="gift" size={compact ? 13 : 16} /> {compact ? t('Prize for everyone') : prizeLabel(e.prize)}
        </span>
      )}
    </div>
  )
}
