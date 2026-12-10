import { useMemo, useState } from 'react'
import { levels, rules } from '../rules'
import { buildEvents } from '../events'
import { demoBoost, levelFor, stayMinutes } from '../points'
import { updateDemo, useDemo } from '../demoState'
import { roles } from '../roles'
import { Avatar, avatarCount } from '../components/Avatar'
import { LevelBadge, levelColors } from '../components/LevelBadge'
import { Icon } from '../components/Icon'

const kindLabel = { base: 'Checked in', stay: 'Stay bonus', code: 'Host code', demo: 'Demo boost' } as const

export function MeScreen({ onStore }: { onStore: () => void }) {
  const demo = useDemo()
  const events = useMemo(() => buildEvents(), [])
  const [picking, setPicking] = useState(false)
  const lvl = levelFor(demo.lifetimePoints)
  const color = levelColors[lvl.index]
  const name = roles.find((r) => r.id === 'teen')!.who.split(' · ')[0] // "Jordan R."
  const now = Date.now()

  const attended = Object.keys(demo.checkins).length
  const minutes = events.reduce((t, e) => (demo.checkins[e.id] ? t + stayMinutes(demo.checkins[e.id], e, now) : t), 0)
  const codes = Object.values(demo.checkins).filter((c) => c.code).length
  const recent = [...demo.ledger].reverse().slice(0, 8)
  const title = (id: string) => events.find((e) => e.id === id)?.title ?? 'Bonus'

  // progress ring around the avatar
  const R = 54
  const C = 2 * Math.PI * R

  return (
    <div className="me">
      <section className="me-head">
        <button className="ring-wrap" onClick={() => setPicking(!picking)} aria-label="Change avatar">
          <svg className="lvl-ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} stroke="#ffffff1a" strokeWidth="8" fill="none" />
            <circle cx="60" cy="60" r={R} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - lvl.progress)} transform="rotate(-90 60 60)" />
          </svg>
          <Avatar n={demo.avatar} size={92} />
          <span className="ring-badge"><LevelBadge index={lvl.index} size={36} /></span>
        </button>
        <h1>{name}</h1>
        <p className="lvl-name" style={{ color }}>Level {lvl.number} · {lvl.name}</p>
        <p className="muted small">
          {lvl.next ? `${lvl.toNext.toLocaleString()} pts to ${lvl.next.name}` : 'Top level reached!'} · {demo.lifetimePoints.toLocaleString()} lifetime pts
        </p>
      </section>

      {picking && (
        <div className="avatar-pick" role="group" aria-label="Pick an avatar">
          {Array.from({ length: avatarCount }, (_, i) => (
            <button key={i} className={'av-opt' + (i === demo.avatar ? ' on' : '')} aria-pressed={i === demo.avatar}
              onClick={() => { updateDemo((s) => ({ ...s, avatar: i })); setPicking(false) }}>
              <Avatar n={i} size={52} />
            </button>
          ))}
          <p className="muted small">Avatars only. No photos of you, ever.</p>
        </div>
      )}

      <section className="wallet-card">
        <div>
          <span className="muted small">Wallet</span>
          <strong><Icon name="bolt" size={24} /> {demo.walletPoints.toLocaleString()} pts</strong>
          <span className="muted small">Spend these in the Store. Your level never goes down.</span>
        </div>
        <button className="btn primary" onClick={onStore}>Store</button>
      </section>

      <section className="stats3">
        <div><strong>{attended}</strong><span>events</span></div>
        <div><strong>{Math.floor(minutes)}</strong><span>minutes out</span></div>
        <div><strong>{codes}</strong><span>host codes</span></div>
      </section>

      <h2 className="me-h2">Levels</h2>
      <ol className="ladder">
        {levels.map((l, i) => {
          const done = demo.lifetimePoints >= l.minPoints
          return (
            <li key={l.name} className={(done ? 'done' : '') + (i === lvl.index ? ' cur' : '')}>
              <LevelBadge index={i} size={40} locked={!done} />
              <span><strong>{l.name}</strong><small>{l.minPoints.toLocaleString()} pts</small></span>
              {i === lvl.index ? <em>You’re here</em> : !done ? <Icon name="lock" size={18} /> : null}
            </li>
          )
        })}
      </ol>

      <h2 className="me-h2">Recent points</h2>
      {recent.length === 0 && <p className="muted">Check in at an event to start earning.</p>}
      <ul className="activity">
        {recent.map((l, i) => (
          <li key={i}>
            <span><strong>{kindLabel[l.kind]}</strong><small>{l.kind === 'demo' ? 'Demo helper' : title(l.eventId)} · {new Date(l.at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</small></span>
            <b className={l.got < l.asked ? 'capped' : ''}>+{l.got}{l.got < l.asked ? ' (daily max)' : ''}</b>
          </li>
        ))}
      </ul>

      <section className="privacy">
        <h2 className="me-h2">Privacy</h2>
        <p><Icon name="shield" size={16} /> Account approved by your parent</p>
        <p><Icon name="shield" size={16} /> Only you and your parent see this page. Other teens never see your name.</p>
        <p><Icon name="shield" size={16} /> No chat, no DMs, no comments, no photos of you.</p>
      </section>

      <button className="btn demo-btn" onClick={() => updateDemo((s) => demoBoost(s, 350, Date.now()))}>
        Demo: add a week of activity (+350 pts)
      </button>
      <p className="muted small">Demo helper so you can show level-ups and the Store. Max {rules.dailyMax} pts/day still applies to real check-ins.</p>
    </div>
  )
}
