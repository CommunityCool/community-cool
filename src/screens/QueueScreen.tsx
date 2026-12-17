import { useState } from 'react'
import { currentCommunity } from '../community/sun-prairie'
import { hostById } from '../data/hosts'
import { placeById } from '../data/places'
import { categoryById } from '../data/categories'
import { decide, photoReviewer, queueFor, reviewRemoval, submissionCover } from '../admin'
import { useEvents } from '../useEvents'
import { isLive } from '../events'
import { allPhotosFor } from '../data/photos'
import { PhotoArt } from '../components/PhotoArt'
import { prizeLabel } from '../eventExtras'
import { updateDemo, useDemo } from '../demoState'
import { EventImage } from '../components/EventCover'
import { Icon } from '../components/Icon'
import type { Submission } from '../hostRules'

const reasons = ['Not free or not public', 'Wrong place or time', 'Not a good fit for teens', 'Needs more details']
const nice = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
const when = (s: Submission) => {
  const d = new Date(s.at)
  d.setDate(d.getDate() + s.day)
  return `${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · ${nice(s.start)} – ${nice(s.end)}`
}
const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000))
  return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} hr ago`
}

function QueueCard({ s, org }: { s: Submission; org: { id: string; name: string } }) {
  const [declining, setDeclining] = useState(false)
  const host = hostById[s.hostId]
  const act = (approve: boolean, note?: string) =>
    updateDemo((st) => ({
      ...decide(st, s.id, org.id, approve, note),
      audit: [...st.audit, { at: Date.now(), who: `${org.name} staff`, what: `${approve ? 'Approved' : 'Declined'} “${s.title}”${note ? ` (${note})` : ''}` }],
    }))
  return (
    <section className="q-card">
      <div className="q-art"><EventImage event={submissionCover(s, Date.now())} /></div>
      <div className="q-body">
        <small className="muted">{s.kindName ?? categoryById[s.category].label}{s.activityName ? ` · ${s.activityName}` : ''} · sent {ago(s.at)}{s.edited ? ` · updated by host ${ago(s.edited)}` : ''}</small>
        <h2>{s.title}</h2>
        <ul className="tk-facts">
          <li><Icon name="calendar" size={18} /> {when(s)}</li>
          <li><Icon name="pin" size={18} /> {placeById[s.placeId]?.name ?? 'New place'}{placeById[s.placeId]?.approved === false && <span className="muted"> · {placeById[s.placeId].address}</span>}</li>
          {s.capacity && <li><Icon name="ticket" size={18} /> Limit {s.capacity}</li>}
          {s.prize && <li><Icon name="gift" size={18} /> {prizeLabel(s.prize)} · {s.prize.count} prizes</li>}
          <li><Icon name="users" size={18} /> {s.grades}</li>
          <li><Icon name="user" size={18} /> {host.name} <span className="ok-pill"><Icon name="shield" size={12} /> approved host</span></li>
        </ul>
        <p className="q-blurb">{s.blurb}</p>
        {placeById[s.placeId]?.approved === false && (
          <div className="q-flag">
            <span><Icon name="flag" size={16} /> <strong>New place</strong>, not on the approved list yet. Check it’s a public place.</span>
            <button className="btn sm ghost" onClick={() => updateDemo((st) => ({
              ...st, addedPlaces: st.addedPlaces.map((p) => (p.id === s.placeId ? { ...p, approved: true } : p)),
              audit: [...st.audit, { at: Date.now(), who: `${org.name} staff`, what: `Added “${placeById[s.placeId].name}” to the approved places` }],
            }))}>Add to approved places</button>
          </div>
        )}
        <ul className="checks"><li><Icon name="check" size={16} /> Host promised: free &amp; public, public place, photo rules</li></ul>
        {!declining ? (
          <div className="row">
            <button className="btn ghost" onClick={() => setDeclining(true)}>Decline</button>
            <button className="btn primary" onClick={() => act(true)}><Icon name="check" size={18} /> Approve</button>
          </div>
        ) : (
          <div className="decline">
            <p className="small"><strong>Why?</strong> The host sees this reason.</p>
            <div className="chips wrap">{reasons.map((r) => <button key={r} className="chip" onClick={() => act(false, r)}>{r}</button>)}</div>
            <button className="linkish" onClick={() => setDeclining(false)}>Cancel</button>
          </div>
        )}
      </div>
    </section>
  )
}

export function QueueScreen() {
  const demo = useDemo()
  const org = currentCommunity.approvers.find((a) => a.id === demo.approverOrg) ?? currentCommunity.approvers[0]
  const queue = queueFor(demo.submissions, org.id)
  const done = demo.submissions.filter((s) => s.approverId === org.id && (s.status === 'approved' || s.status === 'rejected')).reverse()
  const events = useEvents({ includeHidden: true })
  const now = Date.now()
  const alerts = demo.changeAlerts.filter((a) => a.orgId === org.id).reverse().slice(0, 5)
  const photoOf = (r: { photoId: string; eventId: string }) => {
    const e = events.find((x) => x.id === r.eventId)
    return e ? { e, p: allPhotosFor(e, isLive(e, new Date(now)), demo.hostPhotos).find((x) => x.id === r.photoId) } : null
  }
  const reports = demo.removals.filter((r) => r.status === 'pending' && photoReviewer(r, hostById[events.find((e) => e.id === r.eventId)?.hostId ?? ''], now) === org.id)
  const kinds = org.approves.map((k) => categoryById[k as keyof typeof categoryById]?.label).filter(Boolean).join(', ')
  return (
    <div className="queue">
      <section className="org-card">
        <span className="muted small">Signed in as staff at</span>
        <strong>{org.name}</strong>
        <span className="muted small">You approve every event your own hosts send{kinds ? ` (mostly ${kinds})` : ''}. Other organizations’ events never show here.</span>
      </section>
      <div className="field">
        <span className="small muted">Demo: switch organization</span>
        <div className="chips">
          {currentCommunity.approvers.map((a) => {
            const n = queueFor(demo.submissions, a.id).length
            return (
              <button key={a.id} className={'chip' + (a.id === org.id ? ' on' : '')} onClick={() => updateDemo((s) => ({ ...s, approverOrg: a.id }))}>
                {a.name}{n > 0 && <span className="count">{n}</span>}
              </button>
            )
          })}
        </div>
      </div>
      <h1 className="page-title">To approve <span className="muted">({queue.length})</span></h1>
      {queue.length === 0 && <div className="empty"><p><strong>All caught up.</strong></p><p className="muted">New events from hosts land here.</p></div>}
      {queue.map((s) => <QueueCard key={s.id} s={s} org={org} />)}
      {reports.length > 0 && (<>
        <h2 className="ep-h2">Reported photos <span className="muted">({reports.length})</span></h2>
        <p className="muted small">From your hosts’ events. Hidden right away; kids and parents see “Reviewed by the Community Cool team”. Not handled in 48 hours? It goes to the Community Cool team.</p>
        {reports.map((r) => {
          const info = photoOf(r)
          const log = (st: typeof demo, what: string) => ({ ...st, audit: [...st.audit, { at: Date.now(), who: `${org.name} staff`, what }] })
          return (
            <section key={r.photoId} className="sf-card q-report">
              <div className="sf-photo">{info?.p && <PhotoArt s={info.p.scene} v={info.p.variant} />}</div>
              <p><strong>{info?.e.title ?? 'Event photo'}</strong><br /><span className="muted small">Reported {ago(r.at)} · “{r.reason}”</span></p>
              <div className="row">
                <button className="btn ghost" onClick={() => updateDemo((st) => log(reviewRemoval(st, r.photoId, false), `Kept a reported photo from “${info?.e.title}”`))}>Keep</button>
                <button className="btn primary" onClick={() => updateDemo((st) => log(reviewRemoval(st, r.photoId, true), `Removed a reported photo from “${info?.e.title}”`))}>Remove</button>
              </div>
            </section>
          )
        })}
      </>)}
      {alerts.length > 0 && (<>
        <h2 className="ep-h2">Changes to approved events</h2>
        <ul className="kid-list change-list">
          {alerts.map((a) => (
            <li key={a.id}><strong>{a.title}</strong>
              <span className="muted small">{a.what} · {ago(a.at)}{a.undone ? ' · undone' : ''}</span>
              {!a.undone && !a.what.startsWith('Canceled') && (
                <button className="linkish small" onClick={() => updateDemo((st) => {
                  const edits = { ...st.eventEdits }
                  if (a.before) edits[a.eventId] = a.before
                  else delete edits[a.eventId]
                  const going = st.going.includes(a.eventId) || st.waitlist.includes(a.eventId)
                  const t = Date.now()
                  return {
                    ...st, eventEdits: edits,
                    changeAlerts: st.changeAlerts.map((x) => (x.id === a.id ? { ...x, undone: true } : x)),
                    inbox: going ? [...st.inbox, { id: `t:${a.eventId}:${t}`, to: 'teen' as const, title: a.title, body: 'Change undone: back to the original plan.', eventId: a.eventId, at: t }] : st.inbox,
                    audit: [...st.audit, { at: t, who: `${org.name} staff`, what: `Undid a change to “${a.title}”` }],
                  }
                })}>Undo</button>
              )}
              {!a.undone && a.what.startsWith('Canceled') && (
                <button className="linkish small" onClick={() => updateDemo((st) => {
                  const c = { ...st.canceled }; delete c[a.eventId]
                  return { ...st, canceled: c, changeAlerts: st.changeAlerts.map((x) => (x.id === a.id ? { ...x, undone: true } : x)) }
                })}>Undo</button>
              )}
            </li>
          ))}
        </ul>
      </>)}
      {done.length > 0 && (<>
        <h2 className="ep-h2">Decided</h2>
        <ul className="kid-list">
          {done.map((s) => (
            <li key={s.id}><strong>{s.title}</strong>
              <span className={'status ' + s.status}>{s.status === 'approved' ? 'Approved · now in Explore and on the map' : `Declined · ${s.note ?? ''}`}</span></li>
          ))}
        </ul>
      </>)}
    </div>
  )
}
