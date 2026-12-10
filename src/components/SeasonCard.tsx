import { useState, type CSSProperties } from 'react'
import { updateDemo, useDemo } from '../demoState'
import { useSeason } from '../useSeason'
import { makeCode } from '../store'
import { RECAP_OPENS_DAYS_BEFORE_END } from '../season'
import { Icon } from './Icon'
import { RecapCard } from './RecapCard'

const short = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

// The season's look comes from the season file (src/seasons/<name>.ts) as CSS variables.
export const seasonVars = (look: { a: string; b: string; deep: string; glow: string }) =>
  ({ '--sa': look.a, '--sb': look.b, '--sdeep': look.deep, '--sglow': look.glow }) as CSSProperties

// Small pill on Explore: "❄ Winter Season · 81 days left"
export function SeasonPill({ onOpen }: { onOpen: () => void }) {
  const { season, daysLeft, points } = useSeason()
  return (
    <button className="season-pill" style={seasonVars(season.look)} onClick={onOpen}>
      <Icon name={season.icon} size={15} /> <strong>{season.name}</strong>
      <span>{points} season pts · {daysLeft} days left</span>
      <Icon name="chevron" size={14} className="rot" />
    </button>
  )
}

// The season card on Me (also opened from the Explore pill).
export function SeasonCard() {
  const demo = useDemo()
  const { season, window: w, points, track, badges, daysLeft, recapOpen, recap } = useSeason()
  const [recapShown, setRecapShown] = useState(false)
  const claimed = (step: number) => demo.seasonClaims.find((c) => c.season === season.id && c.step === step)
  const recapDate = short(w.end - RECAP_OPENS_DAYS_BEFORE_END * 86400000)
  return (
    <section className="season-card" style={seasonVars(season.look)} aria-label={season.name}>
      <div className="sc-snow" aria-hidden="true" />
      <header className="sc-head">
        <span className="sc-icon"><Icon name={season.icon} size={22} /></span>
        <div>
          <h2>{season.name}</h2>
          <small>{short(w.start)} – {short(w.end - 1)} · {daysLeft} days left</small>
        </div>
        <div className="sc-pts"><strong>{points.toLocaleString()}</strong><small>season pts</small></div>
      </header>

      <h3 className="sc-label">Reward track</h3>
      <ol className="sc-track">
        {season.track.map((r) => {
          const got = points >= r.points
          return (
            <li key={r.step} className={got ? 'got' : track.next?.step === r.step ? 'next' : ''}>
              <span className="sc-node">{got ? <Icon name="tick" size={14} /> : r.step}</span>
              <span className="sc-reward">
                <strong>{r.name}</strong>
                <small>{r.points.toLocaleString()} pts · {r.detail}</small>
                {got && r.kind === 'pickup' && (claimed(r.step)
                  ? <span className="sc-code">Show this code: <b className="mono">{claimed(r.step)!.code}</b></span>
                  : <button className="btn sm" onClick={() => updateDemo((s) => ({ ...s, seasonClaims: [...s.seasonClaims, { season: season.id, step: r.step, code: makeCode(), at: Date.now() }] }))}>Claim</button>)}
                {got && r.kind === 'avatar' && <span className="sc-code">Unlocked in your avatar picker</span>}
              </span>
            </li>
          )
        })}
      </ol>
      {track.next && (
        <div className="sc-next">
          <span className="bar"><i style={{ width: `${Math.round(track.progress * 100)}%` }} /></span>
          <small>{(track.next.points - points).toLocaleString()} pts to <b>{track.next.name}</b></small>
        </div>
      )}

      <h3 className="sc-label">{season.short} badges <small>{badges.filter((b) => b.earned).length} of {badges.length}</small></h3>
      <div className="sc-badges">
        {badges.map((b) => (
          <div key={b.id} className={'sc-badge' + (b.earned ? ' earned' : '')} title={b.how}>
            <span className="sc-b-ring"><Icon name={b.icon} size={20} /></span>
            <strong>{b.name}</strong>
            <small>{b.earned ? 'Earned' : b.need > 1 ? `${b.have} of ${b.need}` : b.how}</small>
          </div>
        ))}
      </div>

      <div className="sc-recap">
        <div>
          <strong>{recap.title}</strong>
          <small>{recapOpen ? 'Your recap is ready. Screenshot it and share it.' : `Your recap card opens ${recapDate}.`}</small>
        </div>
        {recapOpen
          ? <button className="btn primary sm" onClick={() => setRecapShown(true)}>See it</button>
          : <button className="btn demo-btn sm" onClick={() => setRecapShown(true)}>Demo: preview</button>}
      </div>
      {recapShown && <RecapCard recap={recap} onClose={() => setRecapShown(false)} />}
    </section>
  )
}
