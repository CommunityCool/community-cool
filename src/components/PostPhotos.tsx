import { useState } from 'react'
import type { DemoEvent } from '../events'
import { sceneFor } from '../data/photos'
import { updateDemo } from '../demoState'
import { PhotoArt } from './PhotoArt'
import { Icon } from './Icon'
import { t } from '../i18n'

// Captions and checks are English keys, shown with t(); the caption is saved in English and translated where it's shown.
const captions = ['Great energy today!', 'Thanks for coming out!', 'What a turnout!', 'So much fun. See you next time!']
const checks = [
  'It’s a wide shot, or just hands and the activity (no close-ups)',
  'No names, jersey numbers or name tags in it',
  'Every face is blurred or covered with an emoji (checked again before it posts)',
]

// Host photo posting, with the "shoot wide, no faces" rules up front.
// The demo uses drawn sample shots instead of the real camera, so no real photos are ever used.
export function PostPhotos({ e, onClose }: { e: DemoEvent; onClose: () => void }) {
  const scene = sceneFor(e)
  const [pick, setPick] = useState<number | null>(null)
  const [caption, setCaption] = useState(captions[0])
  const [ok, setOk] = useState<boolean[]>(checks.map(() => false))
  const ready = pick !== null && ok.every(Boolean)
  const [blurring, setBlurring] = useState(false)

  // Every photo goes through automatic face blurring before it's posted.
  // (Demo: the sample shots have no faces, so this step is shown, not real. A real app runs a
  // face-detection model on the photo and blurs every face it finds before upload.)
  function post() {
    if (pick === null) return
    setBlurring(true)
    setTimeout(() => {
      updateDemo((s) => ({ ...s, hostPhotos: [...s.hostPhotos, { id: `${e.id}-posted-${Date.now()}`, eventId: e.id, scene, variant: pick, caption, at: Date.now() }] }))
      onClose()
    }, 1400)
  }

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Post photos')} onClick={onClose}>
      <div className="sheet post-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        <h2>{t('Post a photo')}</h2>
        <p className="muted small">{e.title}</p>
        <div className="rules-card">
          <p><strong>{t('Wide shots, hands and the activity only. Never close-ups.')}</strong></p>
          <ul className="checks">
            <li><Icon name="check" size={16} /> {t('The whole room or field, from far back')}</li>
            <li><Icon name="check" size={16} /> {t('Hands, equipment, the project, the ball')}</li>
            <li><Icon name="shield" size={16} /> {t('All faces are blurred automatically before posting')}</li>
          </ul>
          <ul className="checks no">
            <li><Icon name="lock" size={16} /> {t('Close-ups of anyone, names, name tags, jersey numbers')}</li>
            <li><Icon name="lock" size={16} /> {t('Tagging or naming anyone (there’s no way to, on purpose)')}</li>
          </ul>
        </div>

        <h3 className="ps-h3">{t('Pick a photo')} <span className="muted small">{t('(demo: sample shots, not your camera)')}</span></h3>
        <div className="roll">
          {[3, 4, 5].map((v) => (
            <button key={v} className={'roll-pic' + (pick === v ? ' on' : '')} aria-pressed={pick === v} onClick={() => setPick(v)}>
              <PhotoArt s={scene} v={v} />
              {pick === v && <span className="tick"><Icon name="check" size={16} /></span>}
            </button>
          ))}
        </div>

        <h3 className="ps-h3">{t('Caption')}</h3>
        <div className="chips wrap">
          {captions.map((c) => <button key={c} className={'chip' + (caption === c ? ' on' : '')} onClick={() => setCaption(c)}>{t(c)}</button>)}
        </div>
        <p className="fine">{t('Captions are picked from a list, so no one can be named.')}</p>

        <fieldset className="photo-set">
          <legend>{t('Before you post')}</legend>
          {checks.map((c, i) => (
            <label key={c} className={'ps-opt' + (ok[i] ? ' on' : '')}>
              <input type="checkbox" checked={ok[i]} onChange={() => setOk(ok.map((x, j) => (j === i ? !x : x)))} />
              <span><strong>{t(c)}</strong></span>
            </label>
          ))}
        </fieldset>
        {blurring ? (
          <div className="blurring" role="status"><span className="spin" /> {t('Blurring faces automatically…')}</div>
        ) : (
          <button className="btn primary big wide" disabled={!ready} onClick={post}>{t('Blur faces & post')}</button>
        )}
        <p className="fine">{t('Demo: the sample shots have no faces, so the blur step is shown, not real. Any parent can remove a photo in one tap; it’s hidden right away while the Safety team reviews it.')}</p>
      </div>
    </div>
  )
}
