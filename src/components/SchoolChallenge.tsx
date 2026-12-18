import { useMemo, useState } from 'react'
import { useDemo } from '../demoState'
import { leagues, schools } from '../community/sun-prairie'
import { kids } from '../data/family'
import { mondayOf } from '../progress'
import { activeLeagues, challengeTable, lastWeekTable, leagueOf, pct, resetsAt, schoolsIn, type SchoolRow } from '../schoolChallenge'
import { Icon } from './Icon'
import { fmtDay } from '../tz'
import { t } from '../i18n'

// Splits translated text around a bold part ({b} placeholder set to B, then split on B) → [before, after]
const B = '\u0001'

const mySchool = kids.find((k) => k.id === 'jordan')!.school
// Each user sees their own school's league by default (Jordan: Middle School).
const myLeague = leagueOf(schools, mySchool) ?? leagues[0].id

function useChallenge(league = myLeague) {
  const demo = useDemo()
  return useMemo(() => {
    const now = Date.now()
    const monday = mondayOf(now).getTime()
    // the teen counts for their school once they've checked in this week (points locked in)
    const checkedInThisWeek = demo.ledger.some((l) => l.kind === 'base' && l.at >= monday)
    const inLeague = schoolsIn(schools, league)
    const rows = challengeTable(inLeague, now, { school: mySchool, checkedInThisWeek })
    return { rows, me: rows.find((r) => r.mine), checkedInThisWeek, now, last: lastWeekTable(inLeague, now)[0] }
  }, [demo.ledger, league])
}

const ordinal = (n: number) => n === 1 ? t('{n}st', { n }) : n === 2 ? t('{n}nd', { n }) : n === 3 ? t('{n}rd', { n }) : t('{n}th', { n })

function daysToReset(now: number) {
  const d = Math.ceil((resetsAt(now) - now) / 86400000)
  return d <= 1 ? t('resets tonight') : t('resets Monday · {n} days left', { n: d })
}

// Explore: the challenge half of the compact row. Tap for the full table.
export function ChallengeMini() {
  const { rows, me } = useChallenge()
  const [open, setOpen] = useState(false)
  const top = Math.max(...rows.map((r) => r.share), 0.01)
  return (
    <>
      <button className="mini-tile challenge-mini" onClick={() => setOpen(true)} aria-label={t('School Challenge: see the full table')}>
        <small><Icon name="trophy" size={13} /> {t('School Challenge')}</small>
        {me && <strong>{me.short} · {ordinal(me.rank)}</strong>}
        <span className="cc-bars" aria-hidden="true">
          {rows.map((r) => <i key={r.id} className={r.mine ? 'cc-me' : ''} style={{ height: `${6 + 16 * (r.share / top)}px` }} />)}
        </span>
        <span className="mini-sub">{me ? t('{pct} in · resets Mon', { pct: pct(me.share) }) : t('Resets Monday')}</span>
      </button>
      {open && <ChallengeSheet onClose={() => setOpen(false)} />}
    </>
  )
}

// Me → Progress: the teen's school under their name. Tap for the School Challenge table
// (no separate school page yet; owner, Dec 2026).
export function SchoolLink() {
  const [open, setOpen] = useState(false)
  const school = schools.find((s) => s.id === mySchool)
  if (!school) return null
  return (
    <>
      <button className="me-school" onClick={() => setOpen(true)} aria-label={t('{school}: see the School Challenge', { school: `${school.name} School` })}>
        <Icon name="school" size={13} /><span>{school.name} School</span><Icon name="chevron" size={13} />
      </button>
      {open && <ChallengeSheet onClose={() => setOpen(false)} />}
    </>
  )
}

function Row({ r, top }: { r: SchoolRow; top: number }) {
  return (
    <li className={'ch-row' + (r.mine ? ' ch-me' : '')}>
      <span className="ch-rank">{r.rank}</span>
      <span className="ch-main">
        <strong>{r.short}{r.mine && <em>{t(' · your school')}</em>}</strong>
        <span className="bar"><i style={{ width: `${(100 * r.share) / top}%` }} /></span>
        <small>{t('{n} of {total} app users checked in', { n: r.checkedIn.toLocaleString(), total: r.users.toLocaleString() })}</small>
      </span>
      <span className="ch-pct">{pct(r.share)}</span>
    </li>
  )
}

export function ChallengeSheet({ onClose }: { onClose: () => void }) {
  const [league, setLeague] = useState(myLeague)
  const { rows, me, checkedInThisWeek, now, last } = useChallenge(league)
  const shown = activeLeagues(leagues, schools)
  const leagueName = leagues.find((l) => l.id === league)?.name ?? ''
  const top = Math.max(...rows.map((r) => r.share), 0.01)
  const week = fmtDay(mondayOf(now), { month: 'short', day: 'numeric' })
  const ranked = t('Ranked by the {b} of each school’s app users who checked in at least once this week, so a small school can beat a big one. Starts over every Monday at 12 AM ({reset}).', { b: B, reset: daysToReset(now) }).split(B)
  const lastWon = t('Last week: {b} won with {pct}.', { b: B, pct: pct(last.share) }).split(B)
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('School Challenge')} onClick={onClose}>
      <div className="sheet ch-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <p className="section-label"><Icon name="trophy" size={14} /> {t('School Challenge · week of {week}', { week })}</p>
        <div className="ch-top">
          <h2>{t('Which school gets out the most?')}</h2>
          {shown.length > 1 && (
            <div className="ch-league" role="radiogroup" aria-label={t('League')}>
              {shown.map((l) => (
                <button key={l.id} role="radio" aria-checked={league === l.id} className={league === l.id ? 'on' : ''} onClick={() => setLeague(l.id)}>{t(l.label)}</button>
              ))}
            </div>
          )}
        </div>
        <p className="muted small">
          <b>{t(leagueName + ' league')}</b>. {ranked[0]}<b>{t('share')}</b>{ranked[1]}
        </p>
        <ol className="ch-list">{rows.map((r) => <Row key={r.id} r={r} top={top} />)}</ol>
        {me && (
          <p className={'ch-you' + (checkedInThisWeek ? ' done' : '')}>
            <Icon name={checkedInThisWeek ? 'check' : 'school'} size={18} />
            {checkedInThisWeek
              ? t('You’re counted for {school} this week. Nice!', { school: me.short })
              : t('Check in at any event this week to count for {school}.', { school: me.short })}
          </p>
        )}
        <p className="muted small ch-note"><Icon name="award" size={14} /> {lastWon[0]}<b>{last.short}</b>{lastWon[1]}</p>
        <p className="muted small ch-note"><Icon name="shield" size={14} /> {t('School totals only. No student names, ever. Numbers are samples.')}</p>
        <button className="btn primary wide" onClick={onClose}>{t('Done')}</button>
      </div>
    </div>
  )
}
