import { useEffect, useId, useState, type FormEvent } from 'react'
import { rules } from '../rules'
import { placeById } from '../data/places'
import { distanceMeters, friendlyDistance, getPosition, LocationError } from '../geo'
import { checkIn, checkInWithCode, endOf, currentMinute, earnedToday, enterHostCode, hostCodeFor, isActive, isLocked, lockInLeft, pendingPoints, stayMinutes } from '../points'
import { updateDemo, useDemo, type DemoState } from '../demoState'
import type { DemoEvent } from '../events'
import { celebrate } from '../celebrate'
import { useNow } from '../useNow'
import { Icon } from './Icon'
import { endCheckIn, settleOne } from '../checkout'
import { useEvents } from '../useEvents'
import { isComeback } from '../progress'
import { t } from '../i18n'

type Phase =
  | { kind: 'primer' }
  | { kind: 'locating' }
  | { kind: 'code'; why: string } // location off or skipped: the host code confirms you're there
  | { kind: 'error'; msg: string }
  | { kind: 'in' }

const cap = (x: string) => x[0].toUpperCase() + x.slice(1)
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

type Result = ReturnType<typeof checkIn<DemoState>>

// Apply a check-in. Points lock in after rules.lockInMinutes.
function finishCheckIn(id: string, make: (s: DemoState) => Result, extra?: (s: DemoState) => DemoState): Result | null {
  let result: Result | null = null
  updateDemo((s) => {
    const r = make(s)
    result = r
    if (!r.ok) return s
    const withExtra = extra ? extra(r.state) : r.state
    return withExtra
  })
  const r = result as Result | null
  if (!r?.ok) return r
  // Back in after the points locked in: nothing to wait for (and nothing is given twice).
  if (isLocked(r.state.checkins[id])) celebrate(r.got, r.got > 0 ? t('Host code · locked in') : t('Your points are still locked in'), t('Checked in!'))
  else celebrate(0, t('Stay {n} min to lock in your points', { n: rules.lockInMinutes }), t('Checked in!'))
  return r
}

// `again`: checking back in after a check-out (event still live): runs the normal check-in again.
export function CheckInSheet({ event: e, again = false, onClose }: { event: DemoEvent; again?: boolean; onClose: () => void }) {
  const demo = useDemo()
  const already = !!demo.checkins[e.id] && !(again && demo.checkins[e.id].endedAt !== null)
  const [phase, setPhase] = useState<Phase>(already ? { kind: 'in' } : demo.locationPrimed ? { kind: 'locating' } : { kind: 'primer' })
  const place = placeById[e.placeId]
  const going = demo.going.includes(e.id)

  // Confirm the teen is at the event, then check in. Runs only after the friendly screen.
  useEffect(() => {
    if (phase.kind !== 'locating') return
    let cancelled = false
    async function run() {
      let gps = false
      if (demo.locationMode === 'gps') {
        try {
          const pos = await getPosition()
          const d = distanceMeters(pos, place)
          if (d > rules.checkInRadiusMeters + Math.min(pos.accuracy, 100)) {
            if (!cancelled) setPhase({ kind: 'error', msg: t('You’re {dist} from {place}. Check-in only works at the event (within about {ft} ft).', { dist: friendlyDistance(d), place: place.name, ft: Math.round(rules.checkInRadiusMeters * 3.281) }) })
            return
          }
          gps = true
        } catch (err) {
          if (cancelled) return
          const denied = err instanceof LocationError && err.kind === 'denied'
          setPhase({ kind: 'code', why: denied ? t('Location is off for Community Cool. No problem: use the host’s code instead.') : t('We couldn’t find your location. Use the host’s code instead.') })
          return
        }
      } else {
        await new Promise((r) => setTimeout(r, 900)) // short "checking…" moment for the demo
      }
      if (cancelled) return
      const r = finishCheckIn(e.id, (s) => checkIn(s, e, Date.now(), { going: s.going.includes(e.id) }),
        gps ? (s) => ({ ...s, checkins: { ...s.checkins, [e.id]: { ...s.checkins[e.id], gps: true } } }) : undefined)
      if (!r || !r.ok) return setPhase({ kind: 'error', msg: r && !r.ok ? r.reason : t('Something went wrong.') })
      setPhase({ kind: 'in' })
    }
    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.kind])

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Check in: {title}', { title: e.title })} onClick={onClose}>
      <div className="sheet ci-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        {phase.kind === 'primer' && (
          <div className="ci-primer">
            <div className="radar"><Icon name="pin" size={34} /></div>
            <h2>{t('We only check your location when you tap Check in')}</h2>
            <ul className="primer-list">
              <li><Icon name="check" size={18} /> {t('Just once, to see you’re at {place}', { place: place.name })}</li>
              <li><Icon name="check" size={18} /> {t('Never tracked in the background, never shared with other teens')}</li>
              <li><Icon name="check" size={18} /> {t('Your phone will ask next. You can say no and use the host’s code instead')}</li>
            </ul>
            {demo.locationMode === 'pretend' && <p className="demo-note">{t('Demo: Pretend mode is on, so no real location is used')}</p>}
            <button className="btn primary big wide" onClick={() => { updateDemo((s) => ({ ...s, locationPrimed: true })); setPhase({ kind: 'locating' }) }}>
              {t('OK, check my location')}
            </button>
            <button className="btn ghost wide" onClick={() => setPhase({ kind: 'code', why: t('No location needed: the host’s code shows you’re here.') })}>
              {t('Use the host’s code instead')}
            </button>
          </div>
        )}
        {phase.kind === 'locating' && (
          <div className="ci-locating">
            <div className="radar"><Icon name="pin" size={34} /></div>
            <h2>{demo.locationMode === 'gps' ? t('Checking your location…') : t('Checking in…')}</h2>
            <p className="muted">{place.name}</p>
            {demo.locationMode === 'pretend' && <p className="demo-note">{t('Demo: pretending you’re at the event')}</p>}
          </div>
        )}
        {phase.kind === 'code' && <CodeCheckIn e={e} why={phase.why} going={going} onDone={() => setPhase({ kind: 'in' })} />}
        {phase.kind === 'error' && (
          <div className="ci-error">
            <h2>{t('Can’t check in yet')}</h2>
            <p>{phase.msg}</p>
            <button className="btn ghost wide" onClick={onClose}>{t('OK')}</button>
          </div>
        )}
        {phase.kind === 'in' && <ActiveStay e={e} onClose={onClose} />}
      </div>
    </div>
  )
}

// Backup check-in: type the 4-digit code from the host's screen.
function CodeCheckIn({ e, why, going, onDone }: { e: DemoEvent; why: string; going: boolean; onDone: () => void }) {
  const now = useNow(1000)
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [peek, setPeek] = useState(false)
  const codeId = useId()
  function submit(ev: FormEvent) {
    ev.preventDefault()
    const r = finishCheckIn(e.id, (s) => checkInWithCode(s, e, code.trim(), Date.now(), { going }))
    if (r?.ok) onDone()
    else setMsg(r && !r.ok ? r.reason : t('Try again.'))
  }
  return (
    <form className="ci-code" onSubmit={submit}>
      <h2>{t('Check in with the host’s code')}</h2>
      <p className="muted">{why}</p>
      <label htmlFor={codeId}>{t('Ask the host for the 4-digit code on their screen.')}</label>
      <div className="code-row">
        <input id={codeId} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" value={code}
          onChange={(ev) => setCode(ev.target.value.replace(/\D/g, ''))} />
        <button className="btn primary" disabled={code.length !== 4}>{t('Check in')}</button>
      </div>
      {msg && <p className="err">{msg}</p>}
      <button type="button" className="linkish" onClick={() => setPeek(!peek)}>{peek ? t('Hide') : t('Demo helper: peek at the host’s screen')}</button>
      {peek && (
        <div className="peek">
          <span className="muted small">{t('Host screen shows')}</span>
          <strong>{hostCodeFor(e.id, currentMinute(now))}</strong>
          <span className="muted small">{t('changes in {n}s', { n: 60 - Math.floor((now / 1000) % 60) })}</span>
        </div>
      )}
    </form>
  )
}

export function ActiveStay({ e, onClose }: { e: DemoEvent; onClose?: () => void }) {
  const demo = useDemo()
  const now = useNow(1000)
  const [code, setCode] = useState('')
  const [codeMsg, setCodeMsg] = useState<string | null>(null)
  const [peek, setPeek] = useState(false)
  const codeId = useId()
  const events = useEvents()
  const c = demo.checkins[e.id]
  if (!c) return null
  const place = placeById[e.placeId]
  const active = isActive(c, e, now)
  const mins = stayMinutes(c, e, now)
  const maxed = c.stay >= rules.maxStayBonus
  const nextIn = (15 - (mins % 15)) * 60
  const here = demo.ledger.filter((l) => l.eventId === e.id)
  const got = (k: string) => here.filter((l) => l.kind === k).reduce((t, l) => t + l.got, 0)
  const total = here.reduce((t, l) => t + l.got, 0)
  const locked = isLocked(c)
  const lockLeft = lockInLeft(c, e, now)
  const waiting = (k: string) => !locked && (c.pending ?? []).some((p) => p.kind === k)
  const pts = (k: string) => (waiting(k) ? t('+{pts} · locks in at {n} min', { pts: (c.pending ?? []).filter((p) => p.kind === k).reduce((sum, p) => sum + p.asked, 0), n: rules.lockInMinutes }) : `+${got(k)}`)
  const capped = earnedToday(demo, now) >= rules.dailyMax
  const secsLeftOnCode = 60 - Math.floor((now / 1000) % 60)

  function submitCode(ev: FormEvent) {
    ev.preventDefault()
    let res: ReturnType<typeof enterHostCode<DemoState>> | null = null
    updateDemo((s) => {
      const r = enterHostCode(s, e, code.trim(), Date.now())
      res = r
      return r.ok ? r.state : s
    })
    const r = res as ReturnType<typeof enterHostCode<DemoState>> | null
    if (r?.ok) {
      setCodeMsg(null)
      setCode('')
      // Same words as check-in: "added · locks in at 10 min" before the 10 minutes, "locked in" after.
      const lockedNow = (r as { lockedNow?: number }).lockedNow ?? 0
      const nowLocked = isLocked(r.state.checkins[e.id])
      if (lockedNow > 0) celebrate(r.got, t('Points locked in!'))
      else if (r.got > 0) celebrate(r.got, t('locked in'))
      else if (nowLocked) celebrate(0, t('Daily max reached'))
      else celebrate(rules.hostCodeBonus, t('added · locks in at {n} min', { n: rules.lockInMinutes }))
    } else setCodeMsg(r?.reason ?? t('Try again.'))
  }

  return (
    <div className="stay">
      <div className="stay-head">
        <span className="ok-badge"><Icon name="check" size={22} /></span>
        <div>
          <h2>{active ? t('You’re checked in!') : t('Check-in complete')}</h2>
          <p className="muted">{e.title} · {place.name}</p>
        </div>
      </div>
      {active && isComeback(demo.ledger.filter((l) => l.kind === 'base').map((l) => l.at), c.at) && (
        <p className="welcome-back" role="status"><Icon name="wave" size={16} /> {t('Welcome back! Good to see you.')}</p>
      )}

      {!locked && active && (
        <div className="lock-card" role="status">
          <Icon name="clock" size={24} />
          <div>
            <strong>{t('Stay {n} min to lock in your points', { n: rules.lockInMinutes })}</strong>
            <span><b className="mono">{fmt(lockLeft * 60)}</b> {t('to go · +{n} waiting', { n: pendingPoints(c) })}</span>
          </div>
        </div>
      )}
      {!locked && !active && (
        <p className="cap-note">{t('You checked out before {n} minutes, so no points this time. Stay a bit longer next time!', { n: rules.lockInMinutes })}</p>
      )}

      <div className="stay-meter">
        <div className="segs" aria-label={t('Stay bonus {n} of {max} points', { n: c.stay, max: rules.maxStayBonus })}>
          {Array.from({ length: rules.maxStayBonus / rules.bonusPer15Min }, (_, i) => (
            <span key={i} className={i < c.stay / rules.bonusPer15Min ? 'on' : ''} />
          ))}
        </div>
        <div className="stay-row">
          <span><strong>{t('{n} min', { n: Math.floor(mins) })}</strong> {t('stayed')}</span>
          <span>{t('Stay bonus')} <strong>+{c.stay}</strong> / +{rules.maxStayBonus}</span>
        </div>
        <p className="muted small">
          {!active ? (c.endReason === 'ended' || now >= endOf(c, e) ? t('Your stay bonus is final.') : maxed ? t('Max stay bonus reached. Nice!') : t('Check in again while it’s on to keep earning stay bonus.')) : maxed ? t('Max stay bonus reached. Nice!') : t('Next +{n} in {time}', { n: rules.bonusPer15Min, time: fmt(nextIn) })}
        </p>
        {active && !maxed && (
          <button className="btn demo-btn" onClick={() => {
            settleOne(e, (s) => ({ ...s, checkins: { ...s.checkins, [e.id]: { ...s.checkins[e.id], extraMin: s.checkins[e.id].extraMin + 15 } } }))
            if (capped) celebrate(0, t('Daily max reached'))
          }}>
            {t('Demo: skip ahead 15 min')}
          </button>
        )}
      </div>

      {active && !c.code && (
        <form className="code-box" onSubmit={submitCode}>
          <label htmlFor={codeId}><strong>{t('Host here?')}</strong> {t('Ask for the code on their screen for +{n}. (Optional)', { n: rules.hostCodeBonus })}</label>
          <div className="code-row">
            <input id={codeId} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" value={code}
              onChange={(ev) => setCode(ev.target.value.replace(/\D/g, ''))} />
            <button className="btn primary" disabled={code.length !== 4}>{t('Add')}</button>
          </div>
          {codeMsg && <p className="err">{codeMsg}</p>}
          <button type="button" className="linkish" onClick={() => setPeek(!peek)}>
            {peek ? t('Hide') : t('Demo helper: peek at the host’s screen')}
          </button>
          {peek && (
            <div className="peek">
              <span className="muted small">{t('Host screen shows')}</span>
              <strong>{hostCodeFor(e.id, currentMinute(now))}</strong>
              <span className="muted small">{t('changes in {n}s', { n: secsLeftOnCode })}</span>
            </div>
          )}
        </form>
      )}

      <ul className="receipt">
        <li><span>{t('Check-in')}</span><strong>{pts('base')}</strong></li>
        <li><span>{t('Stay bonus')}</span><strong>+{got('stay')}</strong></li>
        <li><span>{t('Host code')}</span><strong>{c.code ? pts('code') : '—'}</strong></li>
        {(got('follow') > 0 || waiting('follow')) && <li><span>{t('Follow-through bonus')} <small className="muted">{t('(you said you’d come)')}</small></span><strong>{pts('follow')}</strong></li>}
        <li className="tot"><span>{t('Earned here')}</span><strong>{t('{n} pts', { n: total })}{!locked && active ? t(' (+{n} waiting)', { n: pendingPoints(c) }) : ''}</strong></li>
      </ul>
      {capped && <p className="cap-note">{t('You hit today’s max of {n} pts. Come back tomorrow for more!', { n: rules.dailyMax })}</p>}

      {e.prize && (
        <p className="muted small"><Icon name="gift" size={14} /> {t('{item} for everyone here: grab yours from the host.', { item: cap(t(e.prize.item)) })}</p>
      )}

      <p className="muted small auto-note">
        {active
          ? t('You’ll be checked out automatically when the event ends. Checking out yourself is optional.')
          : c.endReason === 'ended' ? t('Checked out automatically when the event ended.')
          : t('You checked out.')}
      </p>
      {active && (
        <button className="btn demo-btn" onClick={() => endCheckIn(e, 'ended', events)}>{t('Demo: pretend the event just ended')}</button>
      )}

      <div className="row stay-actions">
        {active && (
          <button className="btn ghost" onClick={() => endCheckIn(e, 'manual', events)}>{t('Check out')}</button>
        )}
        {onClose && <button className="btn primary" onClick={onClose}>{t('Done')}</button>}
      </div>
    </div>
  )
}
