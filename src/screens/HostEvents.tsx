import { useEvents } from '../useEvents'
import { useState } from 'react'
import { dayLabel, isLive, timeRange, type DemoEvent } from '../events'
import { placeById } from '../data/places'
import type { CategoryId } from '../data/categories'
import { currentCommunity } from '../community/sun-prairie'
import { isHidden } from '../family'
import { useDemo } from '../demoState'
import { CategoryArt, type SceneId } from '../components/CategoryArt'
import { PostPhotos } from '../components/PostPhotos'
import { Icon } from '../components/Icon'

export const HOST_ID = 'dana'

const nice = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
const subDay = (at: number, day: number) => {
  const d = new Date(at)
  d.setDate(d.getDate() + day)
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function HostEvents({ onCode, onOpen, onSubmit }: { onCode: () => void; onOpen: (e: DemoEvent) => void; onSubmit: () => void }) {
  const demo = useDemo()
  const now = new Date()
  const mine = useEvents({ includeHidden: true }).filter((e) => e.hostId === HOST_ID)
  const [posting, setPosting] = useState<DemoEvent | null>(null)
  const upcoming = mine.filter((e) => e.end > now)
  const subs = demo.submissions.filter((x) => x.hostId === HOST_ID).reverse()
  const paused = demo.suspended.includes(HOST_ID)
  const orgName = (id: string) => currentCommunity.approvers.find((a) => a.id === id)?.name ?? id

  return (
    <div className="host">
      <section className="host-id">
        <span className="host-av">CD</span>
        <div><strong>Coach Dana M.</strong><span className="ok-pill"><Icon name="shield" size={14} /> Approved host · adult 18+</span></div>
      </section>

      <h1 className="page-title">My events</h1>
      {upcoming.map((e) => {
        const live = isLive(e, now)
        const down = demo.removedEvents.includes(e.id)
        const here = e.checkedIn + (demo.checkins[e.id] ? 1 : 0)
        const posted = demo.hostPhotos.filter((p) => p.eventId === e.id)
        const hidden = posted.filter((p) => isHidden(demo, p.id)).length
        return (
          <section key={e.id} className={'host-ev' + (live ? ' live' : '')}>
            <button className="host-ev-top" onClick={() => onOpen(e)}>
              <CategoryArt category={e.category} scene={e.scene} className="mini-art" />
              <span className="mini-text">
                <small className={live ? 'live-word' : 'muted'}>{live ? '● LIVE NOW' : dayLabel(e.start, now)} · {timeRange(e)}</small>
                <strong>{e.title}</strong>
                <small className="muted">{placeById[e.placeId].name}</small>
                {down && <small className="status rejected">Taken down by the Safety team</small>}
              </span>
            </button>
            <div className="host-counts">
              {live && <span><strong>{here}</strong> checked in</span>}
              <span><strong>{e.going + (demo.going.includes(e.id) ? 1 : 0)}</strong> going</span>
              {posted.length > 0 && <span><strong>{posted.length}</strong> photo{posted.length > 1 ? 's' : ''} posted{hidden ? ` (${hidden} hidden)` : ''}</span>}
            </div>
            {live && !paused && !demo.removedEvents.includes(e.id) && (
              <div className="row">
                <button className="btn primary" onClick={onCode}><Icon name="hash" size={18} /> Live code</button>
                <button className="btn ghost" onClick={() => setPosting(e)}><Icon name="image" size={18} /> Post photo</button>
              </div>
            )}
          </section>
        )
      })}

      <h2 className="ep-h2">Sent for approval</h2>
      {subs.length === 0 ? (
        <div className="empty small-empty"><p className="muted">Nothing waiting.</p><button className="btn ghost" onClick={onSubmit}><Icon name="plus" size={18} /> Submit an event</button></div>
      ) : subs.map((s) => (
        <section key={s.id} className="host-ev">
          <div className="host-ev-top">
            <CategoryArt category={s.category as CategoryId} scene={s.scene as SceneId} className="mini-art" />
            <span className="mini-text">
              <small className="muted">{subDay(s.at, s.day)} · {nice(s.start)} – {nice(s.end)}</small>
              <strong>{s.title}</strong>
              <span className={'status ' + s.status}>
                {s.status === 'pending' ? `Waiting for ${orgName(s.approverId)}` : s.status === 'approved' ? `Approved by ${orgName(s.approverId)}` : `Not approved by ${orgName(s.approverId)}${s.note ? `: ${s.note}` : ''}`}
              </span>
            </span>
          </div>
        </section>
      ))}

      {posting && <PostPhotos e={posting} onClose={() => setPosting(null)} />}
    </div>
  )
}
