import { useEvents } from '../useEvents'
import { useState } from 'react'
import { levels, rules } from '../rules'
import { levelFor, stayMinutes } from '../points'
import { addBreak, addPastWeek, canAddBreak, PAST_WEEK_POINTS } from '../progress'
import { useProgress } from '../useProgress'
import { LanguagePicker } from '../components/LanguagePicker'
import { StreakCard } from '../components/StreakCard'
import { BadgeArt } from '../components/BadgeArt'
import { kindLabel, PointsHistory } from '../components/PointsHistory'
import { placeById } from '../data/places'
import { dayLabel, timeRange } from '../events'
import { showGoingSheet } from '../going'
import { updateDemo, useDemo } from '../demoState'
import { roles } from '../roles'
import { Avatar } from '../components/Avatar'
import { AvatarPicker } from '../components/AvatarPicker'
import { usableLook } from '../avatars'
import { useSeason } from '../useSeason'
import { minutesOut } from '../season'
import { SeasonBadges, SeasonCard } from '../components/SeasonCard'
import { NudgeCard } from '../components/NudgeCard'
import { LevelBadge, levelColors } from '../components/LevelBadge'
import { Icon } from '../components/Icon'
import { SchoolLink } from '../components/SchoolChallenge'
import { fmt } from '../tz'
import { t, tn } from '../i18n'


export type MeTab = 'progress' | 'rewards' | 'settings'
const meTabs: { id: MeTab; label: string }[] = [
  { id: 'progress', label: 'Progress' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'settings', label: 'Settings' },
]

// Me is split into 3 tabs (owner, simplify pass): Progress · Rewards · Settings.
export function MeScreen({ onStore, tab, onTab }: { onStore: () => void; tab: MeTab; onTab: (t: MeTab) => void }) {
  const demo = useDemo()
  const events = useEvents()
  const [picking, setPicking] = useState(false)
  const [history, setHistory] = useState(false)
  const [allLevels, setAllLevels] = useState(false)
  const { badges, visits } = useProgress()
  const lvl = levelFor(demo.lifetimePoints)
  const color = levelColors[lvl.index]
  const name = roles.find((r) => r.id === 'teen')!.who.split(' · ')[0] // "Jordan R."
  const now = Date.now()

  const attended = visits.length
  const minutes = minutesOut(events.filter((e) => demo.checkins[e.id]).map((e) => ({ at: demo.checkins[e.id].at, minutes: stayMinutes(demo.checkins[e.id], e, now) })), demo.ledger)
  const { track, season } = useSeason()
  const seasonCodes = demo.seasonClaims.filter((c) => c.season === season.id)
    .map((c) => ({ ...c, label: season.track.find((r) => r.step === c.step)?.name ?? 'Season prize' }))
  const look = usableLook(demo.avatarLook, lvl.index, track.steps)
  const codes = Object.values(demo.checkins).filter((c) => c.code).length
  const recent = [...demo.ledger].sort((a, b) => b.at - a.at).slice(0, 4)
  const title = (id: string) => events.find((e) => e.id === id)?.title ?? t('Bonus')
  const plans = events.filter((e) => demo.going.includes(e.id) && e.end.getTime() > now).sort((a, b) => a.start.getTime() - b.start.getTime())

  // progress ring around the avatar
  const R = 54
  const C = 2 * Math.PI * R

  return (
    <div className="me">
      <div className="me-tabs" role="tablist" aria-label={t('Me')}>
        {meTabs.map((m) => (
          <button key={m.id} role="tab" aria-selected={tab === m.id} className={'me-tab' + (tab === m.id ? ' on' : '')} onClick={() => { onTab(m.id); window.scrollTo(0, 0) }}>{t(m.label)}</button>
        ))}
      </div>

      {tab === 'progress' && (<>
      <section className="me-head">
        <button className="ring-wrap" onClick={() => setPicking(true)} aria-label={t('Change avatar')}>
          <svg className="lvl-ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} stroke="#ffffff1a" strokeWidth="8" fill="none" />
            <circle cx="60" cy="60" r={R} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - lvl.progress)} transform="rotate(-90 60 60)" />
          </svg>
          <Avatar look={look} size={58} />
          <span className="ring-edit"><Icon name="sparkles" size={11} /></span>
          <span className="ring-badge"><LevelBadge index={lvl.index} size={24} /></span>
        </button>
        <div className="me-id">
        <h1>{name}</h1>
        <SchoolLink />
        <p className="lvl-name" style={{ color }}>{t('Level {n} · {level}', { n: lvl.number, level: t(lvl.name) })}</p>
        <p className="muted small">
          {lvl.next ? t('{n} pts to {level}', { n: lvl.toNext.toLocaleString(), level: t(lvl.next.name) }) : t('Top level reached!')}
        </p>
        <p className="muted small lifetime">{t('Lifetime: {n} pts · your level never goes down', { n: demo.lifetimePoints.toLocaleString() })}</p>
        </div>
      </section>

      {picking && (
        <AvatarPicker look={look} levelIndex={lvl.index} seasonSteps={track.steps} initial="J"
          onPick={(l) => updateDemo((s) => ({ ...s, avatarLook: l }))} onClose={() => setPicking(false)} />
      )}

      <StreakCard />

      <section className="stats3">
        <div><strong>{attended}</strong><span>{t('events')}</span></div>
        <div><strong>{Math.floor(minutes)}</strong><span>{t('minutes out')}</span></div>
        <div><strong>{codes}</strong><span>{t('host codes')}</span></div>
      </section>

      <SeasonCard />

      <h2 className="me-h2">{t('Your plans')}</h2>
      {plans.length === 0 && <p className="muted">{t('Tap “I’m going” on an event and it shows up here with a reminder.')}</p>}
      {demo.waitlist.length > 0 && <p className="muted small">{tn(demo.waitlist.length, 'On the waitlist for {n} event. If a spot opens, it’s yours and we’ll let you know.', 'On the waitlist for {n} events. If a spot opens, it’s yours and we’ll let you know.')}</p>}
      <ul className="activity plans">
        {plans.map((e) => (
          <li key={e.id}>
            <span><strong>{e.title}</strong><small>{dayLabel(e.start)} · {timeRange(e)} · {placeById[e.placeId].name}</small>
              <small className="plan-remind"><Icon name="bell" size={14} /> {demo.notif.on ? t('Reminders: evening before + 1 hour before')
                : (demo.remindMe[e.id] ?? []).length ? t('Reminder set') : t('No reminder (notifications off)')}</small></span>
            <button className="btn sm ghost" onClick={() => showGoingSheet(e.id)} aria-label={t('Add {title} to calendar', { title: e.title })}><Icon name="calendar" size={18} /></button>
          </li>
        ))}
      </ul>

      <h2 className="me-h2">{t('Levels')}</h2>
      <ol className="ladder">
        {levels.map((l, i) => ({ l, i })).filter(({ i }) => allLevels || i === lvl.index || i === lvl.index + 1).map(({ l, i }) => {
          const done = demo.lifetimePoints >= l.minPoints
          return (
            <li key={l.name} className={(done ? 'done' : '') + (i === lvl.index ? ' cur' : '')}>
              <LevelBadge index={i} size={32} locked={!done} />
              <span><strong>{t(l.name)}</strong><small>{t('{n} pts', { n: l.minPoints.toLocaleString() })}</small></span>
              {i === lvl.index ? <em>{t('You’re here')}</em> : !done ? <Icon name="lock" size={18} /> : null}
            </li>
          )
        })}
      </ol>
      <button className="linkish see-levels" onClick={() => setAllLevels((v) => !v)} aria-expanded={allLevels}>
        {allLevels ? t('Show less') : t('See all {n} levels', { n: levels.length })}
      </button>
      </>)}

      {tab === 'rewards' && (<>
      <section className="wallet-card">
        <div>
          <span className="muted small">{t('Your points')}</span>
          <strong><Icon name="bolt" size={24} /> {demo.walletPoints.toLocaleString()}</strong>
          <span className="muted small">{t('Spend them in the Store. Spending never lowers your level.')}</span>
        </div>
        <button className="btn primary" onClick={onStore}>{t('Store')}</button>
      </section>

      {seasonCodes.length > 0 && (<>
        <h2 className="me-h2">{t('Season prizes')}</h2>
        <ul className="activity">
          {seasonCodes.map((c) => (
            <li key={c.step}>
              <span><strong><Icon name="gift" size={15} /> {t(c.label)}</strong><small>{t('Show this code to pick it up')}</small></span>
              <b className="mono">{c.code}</b>
            </li>
          ))}
        </ul>
      </>)}

      <h2 className="me-h2">{t('Badges')} <small className="muted">{t('{n} of {total}', { n: badges.filter((b) => b.earned).length, total: badges.length })}</small></h2>
      <div className="badge-grid">
        {badges.map((b) => (
          <div key={b.id} className={'badge' + (b.earned ? ' earned' : '')}>
            <BadgeArt id={b.id} earned={b.earned} size={54} />
            <strong>{t(b.name)}{b.have > 1 && b.need === 1 && b.id === 'welcome' ? ` ×${b.have}` : ''}</strong>
            <small>{t(b.how)}</small>
            {!b.earned && b.need > 1 && <span className="bar" aria-label={t('{n} of {total}', { n: b.have, total: b.need })}><i style={{ width: `${(100 * b.have) / b.need}%` }} /></span>}
          </div>
        ))}
      </div>

      <SeasonBadges />

      <h2 className="me-h2">{t('Recent points')}</h2>
      {recent.length === 0 && <p className="muted">{t('Check in at an event to start earning.')}</p>}
      <ul className="activity">
        {recent.map((l, i) => (
          <li key={i}>
            <span><strong>{t(kindLabel[l.kind])}</strong><small>{l.kind === 'demo' ? t('Demo helper') : (l.title ?? title(l.eventId))} · {fmt(l.at, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</small></span>
            <b className={l.got < l.asked ? 'capped' : ''}>+{l.got}{l.got < l.asked ? t(' (daily max)') : ''}</b>
          </li>
        ))}
      </ul>
      {demo.ledger.length > 0 && (
        <button className="btn ghost see-all" onClick={() => setHistory(true)}>{t('See full history · Something wrong?')}</button>
      )}
      {history && <PointsHistory onClose={() => setHistory(false)} />}
      </>)}

      {tab === 'settings' && (<>
      <LanguagePicker />
      <NudgeCard />

      <section className="privacy">
        <h2 className="me-h2">{t('Privacy')}</h2>
        <p><Icon name="shield" size={16} /> {t('Account approved by your parent')}</p>
        <p><Icon name="shield" size={16} /> {t('Only you and your parent see this page. Other teens never see your name.')}</p>
        <p><Icon name="shield" size={16} /> {t('No chat, no DMs, no comments.')}</p>
        <p><Icon name="shield" size={16} /> {t('Every face is blurred automatically, and anyone can report a photo.')}</p>
      </section>

      <h2 className="me-h2">{t('Demo helpers')}</h2>
      <button className="btn demo-btn" onClick={() => updateDemo((s) => addPastWeek(s, Date.now()))}>
        {t('Demo: add a past week of activity (+{n} pts)', { n: PAST_WEEK_POINTS })}
      </button>
      <button className="btn demo-btn" disabled={!canAddBreak(demo.ledger.filter((l) => l.kind === 'base').map((l) => l.at), Date.now())}
        onClick={() => updateDemo((s) => addBreak(s, Date.now()))}>
        {t('Demo: last event was 3 weeks ago')}
      </button>
      <p className="muted small">{t('Demo helper: then check in at a live event to earn the Welcome back badge (only works with nothing in the last 2 weeks).')}</p>
      <p className="muted small">{t('Demo helper: adds 3 sample visits in the week before your earliest activity, so you can show level-ups, the streak, badges and the Store. Max {n} pts/day still applies to real check-ins.', { n: rules.dailyMax })}</p>
      </>)}
    </div>
  )
}
