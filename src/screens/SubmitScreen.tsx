import type { AgeTag } from '../ages'
import { useState, type FormEvent } from 'react'
import { categories, type CategoryId } from '../data/categories'
import { placeById, searchPlaces } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { approverFor, suggestScene, type Submission } from '../hostRules'
import { updateDemo, useDemo } from '../demoState'
import { scenes, categoryIcon, type SceneId } from '../scenes'
import { activitiesFor } from '../activities'
import { EventImage } from '../components/EventCover'
import { coverStyleFor, coverStyles } from '../covers'
import { at } from '../dates'
import { providers } from '../data/prizes'
import { hostById } from '../data/hosts'
import { prizeLabel, prizeProblem } from '../eventExtras'
import { Icon } from '../components/Icon'
import { HOST_ID } from './HostEvents'
import { addDays, fmtDay } from '../tz'
import { fixEs, locale, t } from '../i18n'

// gradeOptions, OUR_ORG, promises and the problems below are English keys, shown with t()
const gradeOptions: AgeTag[] = ['Grades 6–12', 'Grades 6–8', 'Grades 9–12', 'Grades K–5', 'All ages']
// Who provides a prize: the host's own organization, or a sponsor (sample sponsors from the Store)
const OUR_ORG = 'Our organization'
const prizeSources = [OUR_ORG, ...providers.filter((p) => p.sponsor).map((p) => p.name)]
// realistic hours only: 8 AM to 9 PM
const times = Array.from({ length: 27 }, (_, i) => {
  const m = 8 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})
const nice = (x: string) => fixEs(new Date(`2000-01-01T${x}`).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' }))
const promises = ['It’s free and open to the public', 'It’s at a public place', 'I’ll follow the photo rules (faces are blurred automatically, no names)']

// Submit a new event, or (editing) change one that's still waiting for approval.
export function SubmitScreen({ onDone, editing, onClose }: { onDone: () => void; editing?: Submission; onClose?: () => void }) {
  const demo = useDemo()
  const paused = demo.suspended.includes(HOST_ID)
  const host = hostById[HOST_ID]
  const ed = editing
  const known = ed?.scene && ed.scene !== 'other' ? (ed.scene as SceneId) : null
  const [title, setTitle] = useState(ed?.title ?? '')
  const [category, setCategory] = useState<CategoryId>(ed?.category ?? 'open-gym')
  const [kindName, setKindName] = useState(ed?.kindName ?? '')
  const [picked, setPicked] = useState<SceneId | 'other' | null>(ed ? (ed.scene === 'other' ? 'other' : known) : null)
  const [activityName, setActivityName] = useState(ed?.activityName ?? '')
  const [actQ, setActQ] = useState('')
  const [look, setLook] = useState(ed?.coverVariant ?? 0) // which of the category cover's 3 variants
  const [placeId, setPlaceId] = useState(ed?.placeId ?? 'east-high')
  const [placeQ, setPlaceQ] = useState('')
  const [newPlace, setNewPlace] = useState<{ name: string; address: string } | null>(null)
  const [day, setDay] = useState(ed?.day ?? 3)
  const [start, setStart] = useState(ed?.start ?? '18:00')
  const [end, setEnd] = useState(ed?.end ?? '20:00')
  const [grades, setGrades] = useState<AgeTag>(ed?.grades ?? gradeOptions[0])
  const [limit, setLimit] = useState(ed?.capacity ? String(ed.capacity) : '')
  const [offering, setOffering] = useState(!!ed?.prize)
  const [prizeItem, setPrizeItem] = useState(ed?.prize?.item ?? '')
  const [prizeCount, setPrizeCount] = useState(ed?.prize ? String(ed.prize.count) : '')
  const [prizeFrom, setPrizeFrom] = useState(ed?.prize?.sponsor ?? OUR_ORG)
  const [blurb, setBlurb] = useState(ed?.blurb ?? '')
  const [ok, setOk] = useState(promises.map(() => !!ed))
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState<string | null>(null)

  const offered = activitiesFor[category]
  const suggestedRaw = suggestScene(title, offered[0] ?? 'other') as SceneId
  const suggested: SceneId | 'other' = offered.includes(suggestedRaw) ? suggestedRaw : (offered[0] ?? 'other')
  const scene = picked && (picked === 'other' || offered.includes(picked)) ? picked : suggested
  const approver = approverFor(currentCommunity, host)
  const capacity = Number(limit) > 0 ? Math.round(Number(limit)) : undefined
  const prize = offering ? { item: prizeItem.trim(), count: Number(prizeCount) || 0, sponsor: prizeFrom === OUR_ORG ? undefined : prizeFrom } : undefined
  const prizeWarn = offering ? prizeProblem(capacity, prize!.count) : null
  const previewEvent = {
    id: 'preview-' + title, title: title.trim() || t('Your event title'), category, scene: scene as SceneId,
    kindName: category === 'other' ? kindName.trim() || t('Other') : undefined,
    placeId: newPlace ? 'east-high' : placeId,
    start: at(day, start), end: at(day, end), coverVariant: look,
  }
  const style = coverStyleFor(previewEvent)
  const styleName = t(coverStyles.find((c) => c.id === style)!.label)
  const problems = [
    title.trim().length < 4 && t('Give it a title (at least 4 letters).'),
    category === 'other' && kindName.trim().length < 2 && t('Type a short name for the kind of event.'),
    scene === 'other' && activityName.trim().length < 2 && t('Type the activity.'),
    newPlace && (newPlace.name.trim().length < 3 || newPlace.address.trim().length < 5) && t('Add the new place’s name and address.'),
    end <= start && t('The end time must be after the start time.'),
    blurb.trim().length < 10 && t('Add a short description.'),
    offering && prizeItem.trim().length < 2 && t('Say what the prize is.'),
    prizeWarn,
    !ok.every(Boolean) && t('Tick all three promises.'),
  ].filter(Boolean) as string[]

  const days = Array.from({ length: 14 }, (_, i) => {
    return { i: i + 1, label: fmtDay(addDays(Date.now(), i + 1)) }
  })
  const actList = (Object.keys(scenes) as SceneId[]).filter((id) => offered.includes(id) && t(scenes[id].label).toLowerCase().includes(actQ.trim().toLowerCase()))
  const placeList = searchPlaces(placeQ).slice(0, placeQ ? 6 : 4)

  function submit(ev: FormEvent) {
    ev.preventDefault()
    setTried(true)
    if (problems.length || !approver) return
    const id = ed?.id ?? `sub-${Date.now()}`
    const pid = newPlace ? `new-${id.replace(/^sub-/, '')}` : placeId
    const sub: Submission = {
      id, hostId: HOST_ID, title: title.trim(), category, scene, placeId: pid, day, start, end, grades,
      coverVariant: look, blurb: blurb.trim(), approverId: approver.id, status: 'pending', at: ed?.at ?? Date.now(),
      capacity, prize: offering ? prize : undefined,
      kindName: category === 'other' ? kindName.trim() : undefined,
      activityName: scene === 'other' ? activityName.trim() : undefined,
      edited: ed ? Date.now() : undefined,
    }
    updateDemo((s) => ({
      ...s,
      submissions: ed ? s.submissions.map((x) => (x.id === id ? sub : x)) : [...s.submissions, sub],
      // A new place joins the map at the city center until an approver checks it and adds it to the list
      addedPlaces: newPlace
        ? [...s.addedPlaces.filter((p) => p.id !== pid), { id: pid, name: newPlace.name.trim(), address: newPlace.address.trim(), ...currentCommunity.mapCenter, approved: false }]
        : s.addedPlaces,
    }))
    if (ed) { onClose?.(); return }
    setSent(approver.name)
  }

  if (paused) return <div className="empty"><p><strong>{t('Hosting is paused.')}</strong></p><p className="muted">{t('You can’t submit events right now.')}</p></div>

  if (sent) return (
    <div className="sent">
      <span className="ok-badge big"><Icon name="check" size={40} /></span>
      <h1 className="page-title">{t('Sent to {org}', { org: sent })}</h1>
      <p className="muted">{t('They’ll approve or decline it. Once approved, it shows up for teens in Explore and on the map.')}</p>
      <div className="preview"><div className="pv-art"><EventImage event={previewEvent} /></div><strong>{title}</strong></div>
      <button className="btn primary big wide" onClick={onDone}>{t('See My events')}</button>
      <button className="btn ghost wide" onClick={() => { setSent(null); setTitle(''); setBlurb(''); setPicked(null); setLook(0); setOk(promises.map(() => false)); setTried(false); setOffering(false); setNewPlace(null) }}>{t('Submit another')}</button>
    </div>
  )

  return (
    <form className="submit" onSubmit={submit} noValidate>
      <h1 className="page-title">{ed ? t('Edit your event') : t('Submit an event')}</h1>
      <p className="muted small">{ed ? t('Still waiting for approval, so {org} will see your latest version.', { org: approver?.name ?? '' }) : t('Free, public events for kids and families. It goes to your organization to approve.')}</p>

      <label className="field"><span>{t('Title')}</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('e.g. Open Gym: Volleyball')} maxLength={60} />
      </label>

      <div className="field"><span>{t('Kind of event')}</span>
        <div className="chips wrap">
          {categories.map((c) => (
            <button type="button" key={c.id} className={'chip' + (category === c.id ? ' on' : '')} onClick={() => { setCategory(c.id); setPicked(null) }}>
              <Icon name={categoryIcon[c.id]} size={16} /> {t(c.label)}
            </button>
          ))}
        </div>
        {category === 'other' && <input className="sub-other" aria-label={t('Kind of event')} value={kindName} onChange={(e) => setKindName(e.target.value)} placeholder={t('Short name, e.g. Chess')} maxLength={20} />}
        {approver && <p className="route"><Icon name="shield" size={16} /> {t('Goes to')} <strong>{approver.name}</strong> {t('to approve')}</p>}
      </div>

      <div className="field"><span>{t('Activity')}</span>
        {offered.length > 3 && <input type="search" className="sub-search" aria-label={t('Search activities')} value={actQ} onChange={(e) => setActQ(e.target.value)} placeholder={t('Search activities')} />}
        <div className="chips wrap act-pick" role="radiogroup" aria-label={t('Activity')}>
          {actList.map((id) => (
            <button type="button" key={id} role="radio" aria-checked={scene === id} className={'chip sm' + (scene === id ? ' on' : '')} onClick={() => setPicked(id)}>
              <Icon name={scenes[id].icon} size={14} /> {t(scenes[id].label)}{!picked && id === suggested && title && offered.includes(suggestedRaw) ? ' ✓' : ''}
            </button>
          ))}
          <button type="button" role="radio" aria-checked={scene === 'other'} className={'chip sm' + (scene === 'other' ? ' on' : '')} onClick={() => setPicked('other')}>{t('Other')}</button>
        </div>
        {scene === 'other' && <input className="sub-other" aria-label={t('Activity name')} value={activityName} onChange={(e) => setActivityName(e.target.value)} placeholder={t('Type the activity, e.g. Chess')} maxLength={24} />}
      </div>

      <div className="field"><span>{t('Cover')}</span>
        <div className="cover-preview"><EventImage event={previewEvent} /></div>
        <p className="muted small">{style === 'plain'
          ? t('This kind of event and activity get the plain cover: your title and time.')
          : t('Every {kind} event gets the {style} cover, made from your title, time and place.', { kind: t(categories.find((c) => c.id === category)?.label ?? '').toLowerCase(), style: styleName })} {t('Pick a look:')}</p>
        <div className="look-pick" role="radiogroup" aria-label={t('Cover look')}>
          {[0, 1, 2].map((i) => (
            <button type="button" key={i} role="radio" aria-checked={look === i} className={'look-opt' + (look === i ? ' on' : '')} onClick={() => setLook(i)}>
              <span className="look-tile"><EventImage event={{ ...previewEvent, coverVariant: i }} /></span>
              <small>{t('Look {n}', { n: i + 1 })}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="field"><span>{t('Place')}</span>
        {!newPlace ? (<>
          <input type="search" className="sub-search" aria-label={t('Search places')} value={placeQ} onChange={(e) => setPlaceQ(e.target.value)} placeholder={t('Search by name or address')} />
          <div className="place-list" role="radiogroup" aria-label={t('Approved places')}>
            {[...new Set([placeId, ...placeList.map((p) => p.id)])].filter((id) => placeById[id] && (id !== placeId || !placeQ || placeList.some((p) => p.id === id))).map((id) => (
              <button type="button" key={id} role="radio" aria-checked={placeId === id} className={'place-opt' + (placeId === id ? ' on' : '')} onClick={() => setPlaceId(id)}>
                <strong>{placeById[id].name}</strong><small>{placeById[id].address}</small>
              </button>
            ))}
            {placeQ && placeList.length === 0 && <p className="muted small">{t('No approved place matches.')}</p>}
          </div>
          <button type="button" className="linkish small" onClick={() => setNewPlace({ name: placeQ, address: '' })}><Icon name="add" size={14} /> {t('Add a new place')}</button>
        </>) : (
          <div className="new-place">
            <input aria-label={t('New place name')} value={newPlace.name} onChange={(e) => setNewPlace({ ...newPlace, name: e.target.value })} placeholder={t('Place name')} maxLength={50} />
            <input aria-label={t('New place address')} value={newPlace.address} onChange={(e) => setNewPlace({ ...newPlace, address: e.target.value })} placeholder={t('Street address')} maxLength={60} />
            <p className="muted small">{t('New places are checked by {org} before the event goes live.', { org: approver?.name ?? '' })}</p>
            <button type="button" className="linkish small" onClick={() => setNewPlace(null)}>{t('Pick from the approved list instead')}</button>
          </div>
        )}
      </div>
      <label className="field"><span>{t('Day')}</span>
        <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
          {days.map((d) => <option key={d.i} value={d.i}>{d.label}</option>)}
        </select>
      </label>
      <div className="two">
        <label className="field"><span>{t('Starts')}</span>
          <select value={start} onChange={(e) => setStart(e.target.value)}>{times.map((tm) => <option key={tm} value={tm}>{nice(tm)}</option>)}</select>
        </label>
        <label className="field"><span>{t('Ends')}</span>
          <select value={end} onChange={(e) => setEnd(e.target.value)}>{times.map((tm) => <option key={tm} value={tm}>{nice(tm)}</option>)}</select>
        </label>
      </div>
      <div className="two">
        <label className="field"><span>{t('Who it’s for')}</span>
          <select value={grades} onChange={(e) => setGrades(e.target.value as AgeTag)}>{gradeOptions.map((g) => <option key={g} value={g}>{t(g)}</option>)}</select>
        </label>
        <label className="field"><span>{t('Spot limit')}</span>
          <input inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={t('No limit')} aria-label={t('Spot limit')} />
        </label>
      </div>

      <div className="field prize-field">
        <label className={'ps-opt' + (offering ? ' on' : '')}>
          <input type="checkbox" checked={offering} onChange={() => setOffering(!offering)} />
          <span><strong>{t('Offering a prize')}</strong><small>{t('One for everyone who checks in')}</small></span>
        </label>
        {offering && (<>
          <label className="field"><span>{t('What’s the prize?')}</span>
            <input value={prizeItem} onChange={(e) => setPrizeItem(e.target.value)} placeholder={t('e.g. free sports drink')} maxLength={40} />
          </label>
          <div className="two">
            <label className="field"><span>{t('How many?')}</span>
              <input inputMode="numeric" value={prizeCount} onChange={(e) => setPrizeCount(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder={capacity ? String(capacity) : '0'} />
            </label>
            <label className="field"><span>{t('Provided by')}</span>
              <select value={prizeFrom} onChange={(e) => setPrizeFrom(e.target.value)}>{prizeSources.map((p) => <option key={p} value={p}>{p === OUR_ORG ? t(OUR_ORG) : p}</option>)}</select>
            </label>
          </div>
          {prizeWarn && <ul className="problems" role="status"><li>{prizeWarn}</li></ul>}
          {!prizeWarn && prizeItem.trim() && <p className="muted small">{t('Shows as:')} {prizeLabel(prize!)}</p>}
        </>)}
      </div>

      <label className="field"><span>{t('Description')}</span>
        <textarea value={blurb} onChange={(e) => setBlurb(e.target.value)} rows={3} maxLength={240} placeholder={t('What will people do? What should they bring?')} />
      </label>

      <fieldset className="photo-set">
        <legend>{t('I promise')}</legend>
        {promises.map((p, i) => (
          <label key={p} className={'ps-opt' + (ok[i] ? ' on' : '')}>
            <input type="checkbox" checked={ok[i]} onChange={() => setOk(ok.map((x, j) => (j === i ? !x : x)))} />
            <span><strong>{t(p)}</strong></span>
          </label>
        ))}
      </fieldset>

      {tried && problems.length > 0 && (
        <ul className="problems" role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
      )}
      <button className="btn primary big wide" type="submit">{ed ? t('Save changes') : t('Send to {org}', { org: approver?.name ?? t('approver') })}</button>
      {ed && (<>
        <button type="button" className="btn ghost wide" onClick={onClose}>{t('Cancel')}</button>
        <button type="button" className="btn ghost wide danger-text" onClick={() => { updateDemo((s) => ({ ...s, submissions: s.submissions.map((x) => (x.id === ed.id ? { ...x, status: 'withdrawn' } : x)) })); onClose?.() }}>{t('Withdraw this event')}</button>
      </>)}
    </form>
  )
}
