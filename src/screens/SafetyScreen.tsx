import { useState } from 'react'
import { allPhotosFor } from '../data/photos'
import { accounts } from '../data/samplePending'
import { hostById } from '../data/hosts'
import { adminRemovePhoto, photoReviewer, REVIEW_HOURS, reviewRemoval, toggle } from '../admin'
import { isHidden } from '../family'
import { isLive } from '../events'
import { updateDemo, useDemo, type DemoState } from '../demoState'
import { useEvents } from '../useEvents'
import { PhotoArt } from '../components/PhotoArt'
import { Icon } from '../components/Icon'

const WHO = 'Safety team'
const time = (t: number) => new Date(t).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })
const log = (s: DemoState, what: string): DemoState => ({ ...s, audit: [...s.audit, { at: Date.now(), who: WHO, what }] })

export function SafetyScreen() {
  const demo = useDemo()
  const all = useEvents({ includeHidden: true })
  const now = new Date()
  const [confirm, setConfirm] = useState<{ label: string; run: () => void } | null>(null)
  const photoInfo = (id: string) => {
    for (const e of all) {
      const p = allPhotosFor(e, isLive(e, now), demo.hostPhotos).find((x) => x.id === id)
      if (p) return { p, e }
    }
    return null
  }
  // The Community Cool team (owner) is the backstop: reports not handled in 48 hours, or about an organization's own staff
  const pending = demo.removals.filter((r) => r.status === 'pending' && photoReviewer(r, hostById[all.find((e) => e.id === r.eventId)?.hostId ?? ''], now.getTime()) === 'community-cool')
  const liveEvents = all.filter((e) => isLive(e, now))
  const recentPhotos = liveEvents.flatMap((e) => allPhotosFor(e, true, demo.hostPhotos).map((p) => ({ p, e }))).filter(({ p }) => !isHidden(demo, p.id))
  const upcoming = all.filter((e) => e.end > now).slice(0, 8)

  return (
    <div className="safety">
      <h1 className="page-title">Safety</h1>
      <p className="muted small">Shared by all approving organizations. Every action is logged.</p>

      <h2 className="ep-h2">Reported photos for the Community Cool team <span className="muted">({pending.length})</span></h2>
      <p className="muted small">Reports go first to the organization that approved the host. These came here because nobody handled them in {REVIEW_HOURS} hours, or they’re about an organization’s own staff.</p>
      {pending.length === 0 && <p className="muted small">None waiting.</p>}
      {pending.map((r) => {
        const info = photoInfo(r.photoId)
        return (
          <section key={r.photoId} className="sf-card">
            <div className="sf-photo">{info && <PhotoArt s={info.p.scene} v={info.p.variant} />}<span className="hid-tag"><Icon name="lock" size={14} /> Hidden now</span></div>
            <p><strong>{info?.e.title ?? 'Event photo'}</strong><br /><span className="muted small">Reported · {time(r.at)}</span></p>
            <p className="sf-reason">“{r.reason}”</p>
            <div className="row">
              <button className="btn ghost" onClick={() => updateDemo((s) => log(reviewRemoval(s, r.photoId, false), `Put back a photo from “${info?.e.title}”`))}>Put it back</button>
              <button className="btn primary" onClick={() => updateDemo((s) => log(reviewRemoval(s, r.photoId, true), `Kept a photo removed from “${info?.e.title}”`))}>Keep it removed</button>
            </div>
          </section>
        )
      })}

      <h2 className="ep-h2">Photos posted today</h2>
      <div className="pp-grid">
        {recentPhotos.map(({ p, e }) => (
          <figure key={p.id} className="pp-photo">
            <div className="photo-img"><PhotoArt s={p.scene} v={p.variant} /></div>
            <button className="linkish small" onClick={() => setConfirm({ label: `Remove this photo from “${e.title}”?`, run: () => updateDemo((s) => log(adminRemovePhoto(s, p.id, e.id, Date.now()), `Removed a photo from “${e.title}”`)) })}>Remove</button>
          </figure>
        ))}
      </div>

      <h2 className="ep-h2">Events</h2>
      <ul className="kid-list">
        {upcoming.map((e) => {
          const down = demo.removedEvents.includes(e.id)
          return (
            <li key={e.id} className="chap-row">
              <span><strong>{e.title}</strong><span>{hostById[e.hostId]?.name}{isLive(e, now) ? ' · live now' : ''}{down ? ' · taken down' : ''}</span></span>
              {down
                ? <button className="btn ghost sm" onClick={() => updateDemo((s) => log({ ...s, removedEvents: toggle(s.removedEvents, e.id, false) }, `Restored event “${e.title}”`))}>Restore</button>
                : <button className="btn danger sm" onClick={() => setConfirm({ label: `Take down “${e.title}”? It disappears for teens and parents right away.`, run: () => updateDemo((s) => log({ ...s, removedEvents: toggle(s.removedEvents, e.id, true) }, `Took down event “${e.title}”`)) })}>Take down</button>}
            </li>
          )
        })}
      </ul>

      <h2 className="ep-h2">Accounts</h2>
      <p className="muted small">Pausing a host hides their events and stops posting. Pausing a teen stops check-ins; their parent is told.</p>
      <ul className="kid-list">
        {accounts.map((a) => {
          const off = demo.suspended.includes(a.id)
          return (
            <li key={a.id} className="chap-row">
              <span><strong>{a.name} <small className="kind-tag">{a.kind}</small></strong><span>{off ? 'Paused by Safety team' : a.detail}</span></span>
              {off
                ? <button className="btn ghost sm" onClick={() => updateDemo((s) => log({ ...s, suspended: toggle(s.suspended, a.id, false) }, `Un-paused ${a.name}`))}>Un-pause</button>
                : <button className="btn danger sm" onClick={() => setConfirm({ label: `Pause ${a.name}’s account?`, run: () => updateDemo((s) => log({ ...s, suspended: toggle(s.suspended, a.id, true) }, `Paused ${a.name}`)) })}>Pause</button>}
            </li>
          )
        })}
      </ul>

      <h2 className="ep-h2">Action log</h2>
      {demo.audit.length === 0 ? <p className="muted small">No actions yet.</p> : (
        <ul className="log">{[...demo.audit].reverse().slice(0, 12).map((a, i) => <li key={i}><span className="muted small">{time(a.at)} · {a.who}</span>{a.what}</li>)}</ul>
      )}

      {confirm && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Confirm" onClick={() => setConfirm(null)}>
          <div className="sheet dialog" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            <h2>{confirm.label}</h2>
            <p className="muted">You can undo this here. It’s written to the action log.</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn danger" onClick={() => { confirm.run(); setConfirm(null) }}>Yes, do it</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
