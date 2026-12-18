import { useEffect, useRef, useState } from 'react'
import { getLang, t } from '../i18n'
import { eventBlurbsEs } from '../i18n/eventBlurbs'
import { categoryById } from '../data/categories'
import { placeById } from '../data/places'
import { hostById } from '../data/hosts'
import { baseCount, allPhotosFor } from '../data/photos'
import { currentCommunity } from '../community/sun-prairie'
import { dayLabel, isLive, timeRange, type DemoEvent } from '../events'
import { updateDemo, useDemo } from '../demoState'
import { EventImage } from '../components/EventCover'
import { EventExtras, useSpots } from '../components/EventExtras'
import { PhotoArt } from '../components/PhotoArt'
import { Icon } from '../components/Icon'
import { isHidden, gradesAllow, NO_REASON, requestRemoval } from '../family'
import { reviewedBy } from '../family'
import { kids } from '../data/family'
import { checkInMia } from '../chaperone'
import { checkedInTotal, goingCount, hereNow } from '../counts'
import { cantMakeIt, notifAskedFor, notifOnFor, plansOf, showGoingSheet, spotOpens, stillGoingYes, toggleGoing, type Who } from '../going'
import { checkOpens, confirmBy, limited, needsStillGoing, noShows, NO_SHOW_LIMIT, type ManualReminder } from '../plans'
import { missedCount } from '../useNudges'
import { useEvents } from '../useEvents'
import { showNotice } from '../notice'
import { sampleLine, stillGoingNotice } from '../useNudges'
import { directionsFor } from '../directions'
import { fmtDay, fmtTime } from '../tz'

// Positive reactions only. There is no "dislike" anywhere in the app.
const eventReactions = [
  { kind: 'fire', label: '🔥' },
  { kind: 'clap', label: '👏' },
  { kind: 'love', label: '❤️' },
  { kind: 'want', label: '🤩' }, // was "I want to go!", too close to the I'm going button (owner asked)
]
const photoReactions = eventReactions.slice(0, 3)

function Reactions({ id, options }: { id: string; options: typeof eventReactions }) {
  const demo = useDemo()
  const mine = demo.reactions[id] ?? []
  const toggle = (kind: string) =>
    updateDemo((s) => {
      const cur = s.reactions[id] ?? []
      const next = cur.includes(kind) ? cur.filter((k) => k !== kind) : [...cur, kind]
      return { ...s, reactions: { ...s.reactions, [id]: next } }
    })
  return (
    <div className="reactions" role="group" aria-label={t('Reactions')}>
      {options.map((r) => {
        const on = mine.includes(r.kind)
        return (
          <button key={r.kind} className={'react' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(r.kind)}>
            <span>{r.label}</span>
            <strong>{baseCount(id, r.kind) + (on ? 1 : 0)}</strong>
          </button>
        )
      })}
    </div>
  )
}

// "I'm going" (teen) and "Going with Mia" (parent, chaperone mode; owner Dec 18 2026) work the same way:
// the going button, waitlist, "Still going?" check, and the reminder + calendar lines.
// English; shown with t()
const remindWord: Record<ManualReminder, string> = { dayBefore: 'the day before', dayOf: 'day of' }
function PlanBlock({ e, who, live }: { e: DemoEvent; who: Who; live: boolean }) {
  const demo = useDemo()
  const events = useEvents()
  const now = new Date()
  const p = plansOf(demo, who)
  const forMia = who === 'mia'
  const miaName = kids[1].name.split(' ')[0]
  const imGoing = p.going.includes(e.id)
  const onWaitlist = p.waitlist.includes(e.id)
  const missed = forMia ? noShows(events, p.going, Object.keys(demo.mia.checkins), now.getTime()) : missedCount(demo, events)
  const [preview, setPreview] = useState(false) // demo: preview the "Still going?" check
  const by = confirmBy(e, missed)
  const showCheck = imGoing && limited(e) && !p.stillGoing.includes(e.id) && (preview || needsStillGoing(e, p, now.getTime(), missed))
  const spots = useSpots(e)
  const picked = (['dayBefore', 'dayOf'] as const).filter((r) => p.remindMe[e.id]?.includes(r))
  const first = !notifAskedFor(demo, who) && p.going.length === 0 && p.freedFor.length === 0
  const label = forMia ? t('Going with {name}', { name: miaName }) : t('I’m going')
  return (<>
    <button className={'btn big ' + (imGoing ? 'going-on' : live || spots.full ? 'ghost' : 'primary')} aria-pressed={imGoing || onWaitlist}
      onClick={() => toggleGoing(e.id, spots.full, who)} disabled={spots.full && live && !imGoing}>
      {imGoing ? <><Icon name="check" /> {forMia ? label : t('You’re going')}</> : onWaitlist ? <><Icon name="check" /> {t('On the waitlist · Leave')}</> : spots.full ? (live ? t('Full · no spots left') : t('Join waitlist')) : label}
    </button>
    {onWaitlist && <p className="muted small ep-note">{forMia ? t('If a spot opens, it’s yours and {name}’s automatically and we’ll let you know.', { name: miaName }) : t('If a spot opens, it’s yours automatically and we’ll let you know.')}</p>}
    {onWaitlist && <button className="btn demo-btn" onClick={() => spotOpens(e.id, e.title, who, first)}>{t('Demo: someone gives their spot back')}</button>}
    {!imGoing && !onWaitlist && p.released.includes(e.id) && <p className="muted small ep-note">{t('You gave your spot back, so it went to the next kid on the waitlist.')}</p>}
    {showCheck && (
      <div className="still-card" role="group" aria-label={t('Still going?')}>
        <strong>{forMia ? t('Still going with {name}?', { name: miaName }) : t('Still going?')}</strong>
        <span className="muted small">{missed < NO_SHOW_LIMIT ? t('Answer by {time}, or your spot goes to someone on the waitlist.', { time: fmtTime(by) }) : t('Answer by {time} (a day ahead), or your spot goes to someone on the waitlist.', { time: fmtTime(by) })}</span>
        {missed >= NO_SHOW_LIMIT && <span className="muted small">{t('You missed {n} events you said you’d go to, so we ask a bit earlier now. Only you see this.', { n: missed })}</span>}
        <div className="row">
          <button className="btn primary sm" onClick={() => { stillGoingYes(e.id, who); setPreview(false) }}>{forMia ? t('Yes, we’re going') : t('Yes, I’m going')}</button>
          <button className="btn ghost sm" onClick={() => { cantMakeIt(e.id, who); setPreview(false) }}>{t('Can’t make it')}</button>
        </div>
      </div>
    )}
    {imGoing && limited(e) && p.stillGoing.includes(e.id) && <p className="muted small ep-note"><Icon name="check" size={14} /> {t('You confirmed. See you there!')}</p>}
    {imGoing && limited(e) && !live && !showCheck && !p.stillGoing.includes(e.id) && (
      <button className="btn demo-btn" onClick={() => { setPreview(true); showNotice(stillGoingNotice(e, by, sampleLine(checkOpens(e, missed), now.getTime()))) }}>{t('Demo: preview the “Still going?” check')}</button>
    )}
    {imGoing && !live && (
      // Reminders and calendar are two separate lines (owner, Dec 18 2026): the bell line says what's really set.
      <div className="ep-plan">
        <p className="ep-plan-row remind-line"><Icon name="bell" size={16} />
          {notifOnFor(demo, who) ? <span>{t('Reminders on · 1 hour before')}</span>
            : picked.length ? <button className="linkish plain" onClick={() => showGoingSheet(e.id, who)}>{t('Reminder: {when}', { when: picked.map((r) => t(remindWord[r])).join(' · ') })}</button>
            : <span>{t('No reminder')} · <button className="linkish" onClick={() => showGoingSheet(e.id, who)}>{t('Set one')}</button></span>}
        </p>
        <button className="linkish plain ep-plan-row cal-link" onClick={() => showGoingSheet(e.id, who)}><Icon name="calendar" size={16} /> {t('Add to calendar')}</button>
      </div>
    )}
  </>)
}

export function EventPage({ event: e, onBack, onCheckIn }: { event: DemoEvent; onBack: () => void; onCheckIn: (again?: boolean) => void }) {
  const demo = useDemo()
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    top.current?.scrollTo(0, 0)
  }, [e.id])

  const now = new Date()
  const live = isLive(e, now)
  const cat = categoryById[e.category]
  const place = placeById[e.placeId]
  const host = hostById[e.hostId]
  const approver = currentCommunity.approvers.find((a) => a.id === e.approverId)
  const going = goingCount(e, demo)
  const allPhotos = allPhotosFor(e, live, demo.hostPhotos)
  const photos = allPhotos
  const isTeen = demo.role === 'teen'
  const mia = kids[1]
  const dir = directionsFor(place, `${place.address}, ${currentCommunity.name}, ${currentCommunity.state}`)

  return (
    <div className="event-page" ref={top} role="dialog" aria-modal="true" aria-label={e.title}>
      <div className="ep-hero">
        <EventImage event={e} />
        <button className="back" onClick={onBack} aria-label={t('Back')}><Icon name="back" /></button>
        <span className="pill" style={{ background: cat.color }}>{t(cat.label)}</span>
        {live && <span className="pill live">{t('LIVE')}</span>}
      </div>

      <div className="ep-body">
        <p className="ep-when">{live ? t('Happening now') : dayLabel(e.start, now)} · {timeRange(e)}</p>
        <h1 className="ep-title">{e.title}</h1>

        <div className="stats">
          {live ? (
            <div className="stat"><strong>{hereNow(e, demo)}</strong><span>{t('here now')}</span></div>
          ) : now.getTime() >= e.end.getTime() && (
            <div className="stat"><strong>{checkedInTotal(e, demo)}</strong><span>{t('checked in')}</span></div>
          )}
          <div className="stat"><strong>{going}</strong><span>{t('going')}</span></div>
        </div>
        <EventExtras e={e} />
        <p className="fine"><Icon name="shield" size={14} /> {t('Only numbers are shown, never names.')}</p>

        {e.canceled && (
          <p className="ep-canceled" role="status"><strong>{t('Canceled — sorry!')}</strong> {t(e.canceled.reason)}. {t('It disappears after today.')}</p>
        )}
        {e.canceled ? null : isTeen ? (
        <div className="ep-actions">
            {live && !demo.checkins[e.id] && (
              <button className="btn primary big" onClick={() => onCheckIn()}><Icon name="check" /> {t('Check in')}</button>
            )}
            {live && demo.checkins[e.id]?.endedAt != null && (
              <button className="btn primary big" onClick={() => onCheckIn(true)}><Icon name="check" /> {t('Check in again')}</button>
            )}
            {demo.checkins[e.id] && (
              <button className="btn big going-on" onClick={() => onCheckIn()}><Icon name="check" /> {demo.checkins[e.id].endedAt != null ? t('Checked out') : t('Checked in')} · {t('see points')}</button>
            )}
            <PlanBlock e={e} who="teen" live={live} />
          </div>
        ) : demo.role === 'parent' ? (
          <div className="ep-actions">
            {live && gradesAllow(e.grades, mia.grade) && (demo.mia.checkins[e.id]
              ? <button className="btn big going-on" disabled><Icon name="check" /> {t('Checked in with {name}', { name: mia.name.split(' ')[0] })}</button>
              : <button className="btn primary big" onClick={() => checkInMia(e)}><Icon name="check" /> {t('Check in with {name}', { name: mia.name.split(' ')[0] })}</button>)}
            {gradesAllow(e.grades, mia.grade) && <PlanBlock e={e} who="mia" live={live} />}
            <p className="parent-note">{demo.going.includes(e.id) ? <><Icon name="check" size={16} /> {t('Jordan tapped “I’m going”')}</> : t('Jordan hasn’t marked this one.')}</p>
          </div>
        ) : null}

        <Reactions id={e.id} options={eventReactions} />

        <ul className="facts">
          <li><Icon name="calendar" size={20} /><div><strong>{fmtDay(e.start, { weekday: 'long', month: 'long', day: 'numeric' })}</strong><span>{timeRange(e)}</span></div></li>
          <li><Icon name="pin" size={20} /><div><strong>{place.name}</strong><span>{place.address}, {currentCommunity.name}</span>
            <span className="dir-line"><a href={dir.main} target={dir.newTab ? '_blank' : undefined} rel="noopener">{t('Directions')}</a>
              {' · '}<a href={dir.google} target="_blank" rel="noopener">Google Maps</a>{' · '}<a href={dir.waze} target="_blank" rel="noopener">Waze</a></span></div></li>
          <li><Icon name="users" size={20} /><div><strong>{t(e.grades)}</strong><span>{t('Free · open to the public')}</span></div></li>
          <li><Icon name="user" size={20} /><div><strong>{t('Hosted by {host}', { host: host.name })}</strong>
            <span className="approved"><Icon name="shield" size={14} /> {t('Approved by {org}', { org: approver?.name ?? '' })}</span></div></li>
        </ul>

        <h2 className="ep-h2">{t('About')}</h2>
        <Blurb e={e} />

        <h2 className="ep-h2">{t('Photos from the host')}</h2>
        <p className="fine">{t('Only approved hosts post photos. Every face is blurred or covered with an emoji before it posts. No one is ever named or tagged. See something wrong? Tap Report.')}</p>
        <div className="photos">
          {photos.map((ph) => isHidden(demo, ph.id) ? (
            <figure key={ph.id} className="photo hidden-photo">
              <div className="photo-img"><Icon name="lock" size={22} /><span>{t('Hidden while the Community Cool team reviews it.')}</span></div>
              <figcaption><span>{t(reviewedBy)}</span></figcaption>
            </figure>
          ) : (
            <figure key={ph.id} className="photo">
              <div className="photo-img"><PhotoArt s={ph.scene} v={ph.variant} /><span className="blur-badge"><Icon name="shield" size={12} /> {t('Faces blurred')}</span></div>
              <figcaption><strong>{t(ph.caption)}</strong><span>{host.name} · {t(ph.when)}</span></figcaption>
              <Reactions id={ph.id} options={photoReactions} />
              {(isTeen || demo.role === 'parent') && (
                <button className="linkish small rm-one" onClick={() => updateDemo((s) => requestRemoval(s, ph.id, e.id, NO_REASON, Date.now()))}>
                  <Icon name="flag" size={14} /> {t('Report')}
                </button>
              )}
            </figure>
          ))}
        </div>

        <p className="no-chat">{t('No comments or messages here. Just good vibes.')}</p>
      </div>
    </div>
  )
}

// Spanish: the sample events' descriptions were translated ahead of time, as a preview of automatic translation
// (owner, Dec 18 2026). "Ver original" shows the English. A host's own (edited) text shows as written.
function Blurb({ e }: { e: DemoEvent }) {
  const [original, setOriginal] = useState(false)
  const tr = getLang() === 'es' && eventBlurbsEs[e.id]?.en === e.blurb ? eventBlurbsEs[e.id].es : null
  if (!tr) return <p className="ep-blurb">{e.blurb}</p>
  return (<>
    <p className="ep-blurb" lang={original ? 'en' : 'es'}>{original ? e.blurb : tr}</p>
    <p className="ep-tr muted small">{original ? <>Original en inglés · <button className="linkish" onClick={() => setOriginal(false)}>Ver traducción</button></>
      : <>Traducido automáticamente · <button className="linkish" onClick={() => setOriginal(true)}>Ver original</button></>}</p>
  </>)
}
