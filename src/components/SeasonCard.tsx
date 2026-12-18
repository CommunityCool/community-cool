import { useState, type CSSProperties } from 'react'
import { updateDemo, useDemo } from '../demoState'
import { useSeason } from '../useSeason'
import { makeCode } from '../store'
import { RECAP_OPENS_DAYS_BEFORE_END } from '../season'
import { Icon } from './Icon'
import { RecapCard } from './RecapCard'
import { fmtDay } from '../tz'
import { t, tn } from '../i18n'
import { currentCommunity } from '../community/sun-prairie'

const short = (ms: number) => fmtDay(ms, { month: 'short', day: 'numeric' })

// The season's look comes from the season file (src/seasons/<name>.ts) as CSS variables.
export const seasonVars = (look: { a: string; b: string; deep: string; glow: string }) =>
  ({ '--sa': look.a, '--sb': look.b, '--sdeep': look.deep, '--sglow': look.glow }) as CSSProperties

// The season card on Me (also opened from the Explore pill).
export function SeasonCard() {
  const demo = useDemo()
  const { season, window: w, points, track, daysLeft, recapOpen, recap } = useSeason()
  const [recapShown, setRecapShown] = useState(false)
  const [allSteps, setAllSteps] = useState(false)
  // Compact: collapsed, only the next reward shows (the last one once the track is done), plus any reward
  // reached but not claimed yet, so its Claim button is never hidden.
  const last = season.track[season.track.length - 1]
  const shownCollapsed = (r: typeof last) =>
    r.step === (track.next ?? last).step || (points >= r.points && r.kind === 'pickup' && !claimed(r.step))
  const claimed = (step: number) => demo.seasonClaims.find((c) => c.season === season.id && c.step === step)
  const recapDate = short(w.end - RECAP_OPENS_DAYS_BEFORE_END * 86400000)
  return (
    <section className="season-card" style={seasonVars(season.look)} aria-label={t(season.name)}>
      <div className="sc-snow" aria-hidden="true" />
      <header className="sc-head">
        <span className="sc-icon"><Icon name={season.icon} size={22} /></span>
        <div>
          <h2>{t(season.name)}</h2>
          <small>{short(w.start)} – {short(w.end - 1)} · {tn(daysLeft, '{n} day left', '{n} days left')}</small>
        </div>
      </header>

      <div className="sc-progress">
        <span>{t('This season:')} <b>{points.toLocaleString()}</b></span>
        <span className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(track.progress * 100)}
          aria-label={track.next ? t('Progress to {reward}', { reward: t(track.next.name) }) : t('Reward track complete')}><i style={{ width: `${Math.round(track.progress * 100)}%` }} /></span>
        <small>{track.next ? <>{t('{n} more to', { n: (track.next.points - points).toLocaleString() })} <b>{t(track.next.name)}</b></> : t('Reward track complete!')}</small>
      </div>

      <h3 className="sc-label">{t('Reward track')} <small>{t('{n} of {total}', { n: season.track.filter((r) => points >= r.points).length, total: season.track.length })}</small></h3>
      <ol className="sc-track">
        {season.track.filter((r) => allSteps || shownCollapsed(r)).map((r) => {
          const got = points >= r.points
          return (
            <li key={r.step} className={got ? 'got' : track.next?.step === r.step ? 'next' : ''}>
              <span className="sc-node">{got ? <Icon name="tick" size={14} /> : r.step}</span>
              <span className="sc-reward">
                <strong>{t(r.name)}</strong>
                <small>{t('{n} pts', { n: r.points.toLocaleString() })} · {t(r.detail)}</small>
                {got && r.kind === 'pickup' && (claimed(r.step)
                  ? <span className="sc-code">{t('Show this code:')} <b className="mono">{claimed(r.step)!.code}</b></span>
                  : <button className="btn sm" onClick={() => updateDemo((s) => ({ ...s, seasonClaims: [...s.seasonClaims, { season: season.id, step: r.step, code: makeCode(), at: Date.now() }] }))}>{t('Claim')}</button>)}
                {got && r.kind === 'avatar' && <span className="sc-code">{t('Unlocked in your avatar picker')}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <button className="linkish see-steps" onClick={() => setAllSteps((v) => !v)} aria-expanded={allSteps}>
        {allSteps ? t('Show less') : t('See all {n}', { n: season.track.length })}
      </button>
      <div className="sc-recap">
        <div>
          <strong>{t('Your {season} in {city}', { season: t(season.short), city: currentCommunity.name })}</strong>
          <small>{recapOpen ? t('Your recap is ready. Screenshot it and share it.') : t('Your recap card opens {date}.', { date: recapDate })}</small>
        </div>
        {recapOpen
          ? <button className="btn primary sm" onClick={() => setRecapShown(true)}>{t('See it')}</button>
          : <button className="btn demo-btn sm" onClick={() => setRecapShown(true)}>{t('Demo: preview')}</button>}
      </div>
      {recapShown && <RecapCard recap={recap} onClose={() => setRecapShown(false)} />}
    </section>
  )
}

// Winter badges, shown with the other badges on Me → Rewards.
export function SeasonBadges() {
  const { season, badges } = useSeason()
  return (
    <section className="season-card sc-badges-card" style={seasonVars(season.look)} aria-label={t('{season} badges', { season: t(season.short) })}>
      <div className="sc-snow" aria-hidden="true" />
      <h3 className="sc-label"><Icon name={season.icon} size={14} /> {t('{season} badges', { season: t(season.short) })} <small>{t('{n} of {total} · this season only', { n: badges.filter((b) => b.earned).length, total: badges.length })}</small></h3>
      <div className="sc-badges">
        {badges.map((b) => (
          <div key={b.id} className={'sc-badge' + (b.earned ? ' earned' : '')} title={t(b.how)}>
            <span className="sc-b-ring"><Icon name={b.icon} size={20} /></span>
            <strong>{t(b.name)}</strong>
            <small>{b.earned ? t('Earned') : b.need > 1 ? t('{n} of {total}', { n: b.have, total: b.need }) : t(b.how)}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

// Explore: one compact row with the season (left) and the School Challenge (right).
export function SeasonMini({ onOpen }: { onOpen: () => void }) {
  const { season, points, track, daysLeft } = useSeason()
  return (
    <button className="mini-tile season-mini" style={seasonVars(season.look)} onClick={onOpen} aria-label={t('{season}: this season {n} points. Open your progress', { season: t(season.name), n: points })}>
      <small><Icon name={season.icon} size={13} /> {t(season.name)}</small>
      <strong>{t('This season:')} {points.toLocaleString()}</strong>
      <span className="bar"><i style={{ width: `${Math.round(track.progress * 100)}%` }} /></span>
      <span className="mini-sub">{tn(daysLeft, '{n} day left', '{n} days left')}</span>
    </button>
  )
}
