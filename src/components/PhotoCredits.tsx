import { photoLibrary, photoById } from '../data/photoLibrary'
import { Icon } from './Icon'

// Open the credits screen from anywhere (event page, role menu, Me tab).
export const openCredits = () => window.dispatchEvent(new Event('cc:credits'))

// Short credit right under a photo (Creative Commons asks for credit near the work).
export function PhotoCredit({ photo }: { photo?: string }) {
  const p = photo ? photoById[photo] : undefined
  if (!p) return null
  return (
    <p className="photo-credit">
      Photo: <a href={p.sourceUrl} target="_blank" rel="noreferrer">{p.credit}</a> ·{' '}
      <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a> ·{' '}
      <button className="linkish" onClick={openCredits}>All photo credits</button>
    </p>
  )
}

// Full list: Title, Author, Source, License for every sample photo.
export function PhotoCredits({ onClose }: { onClose: () => void }) {
  return (
    <div className="event-page credits-page" role="dialog" aria-modal="true" aria-label="Photo credits">
      <div className="cr-head">
        <button className="back static" onClick={onClose} aria-label="Back"><Icon name="back" /></button>
        <h1>Photo credits</h1>
      </div>
      <div className="ep-body">
        <p className="muted">
          Sample event photos are free-licensed photos from Wikimedia Commons, chosen to show places and activities
          with no recognizable faces. Changes: resized to 1000 px wide and cropped to fit. In the real app, hosts
          upload their own cover photo. Events without a photo use a poster-style cover.
        </p>
        <ul className="cr-list">
          {photoLibrary.map((p) => (
            <li key={p.id}>
              <img src={p.src} alt="" loading="lazy" />
              <div>
                <strong>{p.title}</strong>
                <span>“{p.original}” by {p.credit}</span>
                <span>
                  <a href={p.sourceUrl} target="_blank" rel="noreferrer">Wikimedia Commons</a> ·{' '}
                  <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="muted small">Icons: Lucide (ISC license). Fonts: Archivo and Fraunces (SIL Open Font License). Map © OpenStreetMap contributors.</p>
      </div>
    </div>
  )
}
