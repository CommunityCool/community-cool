import { useState, type FormEvent } from 'react'
import { categories, type CategoryId } from '../data/categories'
import { places } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { approverFor, suggestScene } from '../hostRules'
import { updateDemo, useDemo } from '../demoState'
import { defaultScene, scenes, categoryIcon, type SceneId } from '../scenes'
import { EventImage } from '../components/EventCover'
import { coverStyleFor, coverStyles, type CoverStyle } from '../covers'
import { at } from '../dates'
import { shrinkPhoto } from '../photoUpload'
import { Icon } from '../components/Icon'
import { HOST_ID } from './HostEvents'

const gradeOptions = ['Grades 6–12', 'Grades 6–8', 'Grades 9–12', 'All ages']
// realistic hours only: 8 AM to 9 PM
const times = Array.from({ length: 27 }, (_, i) => {
  const m = 8 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})
const nice = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
const promises = ['It’s free and open to the public', 'It’s at a public place', 'I’ll follow the photo rules (wide shots, no faces, no names)']

export function SubmitScreen({ onDone }: { onDone: () => void }) {
  const paused = useDemo().suspended.includes(HOST_ID)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<CategoryId>('open-gym')
  const [picked, setPicked] = useState<SceneId | null>(null)
  const [cover, setCover] = useState<CoverStyle | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [noFaces, setNoFaces] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [placeId, setPlaceId] = useState('east-high')
  const [day, setDay] = useState(3)
  const [start, setStart] = useState('18:00')
  const [end, setEnd] = useState('20:00')
  const [grades, setGrades] = useState(gradeOptions[0])
  const [blurb, setBlurb] = useState('')
  const [ok, setOk] = useState(promises.map(() => false))
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState<string | null>(null)

  const suggested = suggestScene(title, defaultScene[category]) as SceneId
  const scene = picked ?? suggested
  const approver = approverFor(currentCommunity, category)
  const previewEvent = {
    id: 'preview-' + title, title: title.trim() || 'Your event title', category, scene, placeId,
    start: at(day, start), end: at(day, end), cover: cover ?? undefined, photo: photo ?? undefined,
  }
  const autoStyle = coverStyles.find((c) => c.id === coverStyleFor({ category }))!

  async function onPhoto(file: File | undefined) {
    setPhotoError('')
    if (!file) return
    try {
      setPhoto(await shrinkPhoto(file))
      setNoFaces(false)
    } catch {
      setPhotoError('That file couldn’t be read as a photo. Try a JPG or PNG.')
    }
  }
  const problems = [
    title.trim().length < 4 && 'Give it a title (at least 4 letters).',
    end <= start && 'The end time must be after the start time.',
    blurb.trim().length < 10 && 'Add a short description.',
    !ok.every(Boolean) && 'Tick all three promises.',
    photo && !noFaces && 'Confirm the cover photo shows no faces.',
  ].filter(Boolean) as string[]

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return { i: i + 1, label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) }
  })

  function submit(ev: FormEvent) {
    ev.preventDefault()
    setTried(true)
    if (problems.length || !approver) return
    updateDemo((s) => ({
      ...s,
      submissions: [...s.submissions, {
        id: `sub-${Date.now()}`, hostId: HOST_ID, title: title.trim(), category, scene, placeId, day, start, end, grades,
        cover: cover ?? undefined, photo: photo ?? undefined,
        blurb: blurb.trim(), approverId: approver.id, status: 'pending', at: Date.now(),
      }],
    }))
    setSent(approver.name)
  }

  if (paused) return <div className="empty"><p><strong>Hosting is paused.</strong></p><p className="muted">You can’t submit events right now.</p></div>

  if (sent) return (
    <div className="sent">
      <span className="ok-badge big"><Icon name="check" size={40} /></span>
      <h1 className="page-title">Sent to {sent}</h1>
      <p className="muted">They’ll approve or decline it. Once approved, it shows up for teens in Explore and on the map.</p>
      <div className="preview"><div className="pv-art"><EventImage event={previewEvent} /></div><strong>{title}</strong></div>
      <button className="btn primary big wide" onClick={onDone}>See My events</button>
      <button className="btn ghost wide" onClick={() => { setSent(null); setTitle(''); setBlurb(''); setPicked(null); setPhoto(null); setCover(null); setNoFaces(false); setOk(promises.map(() => false)); setTried(false) }}>Submit another</button>
    </div>
  )

  return (
    <form className="submit" onSubmit={submit} noValidate>
      <h1 className="page-title">Submit an event</h1>
      <p className="muted small">Free, public events for teens. It goes to the right organization to approve.</p>

      <label className="field"><span>Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Open Gym: Volleyball" maxLength={60} />
      </label>

      <div className="field"><span>Kind of event</span>
        <div className="chips wrap">
          {categories.map((c) => (
            <button type="button" key={c.id} className={'chip' + (category === c.id ? ' on' : '')} onClick={() => setCategory(c.id)}>
              <Icon name={categoryIcon[c.id]} size={16} /> {c.label}
            </button>
          ))}
        </div>
        {approver && <p className="route"><Icon name="shield" size={16} /> Goes to <strong>{approver.name}</strong> to approve</p>}
      </div>

      <div className="field"><span>Cover</span>
        <div className="cover-preview"><EventImage event={previewEvent} /></div>
        <p className="muted small">This is how it looks in Explore. Without a photo, a poster cover is made from your title, time and place.</p>

        <div className="cover-photo">
          <label className="btn ghost sm upload-btn">
            <Icon name="upload" size={16} /> {photo ? 'Change photo' : 'Upload a cover photo'}
            <input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </label>
          {photo && <button type="button" className="btn ghost sm" onClick={() => setPhoto(null)}>Use a poster instead</button>}
        </div>
        {photoError && <p className="problems-inline">{photoError}</p>}
        {photo ? (
          <label className={'ps-opt' + (noFaces ? ' on' : '')}>
            <input type="checkbox" checked={noFaces} onChange={() => setNoFaces(!noFaces)} />
            <span><strong>No one’s face can be recognized</strong><small>Show the place or the activity. Shoot wide. No names. Stays on this phone in the demo.</small></span>
          </label>
        ) : (
          <div className="chips wrap" role="group" aria-label="Poster style">
            <button type="button" className={'chip' + (cover === null ? ' on' : '')} onClick={() => setCover(null)}>Auto · {autoStyle.label}</button>
            {coverStyles.filter((c) => c.id !== 'scoreboard' && c.id !== autoStyle.id).map((c) => (
              <button type="button" key={c.id} className={'chip' + (cover === c.id ? ' on' : '')} onClick={() => setCover(c.id)}>{c.label}</button>
            ))}
          </div>
        )}
        <label className="field inline"><span>Activity</span>
          <select value={scene} onChange={(e) => setPicked(e.target.value as SceneId)}>
            {(Object.keys(scenes) as SceneId[]).map((id) => <option key={id} value={id}>{scenes[id].label}{!picked && id === suggested && title ? ' (from your title)' : ''}</option>)}
          </select>
        </label>
      </div>

      <label className="field"><span>Place</span>
        <select value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
          {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label className="field"><span>Day</span>
        <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
          {days.map((d) => <option key={d.i} value={d.i}>{d.label}</option>)}
        </select>
      </label>
      <div className="two">
        <label className="field"><span>Starts</span>
          <select value={start} onChange={(e) => setStart(e.target.value)}>{times.map((t) => <option key={t} value={t}>{nice(t)}</option>)}</select>
        </label>
        <label className="field"><span>Ends</span>
          <select value={end} onChange={(e) => setEnd(e.target.value)}>{times.map((t) => <option key={t} value={t}>{nice(t)}</option>)}</select>
        </label>
      </div>
      <label className="field"><span>Who it’s for</span>
        <select value={grades} onChange={(e) => setGrades(e.target.value)}>{gradeOptions.map((g) => <option key={g}>{g}</option>)}</select>
      </label>
      <label className="field"><span>Description</span>
        <textarea value={blurb} onChange={(e) => setBlurb(e.target.value)} rows={3} maxLength={240} placeholder="What will people do? What should they bring?" />
      </label>

      <fieldset className="photo-set">
        <legend>I promise</legend>
        {promises.map((p, i) => (
          <label key={p} className={'ps-opt' + (ok[i] ? ' on' : '')}>
            <input type="checkbox" checked={ok[i]} onChange={() => setOk(ok.map((x, j) => (j === i ? !x : x)))} />
            <span><strong>{p}</strong></span>
          </label>
        ))}
      </fieldset>

      {tried && problems.length > 0 && (
        <ul className="problems" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
      )}
      <button className="btn primary big wide" type="submit">Send to {approver?.name ?? 'approver'}</button>
    </form>
  )
}
