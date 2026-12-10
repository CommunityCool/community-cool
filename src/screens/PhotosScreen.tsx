import { useMemo, useState } from 'react'
import { buildEvents, isLive, type DemoEvent } from '../events'
import { allPhotosFor, type Photo } from '../data/photos'
import { hostById } from '../data/hosts'
import { kids, photoSettings, removalReasons } from '../data/family'
import { isHidden, requestRemoval } from '../family'
import { updateDemo, useDemo } from '../demoState'
import { PhotoArt } from '../components/PhotoArt'
import { Icon } from '../components/Icon'

export function PhotosScreen({ onSettings }: { onSettings: () => void }) {
  const demo = useDemo()
  const now = new Date()
  const events = useMemo(() => buildEvents(), [])
  // Live events first (posted today), then a few recent ones
  const list = [...events.filter((e) => isLive(e, now)), ...events.filter((e) => !isLive(e, now) && e.end > now).slice(0, 4)]
  const [asking, setAsking] = useState<{ p: Photo; e: DemoEvent } | null>(null)
  const [reason, setReason] = useState(removalReasons[0])
  const [toast, setToast] = useState('')

  function send() {
    if (!asking) return
    updateDemo((s) => requestRemoval(s, asking.p.id, asking.e.id, reason, Date.now()))
    setAsking(null)
    setToast('Photo hidden. The Safety team will review it.')
    setTimeout(() => setToast(''), 2500)
  }

  return (
    <div className="pphotos">
      <h1 className="page-title">Event photos</h1>
      <section className="info-card">
        <p><Icon name="shield" size={18} /> <strong>Any parent can ask to remove any photo.</strong> It’s hidden for everyone right away while the Safety team reviews it.</p>
        <ul className="ps-summary">
          {kids.map((k) => <li key={k.id}><span>{k.name.split(' ')[0]}</span><strong>{photoSettings.find((o) => o.id === demo.photoSettings[k.id])!.label}</strong></li>)}
        </ul>
        <button className="btn ghost sm" onClick={onSettings}>Change photo settings</button>
      </section>

      {list.map((e) => (
        <section key={e.id} className="pp-event">
          <h2>{e.title}</h2>
          <p className="muted small">Posted by {hostById[e.hostId].name} · {isLive(e, now) ? 'today' : 'last time'}</p>
          <div className="pp-grid">
            {allPhotosFor(e, isLive(e, now), demo.hostPhotos).map((p) => {
              const hidden = isHidden(demo, p.id)
              return (
                <figure key={p.id} className={'pp-photo' + (hidden ? ' hidden' : '')}>
                  <div className="photo-img">{hidden ? <span className="hid"><Icon name="lock" size={22} />Hidden</span> : <PhotoArt s={p.scene} v={p.variant} />}</div>
                  {hidden
                    ? <figcaption className="muted small">Removal requested · under review</figcaption>
                    : <button className="linkish small" onClick={() => { setReason(removalReasons[0]); setAsking({ p, e }) }}>Ask to remove</button>}
                </figure>
              )
            })}
          </div>
        </section>
      ))}

      {asking && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Ask to remove photo" onClick={() => setAsking(null)}>
          <div className="sheet rm-sheet" onClick={(ev) => ev.stopPropagation()}>
            <div className="grabber" />
            <h2>Ask to remove this photo?</h2>
            <div className="rm-preview"><PhotoArt s={asking.p.scene} v={asking.p.variant} /></div>
            <p className="muted small">{asking.e.title}</p>
            <fieldset className="photo-set">
              <legend>Why? (only the Safety team sees this)</legend>
              {removalReasons.map((r) => (
                <label key={r} className={'ps-opt' + (reason === r ? ' on' : '')}>
                  <input type="radio" name="rm-reason" checked={reason === r} onChange={() => setReason(r)} />
                  <span><strong>{r}</strong></span>
                </label>
              ))}
            </fieldset>
            <button className="btn primary big wide" onClick={send}>Hide it now and send</button>
            <button className="btn ghost wide" onClick={() => setAsking(null)}>Cancel</button>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
