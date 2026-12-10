import { useState } from 'react'
import { currentCommunity } from '../community/sun-prairie'
import { hostById } from '../data/hosts'
import { placeById } from '../data/places'
import { categoryById } from '../data/categories'
import { decide, queueFor, submissionCover } from '../admin'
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
        <small className="muted">{categoryById[s.category].label} · sent {ago(s.at)}</small>
        <h2>{s.title}</h2>
        <ul className="tk-facts">
          <li><Icon name="calendar" size={18} /> {when(s)}</li>
          <li><Icon name="pin" size={18} /> {placeById[s.placeId].name}</li>
          <li><Icon name="users" size={18} /> {s.grades}</li>
          <li><Icon name="user" size={18} /> {host.name} <span className="ok-pill"><Icon name="shield" size={12} /> approved host</span></li>
        </ul>
        <p className="q-blurb">{s.blurb}</p>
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
  const done = demo.submissions.filter((s) => s.approverId === org.id && s.status !== 'pending').reverse()
  const kinds = org.approves.map((k) => categoryById[k as keyof typeof categoryById]?.label).filter(Boolean).join(', ')
  return (
    <div className="queue">
      <section className="org-card">
        <span className="muted small">Signed in as staff at</span>
        <strong>{org.name}</strong>
        <span className="muted small">You approve: {kinds}. Other organizations’ events never show here.</span>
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
