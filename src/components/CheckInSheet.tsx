import { photoSettings } from '../data/family'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { rules } from '../rules'
import { placeById } from '../data/places'
import { distanceMeters, friendlyDistance, getPosition } from '../geo'
import { checkIn, checkOut, currentMinute, earnedToday, enterHostCode, hostCodeFor, isActive, skipAhead, stayMinutes } from '../points'
import { updateDemo, useDemo, type DemoState } from '../demoState'
import type { DemoEvent } from '../events'
import { celebrate } from '../celebrate'
import { useNow } from '../useNow'
import { Icon } from './Icon'

type Phase = { kind: 'locating' } | { kind: 'error'; msg: string } | { kind: 'in' }

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

export function CheckInSheet({ event: e, onClose }: { event: DemoEvent; onClose: () => void }) {
  const demo = useDemo()
  const already = !!demo.checkins[e.id]
  const [phase, setPhase] = useState<Phase>(already ? { kind: 'in' } : { kind: 'locating' })
  const place = placeById[e.placeId]

  // Step 1: confirm the teen is at the event, then check in.
  useEffect(() => {
    if (already) return
    let cancelled = false
    async function run() {
      let gps = false
      if (demo.locationMode === 'gps') {
        try {
          const pos = await getPosition()
          const d = distanceMeters(pos, place)
          if (d > rules.checkInRadiusMeters + Math.min(pos.accuracy, 100)) {
            throw new Error(`You’re ${friendlyDistance(d)} from ${place.name}. Check-in only works at the event (within about ${Math.round(rules.checkInRadiusMeters * 3.281)} ft).`)
          }
          gps = true
        } catch (err) {
          if (!cancelled) setPhase({ kind: 'error', msg: (err as Error).message })
          return
        }
      } else {
        await new Promise((r) => setTimeout(r, 900)) // short "checking…" moment for the demo
      }
      if (cancelled) return
      let result: ReturnType<typeof checkIn<DemoState>> | null = null
      updateDemo((s) => {
        const r = checkIn(s, e, Date.now())
        result = r
        if (!r.ok) return s
        return gps ? { ...r.state, checkins: { ...r.state.checkins, [e.id]: { ...r.state.checkins[e.id], gps: true } } } : r.state
      })
      const r = result as ReturnType<typeof checkIn<DemoState>> | null
      if (!r || !r.ok) return setPhase({ kind: 'error', msg: r?.reason ?? 'Something went wrong.' })
      setPhase({ kind: 'in' })
      celebrate(r.got, r.got < rules.basePoints ? 'Daily max reached' : 'Checked in!')
    }
    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={`Check in: ${e.title}`} onClick={onClose}>
      <div className="sheet ci-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        {phase.kind === 'locating' && (
          <div className="ci-locating">
            <div className="radar"><Icon name="pin" size={34} /></div>
            <h2>{demo.locationMode === 'gps' ? 'Checking your location…' : 'Checking in…'}</h2>
            <p className="muted">{place.name}</p>
            {demo.locationMode === 'pretend' && <p className="demo-note">Demo: pretending you’re at the event</p>}
          </div>
        )}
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

export function ActiveStay({ e, onClose }: { e: DemoEvent; onClose?: () => void }) {
  const demo = useDemo()
  const now = useNow(1000)
  const [code, setCode] = useState('')
  const [codeMsg, setCodeMsg] = useState<string | null>(null)
  const [peek, setPeek] = useState(false)
  const codeId = useId()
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
      celebrate(r.got, 'Host code bonus')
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
          {!active ? 'Your stay bonus is final.' : maxed ? 'Max stay bonus reached. Nice!' : `Next +${rules.bonusPer15Min} in ${fmt(nextIn)}`}
          {c.gps && active ? ' · GPS on: stay near the event to keep earning.' : ''}
        </p>
        {active && !maxed && (
          <button className="btn demo-btn" onClick={() => {
            let g = 0
            updateDemo((s) => { const [n, got] = skipAhead(s, e, Date.now()); g = got; return n })
            if (g > 0) celebrate(g, 'Stay bonus')
            else if (capped) celebrate(0, 'Daily max reached')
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
        <li><span>Check-in</span><strong>+{got('base')}</strong></li>
        <li><span>Stay bonus</span><strong>+{got('stay')}</strong></li>
        <li><span>Host code</span><strong>{c.code ? `+${got('code')}` : '—'}</strong></li>
        <li className="tot"><span>Earned here</span><strong>{total} pts</strong></li>
      </ul>
      {capped && <p className="cap-note">You hit today’s max of {rules.dailyMax} pts. Come back tomorrow for more!</p>}

      <div className="row stay-actions">
        {active && (
          <button className="btn ghost" onClick={() => updateDemo((s) => checkOut(s, e, Date.now())[0])}>Check out</button>
        )}
        {onClose && <button className="btn primary" onClick={onClose}>Done</button>}
      </div>
    </div>
  )
}
