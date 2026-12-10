import { useEvents } from '../useEvents'
import { useState } from 'react'
import { isLive, timeRange, type DemoEvent } from '../events'
import { currentMinute, hostCodeFor } from '../points'
import { photoAsks } from '../hostRules'
import { useDemo } from '../demoState'
import { useNow } from '../useNow'
import { rules } from '../rules'
import { PostPhotos } from '../components/PostPhotos'
import { Icon } from '../components/Icon'
import { HOST_ID } from './HostEvents'
import { goingCount, hereNow } from '../counts'

// The host's screen: a 4-digit code that changes every minute. Teens type it for a bonus,
// which proves they're really in the room (a screenshot is stale a minute later).
export function LiveCodeScreen() {
  const demo = useDemo()
  const now = useNow(1000)
  const events = useEvents()
  const live = events.filter((e) => e.hostId === HOST_ID && isLive(e, new Date(now)))
  const [pickId, setPickId] = useState<string | null>(null)
  const [big, setBig] = useState(false)
  const [posting, setPosting] = useState<DemoEvent | null>(null)
  const e = demo.suspended.includes(HOST_ID) ? undefined : live.find((x) => x.id === pickId) ?? live[0]

  if (!e) {
    const next = events.find((x) => x.hostId === HOST_ID && x.start > new Date(now))
    return (
      <div className="empty">
        <p><strong>None of your events are live right now.</strong></p>
        <p className="muted">{next ? `Your next one: ${next.title}. The code appears here when it starts.` : 'The code appears here when an event starts.'}</p>
      </div>
    )
  }

  const code = hostCodeFor(e.id, currentMinute(now))
  const secs = 60 - Math.floor((now / 1000) % 60)
  const teenHere = !!demo.checkins[e.id] && demo.checkins[e.id].endedAt === null
  const asks = photoAsks(e.id, teenHere, demo.photoSettings.jordan)
  const here = hereNow(e, demo, now)
  const R = 54, C = 2 * Math.PI * R

  return (
    <div className="livecode">
      {live.length > 1 && (
        <div className="chips">{live.map((x) => <button key={x.id} className={'chip' + (x.id === e.id ? ' on' : '')} onClick={() => setPickId(x.id)}>{x.title}</button>)}</div>
      )}
      <p className="live-word">● LIVE · {timeRange(e)}</p>
      <h1 className="page-title">{e.title}</h1>

      <div className="code-card">
        <span className="muted">Check-in code</span>
        <strong className="the-code" aria-live="polite">{code}</strong>
        <div className="code-timer">
          <svg viewBox="0 0 120 120" width="44" height="44" aria-hidden="true">
            <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="12" />
            <circle cx="60" cy="60" r={R} fill="none" stroke="var(--pink)" strokeWidth="12" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - secs / 60)} transform="rotate(-90 60 60)" />
          </svg>
          <span>New code in <strong>{secs}s</strong></span>
        </div>
        <p className="muted small">Teens type this in their app for <strong>+{rules.hostCodeBonus} pts</strong>. Codes change every minute, so a photo of the code won’t work later.</p>
        <button className="btn primary big wide" onClick={() => setBig(true)}>Show it big for the room</button>
      </div>

      <div className="host-counts big">
        <span><strong>{here}</strong> checked in</span>
        <span><strong>{goingCount(e, demo)}</strong> going</span>
      </div>
      <div className="asks-card">
        <Icon name="image" size={22} />
        <p><strong>{asks.none} here asked for no photos</strong>{asks.back > 0 && <>, {asks.back} from behind only</>}.<br />
          <span className="muted small">Counts only. Their check-in screen shows a “No photos please” badge.</span></p>
      </div>
      <button className="btn ghost wide" onClick={() => setPosting(e)}><Icon name="image" size={18} /> Post a photo</button>

      {big && (
        <button className="code-big" onClick={() => setBig(false)} aria-label="Close big code">
          <span>Check-in code · {e.title}</span>
          <strong>{code}</strong>
          <span>New code in {secs}s · tap to close</span>
        </button>
      )}
      {posting && <PostPhotos e={posting} onClose={() => setPosting(null)} />}
    </div>
  )
}
