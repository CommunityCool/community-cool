import { useState } from 'react'
import type { DemoEvent } from '../events'
import { approvedPlaces, placeById } from '../data/places'
import { updateDemo, useDemo } from '../demoState'
import { applyEdit, cancelReasons, changeNotice, editable, notesFor, type EventEdit } from '../hostChanges'
import { goingCount } from '../counts'
import { Icon } from './Icon'
import { addDays, dayNo, fmtDay, hm } from '../tz'
import { fixEs, locale, t } from '../i18n'

const times = Array.from({ length: 27 }, (_, i) => {
  const m = 8 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})
const nice = (x: string) => fixEs(new Date(`2000-01-01T${x}`).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }))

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
    const d = addDays(Date.now(), i)
    return { shift: dayNo(d) - dayNo(e.start), label: fmtDay(d) }
  })
  const bad = end <= start || title.trim().length < 4 || blurb.trim().length < 10

  function save() {
    if (bad) return
    const next: EventEdit = mode === 'all'
      ? { ...old, title: title.trim(), blurb: blurb.trim(), placeId, start, end, dayShift: (old.dayShift ?? 0) + shift }
      : { ...old, blurb: blurb.trim() }
    const after = applyEdit({ ...e, start: new Date(e.start), end: new Date(e.end) }, { placeId, start, end, dayShift: mode === 'all' ? shift : 0 })
    const what = mode === 'all' ? changeNotice(e, after, (id) => placeById[id]?.name ?? t('a new place')) : ''
    updateDemo((s) => ({
      ...s,
      eventEdits: { ...s.eventEdits, [e.id]: next },
      inbox: what ? [...s.inbox, ...notesFor(teenGoing, e.id, title.trim(), what, now)] : s.inbox,
      changeAlerts: what ? [...s.changeAlerts, { id: `ch-${now}`, eventId: e.id, title: title.trim(), orgId: e.approverId, what, at: now, before: s.eventEdits[e.id] }] : s.changeAlerts,
    }))
    onSaved(what ? t('Saved and live. {what}. Everyone going ({n}) and their parents were notified.', { what, n: going }) : t('Saved. The change is live now.'))
  }

  function cancel() {
    if (!reason) return
    updateDemo((s) => ({
      ...s,
      canceled: { ...s.canceled, [e.id]: { reason, at: now } },
      inbox: [...s.inbox, ...notesFor(teenGoing, e.id, t('Canceled — sorry! {title}', { title: e.title }), t('Reason: {reason}', { reason: t(reason) }), now)],
      changeAlerts: [...s.changeAlerts, { id: `ch-${now}`, eventId: e.id, title: e.title, orgId: e.approverId, what: `Canceled: ${reason}`, at: now }], // what: English; QueueScreen translates it when shown
    }))
    onSaved(t('Canceled. Everyone going ({n}) got “Canceled — sorry!” with the reason.', { n: going }))
  }

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Edit event')} onClick={onClose}>
      <div className="sheet edit-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        {!canceling ? (<>
          <h2>{t('Edit event')}</h2>
          <p className="muted small">{mode === 'all'
            ? t('Changes go live right away. If the date, time or place changes, everyone going and their parents get a notification, and your approver gets a heads-up.')
            : t('It has started, so only the description can change.')}</p>
          {mode === 'all' && (<>
            <label className="field"><span>{t('Title')}</span><input value={title} onChange={(x) => setTitle(x.target.value)} maxLength={60} /></label>
            <label className="field"><span>{t('Day')}</span>
              <select value={shift} onChange={(x) => setShift(Number(x.target.value))}>
                {days.map((d) => <option key={d.shift} value={d.shift}>{d.label}</option>)}
              </select>
            </label>
            <div className="two">
              <label className="field"><span>{t('Starts')}</span><select value={start} onChange={(x) => setStart(x.target.value)}>{times.map((tm) => <option key={tm} value={tm}>{nice(tm)}</option>)}</select></label>
              <label className="field"><span>{t('Ends')}</span><select value={end} onChange={(x) => setEnd(x.target.value)}>{times.map((tm) => <option key={tm} value={tm}>{nice(tm)}</option>)}</select></label>
            </div>
            <label className="field"><span>{t('Place')}</span>
              <select value={placeId} onChange={(x) => setPlaceId(x.target.value)}>
                {approvedPlaces().map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </>)}
          <label className="field"><span>{t('Description')}</span><textarea value={blurb} onChange={(x) => setBlurb(x.target.value)} rows={3} maxLength={240} /></label>
          {bad && <ul className="problems" role="status"><li>{end <= start ? t('The end time must be after the start time.') : t('Add a title and a short description.')}</li></ul>}
          <div className="row">
            <button className="btn ghost" onClick={onClose}>{t('Close')}</button>
            <button className="btn primary" disabled={bad} onClick={save}>{t('Save')}</button>
          </div>
          {mode === 'all' && <button className="linkish small danger-text" onClick={() => setCanceling(true)}><Icon name="x" size={14} /> {t('Cancel this event')}</button>}
        </>) : (<>
          <h2>{t('Cancel “{title}”?', { title: e.title })}</h2>
          <p className="muted small">{t('Everyone going ({n}) gets “Canceled — sorry!” with the reason. It stays marked Canceled for the rest of today, then disappears.', { n: going })}</p>
          <div className="chips wrap" role="radiogroup" aria-label={t('Reason')}>
            {cancelReasons.map((r) => <button key={r} role="radio" aria-checked={reason === r} className={'chip sm' + (reason === r ? ' on' : '')} onClick={() => setReason(r)}>{t(r)}</button>)}
          </div>
          <div className="row">
            <button className="btn ghost" onClick={() => setCanceling(false)}>{t('Keep it')}</button>
            <button className="btn primary" disabled={!reason} onClick={cancel}>{t('Cancel event')}</button>
          </div>
        </>)}
      </div>
    </div>
  )
}
