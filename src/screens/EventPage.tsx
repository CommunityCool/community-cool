import { useEffect, useRef } from 'react'
import { categoryById } from '../data/categories'
import { placeById } from '../data/places'
import { hostById } from '../data/hosts'
import { baseCount, allPhotosFor } from '../data/photos'
import { currentCommunity } from '../community/sun-prairie'
import { dayLabel, isLive, timeRange, type DemoEvent } from '../events'
import { updateDemo, useDemo } from '../demoState'
import { EventImage } from '../components/EventCover'
import { EventExtras, useSpots } from '../components/EventExtras'
import { PhotoArt } from '../components/PhotoArt'
import { Icon } from '../components/Icon'
import { isHidden, gradesAllow, NO_REASON, requestRemoval } from '../family'
import { kids } from '../data/family'
import { checkInMia } from '../chaperone'
import { goingCount, hereNow } from '../counts'
import { showGoingSheet, toggleGoing as toggleGoingFor } from '../going'

// Positive reactions only. There is no "dislike" anywhere in the app.
const eventReactions = [
  { kind: 'fire', label: '🔥' },
  { kind: 'clap', label: '👏' },
  { kind: 'love', label: '❤️' },
  { kind: 'want', label: '🤩' }, // was "I want to go!", too close to the I'm going button (owner asked)
]
const photoReactions = eventReactions.slice(0, 3)

function Reactions({ id, options }: { id: string; options: typeof eventReactions }) {
  const demo = useDemo()
  const mine = demo.reactions[id] ?? []
  const toggle = (kind: string) =>
    updateDemo((s) => {
      const cur = s.reactions[id] ?? []
      const next = cur.includes(kind) ? cur.filter((k) => k !== kind) : [...cur, kind]
      return { ...s, reactions: { ...s.reactions, [id]: next } }
    })
  return (
    <div className="reactions" role="group" aria-label="Reactions">
      {options.map((r) => {
        const on = mine.includes(r.kind)
        return (
          <button key={r.kind} className={'react' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(r.kind)}>
            <span>{r.label}</span>
            <strong>{baseCount(id, r.kind) + (on ? 1 : 0)}</strong>
          </button>
        )
      })}
    </div>
  )
}

export function EventPage({ event: e, onBack, onCheckIn }: { event: DemoEvent; onBack: () => void; onCheckIn: (again?: boolean) => void }) {
  const demo = useDemo()
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    top.current?.scrollTo(0, 0)
  }, [e.id])

  const now = new Date()
  const live = isLive(e, now)
  const cat = categoryById[e.category]
  const place = placeById[e.placeId]
  const host = hostById[e.hostId]
  const approver = currentCommunity.approvers.find((a) => a.id === e.approverId)
  const imGoing = demo.going.includes(e.id)
  const going = goingCount(e, demo)
  const allPhotos = allPhotosFor(e, live, demo.hostPhotos)
  const photos = allPhotos.filter((ph) => !isHidden(demo, ph.id))
  const hiddenCount = allPhotos.length - photos.length
  const isTeen = demo.role === 'teen'
  const mia = kids[1]
  const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(`${place.name}, ${place.address}, ${currentCommunity.name}, ${currentCommunity.state}`)

  const spots = useSpots(e)
  const toggleGoing = () => toggleGoingFor(e.id, spots.full)

  return (
    <div className="event-page" ref={top} role="dialog" aria-modal="true" aria-label={e.title}>
      <div className="ep-hero">
        <EventImage event={e} />
        <button className="back" onClick={onBack} aria-label="Back"><Icon name="back" /></button>
        <span className="pill" style={{ background: cat.color }}>{cat.label}</span>
        {live && <span className="pill live">LIVE</span>}
      </div>

      <div className="ep-body">
        <p className="ep-when">{live ? 'Happening now' : dayLabel(e.start, now)} · {timeRange(e)}</p>
        <h1 className="ep-title">{e.title}</h1>

        <div className="stats">
          {live && (
            <div className="stat"><strong>{hereNow(e, demo)}</strong><span>checked in</span></div>
          )}
          <div className="stat"><strong>{going}</strong><span>going</span></div>
        </div>
        <EventExtras e={e} />
        <p className="fine"><Icon name="shield" size={14} /> Only numbers are shown, never names.</p>

        {isTeen ? (
        <div className="ep-actions">
            {live && !demo.checkins[e.id] && (
              <button className="btn primary big" onClick={() => onCheckIn()}><Icon name="check" /> Check in</button>
            )}
            {live && demo.checkins[e.id]?.endedAt != null && (
              <button className="btn primary big" onClick={() => onCheckIn(true)}><Icon name="check" /> Check in again</button>
            )}
            {demo.checkins[e.id] && (
              <button className="btn big going-on" onClick={() => onCheckIn()}><Icon name="check" /> {demo.checkins[e.id].endedAt != null ? 'Checked out' : 'Checked in'} · see points</button>
            )}
            <button className={'btn big ' + (imGoing ? 'going-on' : live || spots.full ? 'ghost' : 'primary')} aria-pressed={imGoing} onClick={toggleGoing}
              disabled={spots.full && !imGoing}>
              {imGoing ? <><Icon name="check" /> You’re going</> : spots.full ? 'Full · no spots left' : 'I’m going'}
            </button>
            {imGoing && !live && (
              <button className="btn ghost cal-link" onClick={() => showGoingSheet(e.id)}>
                <Icon name="bell" size={18} /> Reminder set · Add to calendar
              </button>
            )}
          </div>
        ) : demo.role === 'parent' ? (
          <div className="ep-actions">
            {live && gradesAllow(e.grades, mia.grade) && (demo.mia.checkins[e.id]
              ? <button className="btn big going-on" disabled><Icon name="check" /> Checked in with Mia</button>
              : <button className="btn primary big" onClick={() => checkInMia(e)}><Icon name="check" /> Check in with Mia</button>)}
            <p className="parent-note">{demo.going.includes(e.id) ? <><Icon name="check" size={16} /> Jordan tapped “I’m going”</> : 'Jordan hasn’t marked this one.'}</p>
          </div>
        ) : null}

        <Reactions id={e.id} options={eventReactions} />

        <ul className="facts">
          <li><Icon name="calendar" size={20} /><div><strong>{e.start.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</strong><span>{timeRange(e)}</span></div></li>
          <li><Icon name="pin" size={20} /><div><strong>{place.name}</strong><span>{place.address}, {currentCommunity.name} · <a href={mapsUrl} target="_blank" rel="noopener">Directions</a></span></div></li>
          <li><Icon name="users" size={20} /><div><strong>{e.grades}</strong><span>Free · open to the public</span></div></li>
          <li><Icon name="user" size={20} /><div><strong>Hosted by {host.name}</strong>
            <span className="approved"><Icon name="shield" size={14} /> Approved by {approver?.name}</span></div></li>
        </ul>

        <h2 className="ep-h2">About</h2>
        <p className="ep-blurb">{e.blurb}</p>

        <h2 className="ep-h2">Photos from the host</h2>
        <p className="fine">Only approved hosts post photos. Wide shots, hands and the activity only, never close-ups. Faces are blurred automatically before posting. No one is ever named or tagged.</p>
        {hiddenCount > 0 && <p className="fine"><Icon name="lock" size={14} /> {hiddenCount} photo{hiddenCount > 1 ? 's' : ''} hidden after a parent asked.</p>}
        <div className="photos">
          {photos.map((ph) => (
            <figure key={ph.id} className="photo">
              <div className="photo-img"><PhotoArt s={ph.scene} v={ph.variant} /><span className="blur-badge"><Icon name="shield" size={12} /> Faces blurred</span></div>
              <figcaption><strong>{ph.caption}</strong><span>{host.name} · {ph.when}</span></figcaption>
              <Reactions id={ph.id} options={photoReactions} />
              {demo.role === 'parent' && (
                <button className="linkish small rm-one" onClick={() => updateDemo((s) => requestRemoval(s, ph.id, e.id, NO_REASON, Date.now()))}>
                  <Icon name="x" size={14} /> Remove this photo
                </button>
              )}
            </figure>
          ))}
        </div>

        <p className="no-chat">No comments or messages here. Just good vibes.</p>
      </div>
    </div>
  )
}
