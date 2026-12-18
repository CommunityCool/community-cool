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
import { wall } from '../tz'
import { t, tn } from '../i18n'

// "Your Winter in Sun Prairie": a phone-screen-shaped card made to be screenshotted and shared.
// No name on it (just the avatar), so it's safe to post anywhere.
export function RecapCard({ recap: r, onClose }: { recap: Recap; onClose: () => void }) {
  const demo = useDemo()
  const s = currentSeason
  const w = seasonWindow(s, Date.now())
  const years = `${wall(w.start).y}–${String(wall(w.end - 1).y).slice(2)}`
  const { track } = useSeason()
  const look = usableLook(demo.avatarLook, levelFor(demo.lifetimePoints).index, track.steps)
  const hours = r.minutesOut >= 120 ? `${Math.round(r.minutesOut / 60)}` : null
  // drawn on the page's top layer, so the season card's styling can't trap it under the tab bar
  return createPortal(
    <div className="overlay recap-wrap" role="dialog" aria-modal="true" aria-label={t('Your {season} in {city}', { season: t(s.short), city: currentCommunity.name })} onClick={onClose}>
      <div className="recap" style={seasonVars(s.look)} onClick={(e) => e.stopPropagation()}>
        <div className="rc-snow" aria-hidden="true" />
        <p className="rc-kicker"><Icon name={s.icon} size={16} /> {t(s.name)} {years}</p>
        <h2 className="rc-title">{t('Your')} <em>{t(s.short)}</em><br />{t('in {city}', { city: currentCommunity.name })}</h2>
        <div className="rc-avatar"><Avatar look={look} size={128} /></div>
        <div className="rc-grid">
          <div><strong>{r.events}</strong><span>{t('events')}</span></div>
          <div><strong>{r.points.toLocaleString()}</strong><span>{t('points earned')}</span></div>
          <div><strong>{r.badges}</strong><span>{t('{season} badges', { season: t(s.short).toLowerCase() })}</span></div>
          <div><strong>{hours ?? r.minutesOut}</strong><span>{hours ? t('hours out') : t('minutes out')}</span></div>
        </div>
        <p className="rc-line">{tn(r.places, '{n} place explored', '{n} places explored')} · {tn(r.bestStreak, 'best streak {n} week', 'best streak {n} weeks')}</p>
        {r.topStep && <p className="rc-stamp"><Icon name="award" size={16} /> {t('Reward track: {n} of {total}', { n: r.topStep.step, total: s.track.length })}</p>}
        <p className="rc-foot">Community <b>Cool</b> · {currentCommunity.name}, {currentCommunity.state}</p>
      </div>
      <p className="rc-help">{t('Screenshot it to keep or share. There’s no name on it, on purpose.')}</p>
      <button className="btn ghost rc-close" onClick={onClose}>{t('Close')}</button>
    </div>,
    document.body,
  )
}
