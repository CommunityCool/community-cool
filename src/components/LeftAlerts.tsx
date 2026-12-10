import type { KidId } from '../data/family'
import { updateDemo, useDemo } from '../demoState'
import { leftWords } from '../family'
import { useEvents } from '../useEvents'
import { Icon } from './Icon'

// Parent's choice: get an alert when their kid checks out or leaves an event. Off unless the parent turns it on.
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
        <span><strong>Alert me when {first} leaves an event</strong>
          <small>{first} is checked out automatically when the event ends or they leave the area. You get a “left at” alert with the time. Only the event name and time, never a map.</small></span>
      </label>
      {mine.length > 0 && (
        <ul className="kid-list">
          {mine.map((a) => {
            const e = events.find((x) => x.id === a.eventId)
            return (
              <li key={a.at + a.eventId}>
                <strong><Icon name="bell" size={14} /> {first} {leftWords[a.reason]} {e?.title ?? 'an event'}</strong>
                <span>{new Date(a.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
