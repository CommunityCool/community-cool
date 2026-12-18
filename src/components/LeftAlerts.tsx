import type { KidId } from '../data/family'
import { updateDemo, useDemo } from '../demoState'
import { useEvents } from '../useEvents'
import { Icon } from './Icon'
import { fmtTime } from '../tz'
import { t } from '../i18n'

// Parent's choice: get an alert when their kid checks out of an event (tap or event end). Off unless the parent turns it on.
export function LeftAlerts({ kid, name }: { kid: KidId; name: string }) {
  const demo = useDemo()
  const events = useEvents({ includeHidden: true })
  const on = demo.leftAlerts[kid]
  const first = name.split(' ')[0]
  const mine = demo.parentAlerts.filter((a) => a.kid === kid).slice(-3).reverse()
  return (
    <div className="left-alerts">
      <label className={'ps-opt toggle' + (on ? ' on' : '')}>
        <input type="checkbox" checked={on} onChange={() => updateDemo((s) => ({ ...s, leftAlerts: { ...s.leftAlerts, [kid]: !on } }))} />
        <span><strong>{t('Alert me when {name} checks out', { name: first })}</strong>
          <small>{t('{name} is checked out when the event ends, or earlier if they tap Check out. You get an alert like “{name} checked out of Hoops Night at 4:45 PM”. Just the event and time. The app never tracks location after check-in.', { name: first })}</small></span>
      </label>
      {mine.length > 0 && (
        <ul className="kid-list">
          {mine.map((a) => {
            const e = events.find((x) => x.id === a.eventId)
            return (
              <li key={a.at + a.eventId}>
                <strong><Icon name="bell" size={14} /> {t('{name} checked out of {event}', { name: first, event: e?.title ?? t('an event') })}</strong>
                <span>{fmtTime(a.at)}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
