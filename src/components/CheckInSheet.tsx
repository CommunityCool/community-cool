import { photoSettings } from '../data/family'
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
import { prizesLeft } from '../eventExtras'
import { endCheckIn, settleOne } from '../checkout'
import { useEvents } from '../useEvents'

type Phase =
  | { kind: 'primer' }
  | { kind: 'locating' }
  | { kind: 'code'; why: string } // location off or skipped: the host code confirms you're there
  | { kind: 'error'; msg: string }
  | { kind: 'in' }

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

type Result = ReturnType<typeof checkIn<DemoState>>

// Apply a check-in. Points (and any first-arrival prize) lock in after rules.lockInMinutes.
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
  if (isLocked(r.state.checkins[id])) celebrate(r.got, r.got > 0 ? 'Host code · locked in' : 'Your points are still locked in', 'Checked in!')
  else celebrate(0, `Stay ${rules.lockInMinutes} min to lock in your points`, 'Checked in!')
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
            if (!cancelled) setPhase({ kind: 'error', msg: `You’re ${friendlyDistance(d)} from ${place.name}. Check-in only works at the event (within about ${Math.round(rules.checkInRadiusMeters * 3.281)} ft).` })
            return
          }
          gps = true
        } catch (err) {
          if (cancelled) return
          const denied = err instanceof LocationError && err.kind === 'denied'
          setPhase({ kind: 'code', why: denied ? 'Location is off for Community Cool. No problem: use the host’s code instead.' : 'We couldn’t find your location. Use the host’s code instead.' })
          return
        }
      } else {
        await new Promise((r) => setTimeout(r, 900)) // short "checking…" moment for the demo
      }
      if (cancelled) return
      const r = finishCheckIn(e.id, (s) => checkIn(s, e, Date.now(), { going: s.going.includes(e.id) }),
        gps ? (s) => ({ ...s, checkins: { ...s.checkins, [e.id]: { ...s.checkins[e.id], gps: true } } }) : undefined)
      if (!r || !r.ok) return setPhase({ kind: 'error', msg: r && !r.ok ? r.reason : 'Something went wrong.' })
      setPhase({ kind: 'in' })
    }
    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.kind])

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={`Check in: ${e.title}`} onClick={onClose}>
      <div className="sheet ci-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        {phase.kind === 'primer' && (
          <div className="ci-primer">
            <div className="radar"><Icon name="pin" size={34} /></div>
            <h2>We only check your location when you tap Check in</h2>
            <ul className="primer-list">
              <li><Icon name="check" size={18} /> Just once, to see you’re at {place.name}</li>
              <li><Icon name="check" size={18} /> Never tracked in the background, never shared with other teens</li>
              <li><Icon name="check" size={18} /> Your phone will ask next. You can say no and use the host’s code instead</li>
            </ul>
            {demo.locationMode === 'pretend' && <p className="demo-note">Demo: Pretend mode is on, so no real location is used</p>}
            <button className="btn primary big wide" onClick={() => { updateDemo((s) => ({ ...s, locationPrimed: true })); setPhase({ kind: 'locating' }) }}>
              OK, check my location
            </button>
            <button className="btn ghost wide" onClick={() => setPhase({ kind: 'code', why: 'No location needed: the host’s code shows you’re here.' })}>
              Use the host’s code instead
            </button>
          </div>
        )}
        {phase.kind === 'locating' && (
          <div className="ci-locating">
            <div className="radar"><Icon name="pin" size={34} /></div>
            <h2>{demo.locationMode === 'gps' ? 'Checking your location…' : 'Checking in…'}</h2>
            <p className="muted">{place.name}</p>
            {demo.locationMode === 'pretend' && <p className="demo-note">Demo: pretending you’re at the event</p>}
          </div>
        )}
        {phase.kind === 'code' && <CodeCheckIn e={e} why={phase.why} going={going} onDone={() => setPhase({ kind: 'in' })} />}
        {phase.kind === 'error' && (
          <div className="ci-error">
            <h2>Can’t check in yet</h2>
            <p>{phase.msg}</p>
            <button className="btn ghost wide" onClick={onClose}>OK</button>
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
    else setMsg(r && !r.ok ? r.reason : 'Try again.')
  }
  return (
    <form className="ci-code" onSubmit={submit}>
      <h2>Check in with the host’s code</h2>
      <p className="muted">{why}</p>
      <label htmlFor={codeId}>Ask the host for the 4-digit code on their screen.</label>
      <div className="code-row">
        <input id={codeId} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" value={code}
          onChange={(ev) => setCode(ev.target.value.replace(/\D/g, ''))} />
        <button className="btn primary" disabled={code.length !== 4}>Check in</button>
      </div>
      {msg && <p className="err">{msg}</p>}
      <button type="button" className="linkish" onClick={() => setPeek(!peek)}>{peek ? 'Hide' : 'Demo helper: peek at the host’s screen'}</button>
      {peek && (
        <div className="peek">
          <span className="muted small">Host screen shows</span>
          <strong>{hostCodeFor(e.id, currentMinute(now))}</strong>
          <span className="muted small">changes in {60 - Math.floor((now / 1000) % 60)}s</span>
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
  const reward = demo.eventRewards.find((r) => r.eventId === e.id)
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
  const pts = (k: string) => (waiting(k) ? `+${(c.pending ?? []).filter((p) => p.kind === k).reduce((t, p) => t + p.asked, 0)} · locks in at ${rules.lockInMinutes} min` : `+${got(k)}`)
  const prizeWaiting = !!e.firstPrize && (prizesLeft(e.firstPrize, demo.eventRewards, e.id) ?? 0) > 0
  const capped = earnedToday(demo, now) >= rules.dailyMax
  const secsLeftOnCode = 60 - Math.floor((now / 1000) % 60)
  // The parent's photo setting, shown on the check-in so the host can see it (never the name)
  const photoBadge = photoSettings.find((o) => o.id === demo.photoSettings.jordan)?.badge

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
      if (lockedNow > 0) celebrate(r.got, 'Points locked in!')
      else if (r.got > 0) celebrate(r.got, 'locked in')
      else if (nowLocked) celebrate(0, 'Daily max reached')
      else celebrate(rules.hostCodeBonus, `added · locks in at ${rules.lockInMinutes} min`)
    } else setCodeMsg(r?.reason ?? 'Try again.')
  }

  return (
    <div className="stay">
      <div className="stay-head">
        <span className="ok-badge"><Icon name="check" size={22} /></span>
        <div>
          <h2>{active ? 'You’re checked in!' : 'Check-in complete'}</h2>
          <p className="muted">{e.title} · {place.name}</p>
          {photoBadge && <span className="photo-badge"><Icon name="image" size={14} /> {photoBadge}</span>}
        </div>
      </div>

      {!locked && active && (
        <div className="lock-card" role="status">
          <Icon name="clock" size={24} />
          <div>
            <strong>Stay {rules.lockInMinutes} min to lock in your points</strong>
            <span><b className="mono">{fmt(lockLeft * 60)}</b> to go · +{pendingPoints(c)} waiting{prizeWaiting ? ' · plus your prize code' : ''}</span>
          </div>
        </div>
      )}
      {!locked && !active && (
        <p className="cap-note">You checked out before {rules.lockInMinutes} minutes, so no points this time. Stay a bit longer next time!</p>
      )}

      <div className="stay-meter">
        <div className="segs" aria-label={`Stay bonus ${c.stay} of ${rules.maxStayBonus} points`}>
          {Array.from({ length: rules.maxStayBonus / rules.bonusPer15Min }, (_, i) => (
            <span key={i} className={i < c.stay / rules.bonusPer15Min ? 'on' : ''} />
          ))}
        </div>
        <div className="stay-row">
          <span><strong>{Math.floor(mins)} min</strong> stayed</span>
          <span>Stay bonus <strong>+{c.stay}</strong> / +{rules.maxStayBonus}</span>
        </div>
        <p className="muted small">
          {!active ? (c.endReason === 'ended' || now >= endOf(c, e) ? 'Your stay bonus is final.' : maxed ? 'Max stay bonus reached. Nice!' : 'Check in again while it’s on to keep earning stay bonus.') : maxed ? 'Max stay bonus reached. Nice!' : `Next +${rules.bonusPer15Min} in ${fmt(nextIn)}`}
        </p>
        {active && !maxed && (
          <button className="btn demo-btn" onClick={() => {
            settleOne(e, (s) => ({ ...s, checkins: { ...s.checkins, [e.id]: { ...s.checkins[e.id], extraMin: s.checkins[e.id].extraMin + 15 } } }))
            if (capped) celebrate(0, 'Daily max reached')
          }}>
            Demo: skip ahead 15 min
          </button>
        )}
      </div>

      {active && !c.code && (
        <form className="code-box" onSubmit={submitCode}>
          <label htmlFor={codeId}><strong>Host here?</strong> Ask for the code on their screen for +{rules.hostCodeBonus}. (Optional)</label>
          <div className="code-row">
            <input id={codeId} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" value={code}
              onChange={(ev) => setCode(ev.target.value.replace(/\D/g, ''))} />
            <button className="btn primary" disabled={code.length !== 4}>Add</button>
          </div>
          {codeMsg && <p className="err">{codeMsg}</p>}
          <button type="button" className="linkish" onClick={() => setPeek(!peek)}>
            {peek ? 'Hide' : 'Demo helper: peek at the host’s screen'}
          </button>
          {peek && (
            <div className="peek">
              <span className="muted small">Host screen shows</span>
              <strong>{hostCodeFor(e.id, currentMinute(now))}</strong>
              <span className="muted small">changes in {secsLeftOnCode}s</span>
            </div>
          )}
        </form>
      )}

      <ul className="receipt">
        <li><span>Check-in</span><strong>{pts('base')}</strong></li>
        <li><span>Stay bonus</span><strong>+{got('stay')}</strong></li>
        <li><span>Host code</span><strong>{c.code ? pts('code') : '—'}</strong></li>
        {(got('follow') > 0 || waiting('follow')) && <li><span>Follow-through bonus <small className="muted">(you said you’d come)</small></span><strong>{pts('follow')}</strong></li>}
        <li className="tot"><span>Earned here</span><strong>{total} pts{!locked && active ? ` (+${pendingPoints(c)} waiting)` : ''}</strong></li>
      </ul>
      {capped && <p className="cap-note">You hit today’s max of {rules.dailyMax} pts. Come back tomorrow for more!</p>}

      {reward && (
        <div className="reward-card">
          <Icon name="gift" size={26} />
          <div>
            <strong>You’re #{reward.place}! The first {e.firstPrize!.count} get a {reward.prize}.</strong>
            <span>Show this code to the host: <b className="mono">{reward.code}</b></span>
          </div>
        </div>
      )}
      {!reward && e.firstPrize && prizesLeft(e.firstPrize, demo.eventRewards, e.id) === 0 && (
        <p className="muted small">All {e.firstPrize.count} {e.firstPrize.prize}s for the first arrivals were given out.</p>
      )}

      <p className="muted small auto-note">
        {active
          ? 'You’ll be checked out automatically when the event ends. Checking out yourself is optional.'
          : c.endReason === 'ended' ? 'Checked out automatically when the event ended.'
          : 'You checked out.'}
      </p>
      {active && (
        <button className="btn demo-btn" onClick={() => endCheckIn(e, 'ended', events)}>Demo: pretend the event just ended</button>
      )}

      <div className="row stay-actions">
        {active && (
          <button className="btn ghost" onClick={() => endCheckIn(e, 'manual', events)}>Check out</button>
        )}
        {onClose && <button className="btn primary" onClick={onClose}>Done</button>}
      </div>
    </div>
  )
}
