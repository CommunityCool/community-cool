import { useDemo } from '../demoState'
import { quietHours } from '../community/sun-prairie'
import { canSend, nudgeKinds, popularText, roundupText, streakText, whyText, type NudgeKind } from '../nudges'
import { goingCount } from '../counts'
import { spotsLeft } from '../eventExtras'
import { useEvents } from '../useEvents'
import { useProgress } from '../useProgress'
import { mondayOf } from '../progress'
import { reminderText } from './GoingSheet'
import { showNotice } from '../notice'
import { quietText } from './NudgeSettings'
import { Icon } from './Icon'

// Teen's Me tab: which nudges are on (the parent decides), the rules, and demo previews.
export function NudgeCard() {
  const demo = useDemo()
  const events = useEvents()
  const { streak } = useProgress()
  const now = Date.now()
  const upcoming = events.filter((e) => e.start.getTime() > now)
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1)
  const sunday = new Date(mondayOf(now)); sunday.setDate(sunday.getDate() + 7)
  const preview = (k: NudgeKind) => {
    if (k === 'plans') {
      const e = upcoming.find((x) => demo.going.includes(x.id)) ?? upcoming[0]
      return { kind: k, ref: `preview:${now}`, ...reminderText(e) }
    }
    if (k === 'popular') {
      const e = [...upcoming].filter((x) => x.start.toDateString() === tomorrow.toDateString() && spotsLeft(x.capacity, goingCount(x, demo)) !== 0).sort((a, b) => goingCount(b, demo) - goingCount(a, demo))[0] ?? upcoming[0]
      return { ...popularText(e, goingCount(e, demo)), ref: `preview:${now}` }
    }
    if (k === 'roundup') return { ...roundupText(events.filter((e) => e.end.getTime() > now && e.start < sunday), now), ref: `preview:${now}` }
    return { ...streakText(Math.max(1, streak.count), now), ref: `preview:${now}` }
  }
  const status = canSend('popular', now, demo.nudgesSent, { ...demo.nudgePrefs, popular: true }, quietHours)
  return (
    <section className="nudge-card">
      <h2 className="me-h2">Notifications</h2>
      <p className="muted small">{quietText} Your parent picks which kinds you get.</p>
      <p className="nc-status"><Icon name={status.ok ? 'bell' : 'bell-off'} size={16} /> Right now: {whyText(status)}</p>
      <ul className="nc-list">
        {nudgeKinds.map((k) => {
          const on = demo.nudgePrefs[k.id]
          return (
            <li key={k.id} className={on ? '' : 'off'}>
              <span><strong>{k.label}</strong><small>{on ? k.example : 'Turned off by your parent'}</small></span>
              <button className="btn sm demo-btn" disabled={!on} onClick={() => { const n = preview(k.id); window.scrollTo(0, 0); showNotice({ title: n.title, body: n.body, eventId: n.eventId }) }}>Demo: show</button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
