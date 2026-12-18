import { useEvents } from '../useEvents'
import { fewer5, SMALL_NOTE } from '../sponsor.ts'
import { useEffect, useState } from 'react'
import { dayLabel, isLive, timeRange, type DemoEvent } from '../events'
import { placeById } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { isHidden } from '../family'
import { useDemo } from '../demoState'
import { EventImage } from '../components/EventCover'
import { submissionCover } from '../admin'
import { PostPhotos } from '../components/PostPhotos'
import { Icon } from '../components/Icon'
import { goingCount, hereNow } from '../counts'
import { EditEventSheet } from '../components/EditEventSheet'
import { SubmitScreen } from './SubmitScreen'
import type { Submission } from '../hostRules'
import { addDays, fmtDay } from '../tz'
import { useBackStep } from '../useBackStep'
import { fixEs, locale, t } from '../i18n'

export const HOST_ID = 'dana'

const nice = (x: string) => fixEs(new Date(`2000-01-01T${x}`).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }))
const subDay = (at: number, day: number) => fmtDay(addDays(at, day))

export function HostEvents({ onCode, onOpen, onSubmit }: { onCode: () => void; onOpen: (e: DemoEvent) => void; onSubmit: () => void }) {
  const demo = useDemo()
  const now = new Date()
  const mine = useEvents({ includeHidden: true }).filter((e) => e.hostId === HOST_ID)
  const [posting, setPosting] = useState<DemoEvent | null>(null)
  const [editing, setEditing] = useState<DemoEvent | null>(null)
  const [editingSub, setEditingSub] = useState<Submission | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  useEffect(() => { if (!saved) return; const tm = setTimeout(() => setSaved(null), 4500); return () => clearTimeout(tm) }, [saved])
  const upcoming = mine.filter((e) => e.end > now)
  const subs = demo.submissions.filter((x) => x.hostId === HOST_ID && x.status !== 'withdrawn').reverse()
  const paused = demo.suspended.includes(HOST_ID)
  const orgName = (id: string) => currentCommunity.approvers.find((a) => a.id === id)?.name ?? id

  return (
    <div className="host">
      <section className="host-id">
        <span className="host-av">CD</span>
        <div><strong>Coach Dana M.</strong><span className="ok-pill"><Icon name="shield" size={14} /> {t('Approved host · adult 18+')}</span></div>
      </section>

      <h1 className="page-title">{t('My events')}</h1>
      {upcoming.map((e) => {
        const live = isLive(e, now)
        const down = demo.removedEvents.includes(e.id)
        const here = hereNow(e, demo)
        const posted = demo.hostPhotos.filter((p) => p.eventId === e.id)
        const hidden = posted.filter((p) => isHidden(demo, p.id)).length
        return (
          <section key={e.id} className={'host-ev' + (live ? ' live' : '')}>
            <button className="host-ev-top" onClick={() => onOpen(e)}>
              <div className="mini-art"><EventImage event={e} /></div>
              <span className="mini-text">
                <small className={live ? 'live-word' : 'muted'}>{live ? t('● LIVE NOW') : dayLabel(e.start, now)} · {timeRange(e)}</small>
                <strong>{e.title}</strong>
                <small className="muted">{placeById[e.placeId].name}</small>
                {down && <small className="status rejected">{t('Taken down by the Safety team')}</small>}
                {e.canceled && <small className="status rejected">{t('Canceled · {reason}', { reason: t(e.canceled.reason) })}</small>}
              </span>
            </button>
            <div className="host-counts">
              {live && <span><strong>{fewer5(here)}</strong> {t('here now')}</span>}
              <span><strong>{fewer5(goingCount(e, demo))}</strong> {t('going')}</span>
              {posted.length > 0 && <span><strong>{posted.length}</strong> {posted.length > 1 ? t('photos posted') : t('photo posted')}{hidden ? ' ' + t('({n} hidden)', { n: hidden }) : ''}</span>}
            </div>
            {live && !paused && !down && !e.canceled && (
              <div className="row">
                <button className="btn primary" onClick={onCode}><Icon name="hash" size={18} /> {t('Live code')}</button>
                <button className="btn ghost" onClick={() => setPosting(e)}><Icon name="image" size={18} /> {t('Post photo')}</button>
              </div>
            )}
            {!paused && !down && !e.canceled && (
              <button className="linkish small host-edit" onClick={() => setEditing(e)}><Icon name="pen" size={14} /> {live ? t('Edit description') : t('Edit or cancel')}</button>
            )}
          </section>
        )
      })}

      <p className="sp-foot muted small"><Icon name="lock" size={14} /> {t(SMALL_NOTE)}</p>

      <h2 className="ep-h2">{t('Sent for approval')}</h2>
      {subs.length === 0 ? (
        <div className="empty small-empty"><p className="muted">{t('Nothing waiting.')}</p><button className="btn ghost" onClick={onSubmit}><Icon name="plus" size={18} /> {t('Submit an event')}</button></div>
      ) : subs.map((s) => (
        <section key={s.id} className="host-ev">
          <div className="host-ev-top" role={s.status === 'pending' ? 'button' : undefined} tabIndex={s.status === 'pending' ? 0 : undefined}
            onClick={() => s.status === 'pending' && setEditingSub(s)}>
            <div className="mini-art"><EventImage event={submissionCover(s, Date.now())} /></div>
            <span className="mini-text">
              <small className="muted">{subDay(s.at, s.day)} · {nice(s.start)} – {nice(s.end)}</small>
              <strong>{s.title}</strong>
              <span className={'status ' + s.status}>
                {s.status === 'pending' ? t('Waiting for {org} · tap to edit or withdraw', { org: orgName(s.approverId) }) : s.status === 'approved' ? t('Approved by {org}', { org: orgName(s.approverId) }) : s.note ? t('Not approved by {org}: {note}', { org: orgName(s.approverId), note: t(s.note) }) : t('Not approved by {org}', { org: orgName(s.approverId) })}
              </span>
            </span>
          </div>
        </section>
      ))}

      {posting && <PostPhotos e={posting} onClose={() => setPosting(null)} />}
      {editing && <EditEventSheet e={editing} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); setSaved(m) }} />}
      {saved && <div className="toast" role="status" onClick={() => setSaved(null)}>{saved}</div>}
      {editingSub && (
        <EditSubPage sub={editingSub} onClose={() => setEditingSub(null)} />
      )}
    </div>
  )
}

// Editing a pending event is a full page, so it's one step in the history (the phone's swipe-back closes it).
function EditSubPage({ sub, onClose }: { sub: Submission; onClose: () => void }) {
  const back = useBackStep(onClose)
  return (
    <div className="overlay edit-page" role="dialog" aria-modal="true" aria-label={t('Edit your event')}>
      <SubmitScreen editing={sub} onDone={back} onClose={back} />
    </div>
  )
}
