import { useState } from 'react'
import type { DemoEvent } from '../events'
import { approvedPlaces, placeById } from '../data/places'
import { updateDemo, useDemo } from '../demoState'
import { applyEdit, cancelReasons, changeNotice, editable, notesFor, type EventEdit } from '../hostChanges'
import { goingCount } from '../counts'
import { Icon } from './Icon'

const times = Array.from({ length: 27 }, (_, i) => {
  const m = 8 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})
const nice = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
const dayNo = (d: Date) => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000)

// Host edits an approved event (live right away) or cancels it (owner, Dec 17 2026). After the start,
// only the description can change.
export function EditEventSheet({ e, onClose, onSaved }: { e: DemoEvent; onClose: () => void; onSaved: (msg: string) => void }) {
  const demo = useDemo()
  const now = Date.now()
  const mode = editable(e, now)
  const old = demo.eventEdits[e.id] ?? {}
  const [title, setTitle] = useState(e.title)
  const [blurb, setBlurb] = useState(e.blurb)
  const [placeId, setPlaceId] = useState(e.placeId)
  const [shift, setShift] = useState(0) // days moved from the date it has now
  const [start, setStart] = useState(hm(e.start))
  const [end, setEnd] = useState(hm(e.end))
  const [canceling, setCanceling] = useState(false)
  const [reason, setReason] = useState<string | null>(null)
  const teenGoing = demo.going.includes(e.id) || demo.waitlist.includes(e.id)
  const going = goingCount(e, demo)
  const days = Array.from({ length: 15 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return { shift: dayNo(d) - dayNo(e.start), label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) }
  })
  const bad = end <= start || title.trim().length < 4 || blurb.trim().length < 10

  function save() {
    if (bad) return
    const next: EventEdit = mode === 'all'
      ? { ...old, title: title.trim(), blurb: blurb.trim(), placeId, start, end, dayShift: (old.dayShift ?? 0) + shift }
      : { ...old, blurb: blurb.trim() }
    const after = applyEdit({ ...e, start: new Date(e.start), end: new Date(e.end) }, { placeId, start, end, dayShift: mode === 'all' ? shift : 0 })
    const what = mode === 'all' ? changeNotice(e, after, (id) => placeById[id]?.name ?? 'a new place') : ''
    updateDemo((s) => ({
      ...s,
      eventEdits: { ...s.eventEdits, [e.id]: next },
      inbox: what ? [...s.inbox, ...notesFor(teenGoing, e.id, title.trim(), what, now)] : s.inbox,
      changeAlerts: what ? [...s.changeAlerts, { id: `ch-${now}`, eventId: e.id, title: title.trim(), orgId: e.approverId, what, at: now, before: s.eventEdits[e.id] }] : s.changeAlerts,
    }))
    onSaved(what ? `Saved and live. ${what}. Everyone going (${going}) and their parents were notified.` : 'Saved. The change is live now.')
  }

  function cancel() {
    if (!reason) return
    updateDemo((s) => ({
      ...s,
      canceled: { ...s.canceled, [e.id]: { reason, at: now } },
      inbox: [...s.inbox, ...notesFor(teenGoing, e.id, `Canceled — sorry! ${e.title}`, `Reason: ${reason}`, now)],
      changeAlerts: [...s.changeAlerts, { id: `ch-${now}`, eventId: e.id, title: e.title, orgId: e.approverId, what: `Canceled: ${reason}`, at: now }],
    }))
    onSaved(`Canceled. Everyone going (${going}) got “Canceled — sorry!” with the reason.`)
  }

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Edit event" onClick={onClose}>
      <div className="sheet edit-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        {!canceling ? (<>
          <h2>Edit event</h2>
          <p className="muted small">{mode === 'all'
            ? 'Changes go live right away. If the date, time or place changes, everyone going and their parents get a notification, and your approver gets a heads-up.'
            : 'It has started, so only the description can change.'}</p>
          {mode === 'all' && (<>
            <label className="field"><span>Title</span><input value={title} onChange={(x) => setTitle(x.target.value)} maxLength={60} /></label>
            <label className="field"><span>Day</span>
              <select value={shift} onChange={(x) => setShift(Number(x.target.value))}>
                {days.map((d) => <option key={d.shift} value={d.shift}>{d.label}</option>)}
              </select>
            </label>
            <div className="two">
              <label className="field"><span>Starts</span><select value={start} onChange={(x) => setStart(x.target.value)}>{times.map((t) => <option key={t} value={t}>{nice(t)}</option>)}</select></label>
              <label className="field"><span>Ends</span><select value={end} onChange={(x) => setEnd(x.target.value)}>{times.map((t) => <option key={t} value={t}>{nice(t)}</option>)}</select></label>
            </div>
            <label className="field"><span>Place</span>
              <select value={placeId} onChange={(x) => setPlaceId(x.target.value)}>
                {approvedPlaces().map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </>)}
          <label className="field"><span>Description</span><textarea value={blurb} onChange={(x) => setBlurb(x.target.value)} rows={3} maxLength={240} /></label>
          {bad && <ul className="problems" role="status"><li>{end <= start ? 'The end time must be after the start time.' : 'Add a title and a short description.'}</li></ul>}
          <div className="row">
            <button className="btn ghost" onClick={onClose}>Close</button>
            <button className="btn primary" disabled={bad} onClick={save}>Save</button>
          </div>
          {mode === 'all' && <button className="linkish small danger-text" onClick={() => setCanceling(true)}><Icon name="x" size={14} /> Cancel this event</button>}
        </>) : (<>
          <h2>Cancel “{e.title}”?</h2>
          <p className="muted small">Everyone going ({going}) gets “Canceled — sorry!” with the reason. It stays marked Canceled for the rest of today, then disappears.</p>
          <div className="chips wrap" role="radiogroup" aria-label="Reason">
            {cancelReasons.map((r) => <button key={r} role="radio" aria-checked={reason === r} className={'chip sm' + (reason === r ? ' on' : '')} onClick={() => setReason(r)}>{r}</button>)}
          </div>
          <div className="row">
            <button className="btn ghost" onClick={() => setCanceling(false)}>Keep it</button>
            <button className="btn primary" disabled={!reason} onClick={cancel}>Cancel event</button>
          </div>
        </>)}
      </div>
    </div>
  )
}
