import { createPortal } from 'react-dom'
import { useDemo } from '../demoState'
import { levelFor } from '../points'
import { usableLook } from '../avatars'
import { currentSeason, seasonWindow, type Recap } from '../season'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { currentCommunity } from '../community/sun-prairie'
import { seasonVars } from './SeasonCard'
import { useSeason } from '../useSeason'

// "Your Winter in Sun Prairie": a phone-screen-shaped card made to be screenshotted and shared.
// No name on it (just the avatar), so it's safe to post anywhere.
export function RecapCard({ recap: r, onClose }: { recap: Recap; onClose: () => void }) {
  const demo = useDemo()
  const s = currentSeason
  const w = seasonWindow(s, Date.now())
  const years = `${new Date(w.start).getFullYear()}–${String(new Date(w.end - 1).getFullYear()).slice(2)}`
  const { track } = useSeason()
  const look = usableLook(demo.avatarLook, levelFor(demo.lifetimePoints).index, track.steps)
  const hours = r.minutesOut >= 120 ? `${Math.round(r.minutesOut / 60)}` : null
  // drawn on the page's top layer, so the season card's styling can't trap it under the tab bar
  return createPortal(
    <div className="overlay recap-wrap" role="dialog" aria-modal="true" aria-label={r.title} onClick={onClose}>
      <div className="recap" style={seasonVars(s.look)} onClick={(e) => e.stopPropagation()}>
        <div className="rc-snow" aria-hidden="true" />
        <p className="rc-kicker"><Icon name={s.icon} size={16} /> {s.name} {years}</p>
        <h2 className="rc-title">Your <em>{s.short}</em><br />in {currentCommunity.name}</h2>
        <div className="rc-avatar"><Avatar look={look} size={128} /></div>
        <div className="rc-grid">
          <div><strong>{r.events}</strong><span>events</span></div>
          <div><strong>{r.points.toLocaleString()}</strong><span>points earned</span></div>
          <div><strong>{r.badges}</strong><span>{s.short.toLowerCase()} badges</span></div>
          <div><strong>{hours ?? r.minutesOut}</strong><span>{hours ? 'hours out' : 'minutes out'}</span></div>
        </div>
        <p className="rc-line">{r.places} {r.places === 1 ? 'place' : 'places'} explored · best streak {r.bestStreak} {r.bestStreak === 1 ? 'week' : 'weeks'}</p>
        {r.topStep && <p className="rc-stamp"><Icon name="award" size={16} /> Reward track: {r.topStep.step} of {s.track.length}</p>}
        <p className="rc-foot">Community <b>Cool</b> · {currentCommunity.name}, {currentCommunity.state}</p>
      </div>
      <p className="rc-help">Screenshot it to keep or share. There’s no name on it, on purpose.</p>
      <button className="btn ghost rc-close" onClick={onClose}>Close</button>
    </div>,
    document.body,
  )
}
