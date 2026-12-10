import { useMemo } from 'react'
import { boredPicks, BORED_WINDOW_MIN } from '../bored'
import { placeById } from '../data/places'
import { kids } from '../data/family'
import { schools } from '../community/sun-prairie'
import { friendlyDistance } from '../geo'
import { dayLabel, timeRange, type DemoEvent } from '../events'
import { useEvents } from '../useEvents'
import { EventImage } from './EventCover'
import { Icon } from './Icon'

const t = (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

// "I'm bored": what's on in the next 2 hours, closest first (or the next 3 events).
export function BoredSheet({ onOpen, onClose }: { onOpen: (e: DemoEvent) => void; onClose: () => void }) {
  const events = useEvents()
  const school = schools.find((s) => s.id === kids.find((k) => k.id === 'jordan')!.school)!
  const from = placeById[school.placeId]
  const { mode, items } = useMemo(() => boredPicks(events, Date.now(), from, (id) => placeById[id]), [events, from])
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Something to do" onClick={onClose}>
      <div className="sheet bored-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <h2>{mode === 'soon' ? 'Something to do right now' : 'Nothing on in the next 2 hours'}</h2>
        <p className="muted small">
          {mode === 'soon'
            ? `${items.length} ${items.length === 1 ? 'event' : 'events'} on now or in the next ${BORED_WINDOW_MIN / 60} hours, closest first.`
            : 'Here’s what’s coming up next.'}
        </p>
        <ul className="bored-list">
          {items.map(({ e, meters, live, startsInMin }) => (
            <li key={e.id}>
              <button className="ev-row" onClick={() => { onClose(); onOpen(e) }}>
                <div className="ev-thumb"><EventImage event={e} /></div>
                <span className="ev-text">
                  <small className={live ? 'ev-when live' : 'ev-when'}>
                    {live ? `LIVE · until ${t(e.end)}` : mode === 'soon' ? `Starts in ${startsInMin} min · ${t(e.start)}` : `${dayLabel(e.start)} · ${timeRange(e)}`}
                  </small>
                  <strong>{e.title}</strong>
                  <span className="ev-place">{placeById[e.placeId].name}</span>
                  <span className="ev-foot"><span><Icon name="nav" size={13} /> {friendlyDistance(meters)}</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="muted small bored-note"><Icon name="info" size={14} /> Distances are from {school.short}. The app doesn’t use your location for this.</p>
        <button className="btn ghost wide" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
