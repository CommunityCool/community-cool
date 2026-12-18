import { schools } from '../community/sun-prairie'
import { useEvents } from '../useEvents'
import { useState } from 'react'
import { kids, OWN_ACCOUNT_FROM_GRADE } from '../data/family'
import { dayLabel, isLive, type DemoEvent } from '../events'
import { gradesAllow } from '../family'
import { checkOut, isActive, levelFor, skipAhead, stayMinutes } from '../points'
import { placeById } from '../data/places'
import { prizeById } from '../data/prizes'
import { updateDemo, useDemo } from '../demoState'
import { checkInMia } from '../chaperone'
import { useNow } from '../useNow'
import { Avatar } from '../components/Avatar'
import { Icon } from '../components/Icon'
import { LeftAlerts } from '../components/LeftAlerts'
import { NudgeSettings } from '../components/NudgeSettings'
import { fmt } from '../tz'
import { t } from '../i18n'

const jordan = kids[0]
const mia = kids[1]
const time = (t: number) => fmt(t, { weekday: 'short', hour: 'numeric', minute: '2-digit' })

function ApproveCard() {
  const [ok, setOk] = useState(false)
  const demo = useDemo()
  return (
    <section className="kid-card approve">
      <p className="eyebrow"><Icon name="inbox" size={16} /> {t('New request')}</p>
      <div className="kid-head">
        <Avatar look={demo.avatarLook} size={56} />
        <div><h2>{t('{name} wants to join', { name: jordan.name })}</h2><span className="muted">{schools.find((x) => x.id === jordan.school)?.name ?? t('School')} · {t('{grade}th grade · sample teen', { grade: jordan.grade })}</span></div>
      </div>
      <p className="muted small sent-from">{t('Sent from {name}’s phone to your number.', { name: jordan.name.split(' ')[0] })}</p>
      <p className="muted">{t('If you approve, {name} can:', { name: jordan.name.split(' ')[0] })}</p>
      <ul className="checks">
        <li><Icon name="check" size={16} /> {t('Find free public events and tap “I’m going”')}</li>
        <li><Icon name="check" size={16} /> {t('Check in at events (location used only at that moment) and earn points')}</li>
        <li><Icon name="check" size={16} /> {t('Redeem prizes from schools, the Library and local sponsors')}</li>
      </ul>
      <p className="muted">{t('What the app never does:')}</p>
      <ul className="checks no">
        <li><Icon name="lock" size={16} /> {t('No chat, comments or messages of any kind')}</li>
        <li><Icon name="lock" size={16} /> {t('Never shows {name}’s name to other users (only counts)', { name: jordan.name.split(' ')[0] })}</li>
        <li><Icon name="lock" size={16} /> {t('Kids can’t post photos; no one is ever named or tagged')}</li>
      </ul>
      <label className="consent">
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        <span>{t('I’m {name}’s parent or guardian', { name: jordan.name.split(' ')[0] })}</span>
      </label>
      <div className="row">
        <button className="btn ghost" onClick={() => updateDemo((s) => ({ ...s, teenStatus: 'not-now' }))}>{t('Not now')}</button>
        <button className="btn primary" disabled={!ok} onClick={() => updateDemo((s) => ({ ...s, teenStatus: 'approved' }))}>{t('Approve')}</button>
      </div>
      <p className="fine">{t('Sample only. A real launch needs verified parental consent and a legal/privacy review.')}</p>
    </section>
  )
}

function JordanCard({ events }: { events: DemoEvent[] }) {
  const demo = useDemo()
  const lvl = levelFor(demo.lifetimePoints)
  const byId = (id: string) => events.find((e) => e.id === id)
  const visits = Object.values(demo.checkins).sort((a, b) => b.at - a.at)
  const going = demo.going.map(byId).filter((e): e is DemoEvent => !!e && e.end > new Date())
  return (
    <section className="kid-card">
      <div className="kid-head">
        <Avatar look={demo.avatarLook} size={56} />
        <div><h2>{jordan.name}</h2>{demo.suspended.includes('jordan')
          ? <span className="status rejected">{t('Paused by the Safety team. They’ll contact you.')}</span>
          : <span className="ok-pill"><Icon name="check" size={14} /> {t('Approved by you')}</span>}</div>
      </div>
      <div className="kid-stats">
        <div><strong>{lvl.number}</strong><span>{t(lvl.name)}</span></div>
        <div><strong>{demo.walletPoints}</strong><span>{t('points to spend')}</span></div>
        <div><strong>{visits.length}</strong><span>{t('events')}</span></div>
      </div>
      <h3>{t('Recent check-ins')}</h3>
      {visits.length === 0 ? <p className="muted small">{t('None yet.')}</p> : (
        <ul className="kid-list">
          {visits.slice(0, 4).map((c) => {
            const e = byId(c.eventId)
            return e && <li key={c.eventId}><strong>{e.title}</strong><span>{placeById[e.placeId].name} · {time(c.at)}</span></li>
          })}
        </ul>
      )}
      {going.length > 0 && (<>
        <h3>{t('Plans to go')}</h3>
        <ul className="kid-list">{going.slice(0, 3).map((e) => <li key={e.id}><strong>{e.title}</strong><span>{placeById[e.placeId].name}</span></li>)}</ul>
      </>)}
      {demo.redemptions.length > 0 && (<>
        <h3>{t('Prizes')}</h3>
        <ul className="kid-list">{demo.redemptions.slice(-3).reverse().map((r) => <li key={r.id}><strong>{t(prizeById[r.prizeId].title)}</strong><span>{r.status === 'used' ? t('Used') : t('Ready')}</span></li>)}</ul>
      </>)}
      <p className="fine photo-rule"><Icon name="shield" size={14} /> {t('Every face is blurred automatically, and anyone can report a photo.')}</p>
      <LeftAlerts kid="jordan" name={jordan.name} />
      <NudgeSettings name={jordan.name} />
    </section>
  )
}

function MiaCard({ events }: { events: DemoEvent[] }) {
  const demo = useDemo()
  const now = useNow(1000)
  const lvl = levelFor(demo.mia.lifetimePoints)
  const okNow = events.filter((e) => isLive(e, new Date(now)) && gradesAllow(e.grades, mia.grade))
  const active = events.find((e) => { const c = demo.mia.checkins[e.id]; return c && isActive(c, e, now) })
  const done = (id: string) => !!demo.mia.checkins[id]
  const miaGoing = demo.miaPlans.going.map((id) => events.find((e) => e.id === id)).filter((e): e is DemoEvent => !!e && e.end > new Date(now))
  return (
    <section className="kid-card">
      <div className="kid-head">
        <Avatar n={mia.avatar} size={56} initial="M" />
        <div><h2>{mia.name}</h2><span className="chap-pill"><Icon name="users" size={14} /> {t('Chaperone mode')}</span></div>
      </div>
      <p className="muted small">{t('{name} is in {grade}th grade, too young for an account (grade {min}+). When you go together, you check in on your phone and the points go to {name}.', { name: mia.name.split(' ')[0], grade: mia.grade, min: OWN_ACCOUNT_FROM_GRADE })}</p>
      <div className="kid-stats">
        <div><strong>{lvl.number}</strong><span>{t(lvl.name)}</span></div>
        <div><strong>{demo.mia.walletPoints}</strong><span>{t('{name}’s points', { name: mia.name.split(' ')[0] })}</span></div>
        <div><strong>{Object.keys(demo.mia.checkins).length}</strong><span>{t('events')}</span></div>
      </div>
      {active ? (() => {
        const c = demo.mia.checkins[active.id]
        const pts = demo.mia.ledger.filter((l) => l.eventId === active.id).reduce((t, l) => t + l.got, 0)
        return (
          <div className="chap-active">
            <p><strong>{t('Checked in with {name}', { name: mia.name.split(' ')[0] })}</strong><br /><span className="muted">{active.title} · {Math.floor(stayMinutes(c, active, now))} min · +{pts} pts</span></p>
            <button className="btn demo-btn" onClick={() => updateDemo((s) => ({ ...s, mia: skipAhead(s.mia, active, Date.now())[0] }))}>{t('Demo: skip ahead 15 min')}</button>
            <button className="btn ghost" onClick={() => updateDemo((s) => ({ ...s, mia: checkOut(s.mia, active, Date.now())[0] }))}>{t('Check out (optional)')}</button>
            <p className="muted small">{t('{name} is checked out automatically when the event ends.', { name: mia.name.split(' ')[0] })}</p>
          </div>
        )
      })() : (
        <>
          <h3>{t('Happening now for {grade}th graders', { grade: mia.grade })}</h3>
          {okNow.length === 0 ? <p className="muted small">{t('No all-ages events right now.')}</p> : (
            <ul className="kid-list">
              {okNow.map((e) => (
                <li key={e.id} className="chap-row">
                  <span><strong>{e.title}</strong><span>{placeById[e.placeId].name} · {t(e.grades)}</span></span>
                  {done(e.id)
                    ? <span className="done-chip"><Icon name="check" size={14} /> {t('Done')}</span>
                    : <button className="btn primary sm" onClick={() => checkInMia(e)}>{t('Check in with {name}', { name: mia.name.split(' ')[0] })}</button>}
                </li>
              ))}
            </ul>
          )}
          <p className="fine">{t('Teen-only events (grades 6–12) don’t show here.')}</p>
        </>
      )}
      {miaGoing.length > 0 && (<>
        <h3>{t('Going with {name}', { name: mia.name.split(' ')[0] })}</h3>
        <ul className="kid-list">{miaGoing.slice(0, 3).map((e) => <li key={e.id}><strong>{e.title}</strong><span>{placeById[e.placeId].name} · {dayLabel(e.start)}</span></li>)}</ul>
      </>)}
      <p className="fine photo-rule"><Icon name="shield" size={14} /> {t('Every face is blurred automatically, and anyone can report a photo.')}</p>
    </section>
  )
}

export function KidsScreen() {
  const demo = useDemo()
  const events = useEvents()
  return (
    <div className="kids">
      <h1 className="page-title">{t('My kids')}</h1>
      {demo.teenStatus === 'pending' && <ApproveCard />}
      {demo.teenStatus === 'not-now' && (
        <section className="kid-card">
          <div className="kid-head"><Avatar look={demo.avatarLook} size={56} /><div><h2>{jordan.name}</h2><span className="muted">{t('You said “not now”')}</span></div></div>
          <button className="btn ghost" onClick={() => updateDemo((s) => ({ ...s, teenStatus: 'pending' }))}>{t('Review request again')}</button>
        </section>
      )}
      {demo.teenStatus === 'approved' && <JordanCard events={events} />}
      <MiaCard events={events} />
      <p className="fine center"><Icon name="lock" size={14} /> {t('Only you see this page. Other families never see your kids’ names.')}</p>
    </div>
  )
}
