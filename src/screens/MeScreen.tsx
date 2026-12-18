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
  const title = (id: string) => events.find((e) => e.id === id)?.title ?? 'Bonus'
  const plans = events.filter((e) => demo.going.includes(e.id) && e.end.getTime() > now).sort((a, b) => a.start.getTime() - b.start.getTime())

  // progress ring around the avatar
  const R = 54
  const C = 2 * Math.PI * R

  return (
    <div className="me">
      <div className="me-tabs" role="tablist" aria-label="Me">
        {meTabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={'me-tab' + (tab === t.id ? ' on' : '')} onClick={() => { onTab(t.id); window.scrollTo(0, 0) }}>{t.label}</button>
        ))}
      </div>

      {tab === 'progress' && (<>
      <section className="me-head">
        <button className="ring-wrap" onClick={() => setPicking(true)} aria-label="Change avatar">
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
        <p className="lvl-name" style={{ color }}>Level {lvl.number} · {lvl.name}</p>
        <p className="muted small">
          {lvl.next ? `${lvl.toNext.toLocaleString()} pts to ${lvl.next.name}` : 'Top level reached!'}
        </p>
        <p className="muted small lifetime">Lifetime: {demo.lifetimePoints.toLocaleString()} pts · your level never goes down</p>
        </div>
      </section>

      {picking && (
        <AvatarPicker look={look} levelIndex={lvl.index} seasonSteps={track.steps} initial="J"
          onPick={(l) => updateDemo((s) => ({ ...s, avatarLook: l }))} onClose={() => setPicking(false)} />
      )}

      <StreakCard />

      <section className="stats3">
        <div><strong>{attended}</strong><span>events</span></div>
        <div><strong>{Math.floor(minutes)}</strong><span>minutes out</span></div>
        <div><strong>{codes}</strong><span>host codes</span></div>
      </section>

      <SeasonCard />

      <h2 className="me-h2">Your plans</h2>
      {plans.length === 0 && <p className="muted">Tap “I’m going” on an event and it shows up here with a reminder.</p>}
      {demo.waitlist.length > 0 && <p className="muted small">On the waitlist for {demo.waitlist.length} event{demo.waitlist.length > 1 ? 's' : ''}. If a spot opens, it’s yours and we’ll let you know.</p>}
      <ul className="activity plans">
        {plans.map((e) => (
          <li key={e.id}>
            <span><strong>{e.title}</strong><small>{dayLabel(e.start)} · {timeRange(e)} · {placeById[e.placeId].name}</small>
              <small className="plan-remind"><Icon name="bell" size={14} /> {demo.notif.on ? 'Reminders: evening before + 1 hour before'
                : (demo.remindMe[e.id] ?? []).length ? 'Reminder set' : 'No reminder (notifications off)'}</small></span>
            <button className="btn sm ghost" onClick={() => showGoingSheet(e.id)} aria-label={`Add ${e.title} to calendar`}><Icon name="calendar" size={18} /></button>
          </li>
        ))}
      </ul>

      <h2 className="me-h2">Levels</h2>
      <ol className="ladder">
        {levels.map((l, i) => ({ l, i })).filter(({ i }) => allLevels || i === lvl.index || i === lvl.index + 1).map(({ l, i }) => {
          const done = demo.lifetimePoints >= l.minPoints
          return (
            <li key={l.name} className={(done ? 'done' : '') + (i === lvl.index ? ' cur' : '')}>
              <LevelBadge index={i} size={32} locked={!done} />
              <span><strong>{l.name}</strong><small>{l.minPoints.toLocaleString()} pts</small></span>
              {i === lvl.index ? <em>You’re here</em> : !done ? <Icon name="lock" size={18} /> : null}
            </li>
          )
        })}
      </ol>
      <button className="linkish see-levels" onClick={() => setAllLevels((v) => !v)} aria-expanded={allLevels}>
        {allLevels ? 'Show less' : `See all ${levels.length} levels`}
      </button>
      </>)}

      {tab === 'rewards' && (<>
      <section className="wallet-card">
        <div>
          <span className="muted small">Your points</span>
          <strong><Icon name="bolt" size={24} /> {demo.walletPoints.toLocaleString()}</strong>
          <span className="muted small">Spend them in the Store. Spending never lowers your level.</span>
        </div>
        <button className="btn primary" onClick={onStore}>Store</button>
      </section>

      {seasonCodes.length > 0 && (<>
        <h2 className="me-h2">Season prizes</h2>
        <ul className="activity">
          {seasonCodes.map((c) => (
            <li key={c.step}>
              <span><strong><Icon name="gift" size={15} /> {c.label}</strong><small>Show this code to pick it up</small></span>
              <b className="mono">{c.code}</b>
            </li>
          ))}
        </ul>
      </>)}

      <h2 className="me-h2">Badges <small className="muted">{badges.filter((b) => b.earned).length} of {badges.length}</small></h2>
      <div className="badge-grid">
        {badges.map((b) => (
          <div key={b.id} className={'badge' + (b.earned ? ' earned' : '')}>
            <BadgeArt id={b.id} earned={b.earned} size={54} />
            <strong>{b.name}{b.have > 1 && b.need === 1 && b.id === 'welcome' ? ` ×${b.have}` : ''}</strong>
            <small>{b.how}</small>
            {!b.earned && b.need > 1 && <span className="bar" aria-label={`${b.have} of ${b.need}`}><i style={{ width: `${(100 * b.have) / b.need}%` }} /></span>}
          </div>
        ))}
      </div>

      <SeasonBadges />

      <h2 className="me-h2">Recent points</h2>
      {recent.length === 0 && <p className="muted">Check in at an event to start earning.</p>}
      <ul className="activity">
        {recent.map((l, i) => (
          <li key={i}>
            <span><strong>{kindLabel[l.kind]}</strong><small>{l.kind === 'demo' ? 'Demo helper' : (l.title ?? title(l.eventId))} · {fmt(l.at, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</small></span>
            <b className={l.got < l.asked ? 'capped' : ''}>+{l.got}{l.got < l.asked ? ' (daily max)' : ''}</b>
          </li>
        ))}
      </ul>
      {demo.ledger.length > 0 && (
        <button className="btn ghost see-all" onClick={() => setHistory(true)}>See full history · Something wrong?</button>
      )}
      {history && <PointsHistory onClose={() => setHistory(false)} />}
      </>)}

      {tab === 'settings' && (<>
      <LanguagePicker />
      <NudgeCard />

      <section className="privacy">
        <h2 className="me-h2">Privacy</h2>
        <p><Icon name="shield" size={16} /> Account approved by your parent</p>
        <p><Icon name="shield" size={16} /> Only you and your parent see this page. Other teens never see your name.</p>
        <p><Icon name="shield" size={16} /> No chat, no DMs, no comments.</p>
        <p><Icon name="shield" size={16} /> Every face is blurred automatically, and anyone can report a photo.</p>
      </section>

      <h2 className="me-h2">Demo helpers</h2>
      <button className="btn demo-btn" onClick={() => updateDemo((s) => addPastWeek(s, Date.now()))}>
        Demo: add a past week of activity (+{PAST_WEEK_POINTS} pts)
      </button>
      <button className="btn demo-btn" disabled={!canAddBreak(demo.ledger.filter((l) => l.kind === 'base').map((l) => l.at), Date.now())}
        onClick={() => updateDemo((s) => addBreak(s, Date.now()))}>
        Demo: last event was 3 weeks ago
      </button>
      <p className="muted small">Demo helper: then check in at a live event to earn the Welcome back badge (only works with nothing in the last 2 weeks).</p>
      <p className="muted small">Demo helper: adds 3 sample visits in the week before your earliest activity, so you can show level-ups, the streak, badges and the Store. Max {rules.dailyMax} pts/day still applies to real check-ins.</p>
      </>)}
    </div>
  )
}
