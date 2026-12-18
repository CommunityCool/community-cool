import { useState } from 'react'
import { updateDemo, useDemo } from '../demoState'
import { useEvents } from '../useEvents'
import {
  allMonths, change, exact, initials, lastsAbout, monthsSinceJoined, monthStats, prizeLeft, prizeWhere, setAside, showStat, SPONSOR,
  trendStats, under5, type ShopPrize, type TrendKey,
} from '../sponsor'
import { goingCount } from '../counts'
import { markUsed } from '../store'
import { fmt, fmtDay, wall } from '../tz'
import { useBackStep } from '../useBackStep'
import { Icon } from '../components/Icon'

// Sponsor view (owner, Dec 17–18 2026): the made-up shop "Prairie Scoops", two tabs: Stats and My shop.
// Totals only, never kid names or photos; any count of kids under 5 shows as "Under 5".
const monthName = (d: Date) => fmt(d, { month: 'long', year: 'numeric' })

// ---------- Stats ----------
export function SponsorStats() {
  const demo = useDemo()
  const events = useEvents()
  const now = new Date()
  const [offset, setOffset] = useState(0)
  const [allTime, setAllTime] = useState(false)
  const s = monthStats(offset, now, demo.sponsorScans)
  const thisMonth = monthStats(0, now, demo.sponsorScans)
  const pct = change(s, now)
  const upcoming = events.filter((e) => e.prize?.sponsor === SPONSOR && e.start > now).length
  const eventPrize = demo.shopPrizes.find((p) => p.use === 'events')
  const reach = [
    { id: 'elementary', label: 'Elementary', share: s.reach.elementary },
    { id: 'middle', label: 'Middle', share: s.reach.middle },
    { id: 'high', label: 'High', share: s.reach.high },
  ]
  const pcts = reach.map((r) => Math.round(r.share * 100))
  pcts[2] = 100 - pcts[0] - pcts[1] // whole percents that add up to 100

  return (
    <div className="sponsor-view">
      <section className="sp-head">
        <span className="sp-logo" aria-hidden="true">{initials(demo.sponsorShop.name)}</span>
        <div><strong>{demo.sponsorShop.name}</strong><span className="muted small">Ice cream shop · sample sponsor</span></div>
      </section>

      <div className="sp-month-row">
        <div className="sp-month" role="group" aria-label="Month">
          <button className="icon-btn" aria-label="Earlier month" disabled={offset >= monthsSinceJoined(now)} onClick={() => setOffset(offset + 1)}><Icon name="back" size={18} /></button>
          <strong>{monthName(s.month)}{s.partial ? ' (so far)' : ''}</strong>
          <button className="icon-btn flip" aria-label="Later month" disabled={offset === 0} onClick={() => setOffset(offset - 1)}><Icon name="back" size={18} /></button>
        </div>
        <button className="btn sm ghost sp-all" onClick={() => setAllTime(true)}><Icon name="chart" size={16} /> All time</button>
      </div>

      <div className="sp-grid">
        <div className="sp-stat"><strong>{under5(s.kids)}</strong><span>kids reached</span>
          <small className={pct >= 0 ? 'up' : 'down'}>{pct >= 0 ? '+' : ''}{pct}% vs last month</small></div>
        <div className="sp-stat"><strong>{under5(s.cameIn)}</strong><span>kids came into your shop</span>
          <small>{under5(s.withParent)} with a parent</small></div>
        <div className="sp-stat"><strong>{exact(s.freeItems)}</strong><span>free items given</span>
          <small>about {exact(s.freeItems / Math.max(1, s.events))} per event</small></div>
        <div className="sp-stat"><strong>{exact(s.events)}</strong><span>events sponsored</span>
          <small>{offset === 0 ? `${exact(upcoming)} upcoming` : '\u00a0'}</small></div>
      </div>

      <p className="sp-line"><Icon name="star" size={16} /> Your logo was seen <strong>{exact(s.logoViews)}</strong> times by kids and parents.</p>
      <div className="sp-reach">
        <span className="sp-label">Who you reached</span>
        <div className="sp-split" role="img" aria-label={reach.map((r, i) => `${r.label} ${pcts[i]}%`).join(', ')}>
          {reach.map((r, i) => <span key={r.id} className={'sp-seg ' + r.id} style={{ width: `${pcts[i]}%` }} />)}
        </div>
        <p className="sp-legend">{reach.map((r, i) => <span key={r.id}><i className={'sp-dot ' + r.id} />{r.label} {pcts[i]}%</span>)}</p>
      </div>

      {eventPrize && (
        <section className="sp-stock">
          <div><strong>{exact(eventPrize.left)}</strong> {eventPrize.name.toLowerCase()}s left<small className="muted"> · {lastsAbout(eventPrize.left, thisMonth.cameIn, wall(now).d)}</small></div>
        </section>
      )}

      <p className="sp-foot muted small"><Icon name="lock" size={14} /> Totals only · no kid names or photos</p>
      {allTime && <AllTime onClose={() => setAllTime(false)} />}
    </div>
  )
}

// ---------- All time: one line graph, month by month since the sponsor joined ----------
function AllTime({ onClose }: { onClose: () => void }) {
  const demo = useDemo()
  const back = useBackStep(onClose)
  const now = new Date()
  const months = allMonths(now, demo.sponsorScans)
  const [k, setK] = useState<TrendKey>('kids')
  const [pick, setPick] = useState(months.length - 1)
  const stat = trendStats.find((t) => t.id === k)!
  const vals = months.map((m) => m[k])
  const total = vals.reduce((a, b) => a + b, 0)
  // chart geometry (viewBox units)
  const W = 340, H = 150, L = 18, R = 18, T = 18, B = 26
  const max = Math.max(...vals) * 1.12 || 1
  const x = (i: number) => L + (months.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (months.length - 1))
  const y = (v: number) => T + (H - T - B) * (1 - v / max)
  const last = months.length - 1
  const partial = months[last]?.partial
  const solid = months.slice(0, partial ? last : last + 1).map((_, i) => `${i ? 'L' : 'M'}${x(i)},${y(vals[i])}`).join(' ')
  const short = (d: Date) => fmt(d, { month: 'short' })
  const sel = months[pick]

  return (
    <div className="event-page history sp-alltime" role="dialog" aria-modal="true" aria-label="All time">
      <div className="hist-top">
        <button className="back static" onClick={back} aria-label="Back"><Icon name="back" /></button>
        <h1>All time</h1>
      </div>
      <div className="chips sp-switch" role="radiogroup" aria-label="Stat">
        {trendStats.map((t) => (
          <button key={t.id} role="radio" aria-checked={k === t.id} className={'chip' + (k === t.id ? ' on' : '')} onClick={() => setK(t.id)}>{t.label}</button>
        ))}
      </div>
      <div className="sp-total">
        <strong>{showStat(k, total)}</strong>
        <span>{stat.label.toLowerCase()} since {monthName(months[0].month)}{k === 'visits' ? ' (repeat visits count)' : stat.kidCount ? ' (months added up)' : ''}</span>
      </div>
      <figure className="sp-chart">
        <p className="sp-readout" aria-live="polite"><b>{monthName(sel.month)}{sel.partial ? ' so far' : ''}</b> · {showStat(k, sel[k])}</p>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${stat.label} by month`}>
          {[0.5, 1].map((f) => <line key={f} className="sp-grid-line" x1={L} x2={W - R} y1={y(max * f / 1.12)} y2={y(max * f / 1.12)} />)}
          <line className="sp-base" x1={L} x2={W - R} y1={y(0)} y2={y(0)} />
          <path className="sp-line-path" d={solid} />
          {partial && last > 0 && <path className="sp-line-path so-far" d={`M${x(last - 1)},${y(vals[last - 1])} L${x(last)},${y(vals[last])}`} />}
          {months.map((m, i) => (
            <g key={i}>
              <circle className={'sp-pt' + (m.partial ? ' so-far' : '') + (i === pick ? ' on' : '')} cx={x(i)} cy={y(vals[i])} r={i === pick ? 5.5 : 4} />
              <text className="sp-x" x={x(i)} y={H - 10} textAnchor="middle">{short(m.month)}</text>
              {m.partial && <text className="sp-x so-far" x={x(i)} y={H - 1} textAnchor="middle">so far</text>}
              <rect className="sp-hit" x={x(i) - 22} y={0} width={44} height={H} onClick={() => setPick(i)} onMouseEnter={() => setPick(i)} />
            </g>
          ))}
        </svg>
      </figure>
      <details className="sp-table">
        <summary>See the numbers</summary>
        <table>
          <thead><tr><th>Month</th><th>{stat.label}</th></tr></thead>
          <tbody>{months.map((m, i) => <tr key={i}><td>{monthName(m.month)}{m.partial ? ' (so far)' : ''}</td><td>{showStat(k, m[k])}</td></tr>)}</tbody>
        </table>
      </details>
      <p className="sp-foot muted small"><Icon name="lock" size={14} /> Totals only · no kid names or photos · any count of kids under 5 shows as “Under 5”</p>
    </div>
  )
}

// ---------- My shop ----------
type Sheet = null | 'shop' | 'scan' | 'add' | { edit: ShopPrize }
export function MyShop() {
  const demo = useDemo()
  const events = useEvents()
  const now = new Date()
  const [sheet, setSheet] = useState<Sheet>(null)
  const shop = demo.sponsorShop
  const redeemed = demo.redemptions.filter((r) => r.prizeId === 'scoop').length
  const upcoming = events.filter((e) => e.prize?.sponsor === SPONSOR && e.start > now).sort((a, b) => +a.start - +b.start)

  return (
    <div className="sponsor-view my-shop">
      <section className="shop-card">
        <span className="sp-logo" aria-hidden="true">{initials(shop.name)}</span>
        <div className="shop-info">
          <strong>{shop.name}</strong>
          <span>{shop.address}</span>
          <span>{shop.hours}</span>
        </div>
        <button className="linkish" onClick={() => setSheet('shop')}>Edit</button>
        <p className="muted small shop-note">Kids see this on your prizes, so they know where and when to pick up.</p>
      </section>

      <button className="btn primary big wide" onClick={() => setSheet('scan')}><Icon name="scan" size={22} /> Scan a prize code</button>

      <section className="shop-list">
        <h2 className="me-h2">Prizes you offer</h2>
        <ul>
          {demo.shopPrizes.map((p) => (
            <li key={p.id} className="shop-row">
              <span><strong>{p.name}</strong><small>{prizeWhere(p)} · {exact(prizeLeft(p, redeemed))} left</small></span>
              <button className="linkish" onClick={() => setSheet({ edit: p })}>Edit</button>
            </li>
          ))}
          <li><button className="shop-row add" onClick={() => setSheet('add')}><Icon name="add" size={18} /> Add a prize</button></li>
        </ul>
      </section>

      <section className="shop-list">
        <h2 className="me-h2">Events you’re sponsoring</h2>
        {upcoming.length === 0 ? <p className="muted small">None coming up.</p> : (
          <ul>
            {upcoming.map((e) => (
              <li key={e.id} className="shop-row">
                <span><strong>{e.title}</strong><small>{fmtDay(e.start)} · {setAside(e.prize!.item, e.prize!.count)} · {under5(goingCount(e, demo))} going</small></span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="sp-foot muted small"><Icon name="lock" size={14} /> Totals only · no kid names or photos</p>

      {sheet === 'scan' && <ScanSheet onClose={() => setSheet(null)} />}
      {sheet === 'shop' && <ShopSheet onClose={() => setSheet(null)} />}
      {sheet === 'add' && <PrizeSheet onClose={() => setSheet(null)} />}
      {sheet && typeof sheet === 'object' && <PrizeSheet prize={sheet.edit} redeemed={redeemed} onClose={() => setSheet(null)} />}
    </div>
  )
}

function SheetWrap({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={label} onClick={onClose}>
      <div className="sheet sp-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        {children}
      </div>
    </div>
  )
}

// Scanning (simulated): the teen's Kids' sundae coupon if they have one ready, otherwise a sample event-prize code.
function ScanSheet({ onClose }: { onClose: () => void }) {
  const demo = useDemo()
  const [done, setDone] = useState<null | { title: string; code: string }>(null)
  function scan() {
    const r = demo.redemptions.find((x) => x.prizeId === 'scoop' && x.status === 'ready')
    const eventPrize = demo.shopPrizes.find((p) => p.use === 'events')
    updateDemo((d) => r
      ? { ...markUsed(d, r.id, Date.now()), sponsorScans: d.sponsorScans + 1 }
      : { ...d, sponsorScans: d.sponsorScans + 1, shopPrizes: d.shopPrizes.map((p) => (p.id === eventPrize?.id ? { ...p, left: Math.max(0, p.left - 1) } : p)) })
    setDone(r ? { title: demo.shopPrizes.find((p) => p.id === 'scoop')?.name ?? 'Kids’ sundae', code: r.code } : { title: eventPrize?.name ?? 'Free single scoop', code: 'SCP-4821' })
  }
  return (
    <SheetWrap label="Scan a prize code" onClose={onClose}>
      {!done ? (<>
        <h2>Scan a prize code</h2>
        <div className="sp-viewfinder"><Icon name="qr" size={56} /><span>Point at the kid’s prize code</span></div>
        <p className="muted small">Demo: the real app checks each code with the server, once only.</p>
        <button className="btn primary wide" onClick={scan}>Demo: scan a sample code</button>
      </>) : (<>
        <span className="ok-badge big"><Icon name="check" size={40} /></span>
        <h2>Valid · {done.title}</h2>
        <p className="muted">Code <b className="mono">{done.code}</b> is now used. Hand over the prize.</p>
        <button className="btn primary wide" onClick={onClose}>Done</button>
      </>)}
    </SheetWrap>
  )
}

function ShopSheet({ onClose }: { onClose: () => void }) {
  const demo = useDemo()
  const [f, setF] = useState(demo.sponsorShop)
  const ok = f.name.trim().length > 1 && f.address.trim().length > 3 && f.hours.trim().length > 3
  const field = (k: keyof typeof f, label: string) => (
    <label className="field"><span>{label}</span><input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
  )
  return (
    <SheetWrap label="Edit your shop" onClose={onClose}>
      <h2>Your shop</h2>
      {field('name', 'Name')}
      {field('address', 'Address')}
      {field('hours', 'Hours')}
      <button className="btn primary wide" disabled={!ok} onClick={() => { updateDemo((d) => ({ ...d, sponsorShop: { name: f.name.trim(), address: f.address.trim(), hours: f.hours.trim() } })); onClose() }}>Save</button>
    </SheetWrap>
  )
}

// Edit a prize (how many are left, the old "Add prize stock"), or add a new one.
function PrizeSheet({ prize, redeemed = 0, onClose }: { prize?: ShopPrize; redeemed?: number; onClose: () => void }) {
  const [name, setName] = useState(prize?.name ?? '')
  const [use, setUse] = useState<ShopPrize['use']>(prize?.use ?? 'events')
  const [points, setPoints] = useState(String(prize?.points ?? 300))
  const [left, setLeft] = useState(prize ? prizeLeft(prize, redeemed) : 20)
  const ok = name.trim().length > 1 && left >= 0 && (use === 'events' || Number(points) > 0)
  function save() {
    const p: ShopPrize = { id: prize?.id ?? `prize-${Date.now()}`, name: name.trim(), use, left: left + (prize && use === 'store' ? redeemed : 0), ...(use === 'store' ? { points: Number(points) } : {}) }
    updateDemo((d) => ({ ...d, shopPrizes: prize ? d.shopPrizes.map((x) => (x.id === p.id ? p : x)) : [...d.shopPrizes, p] }))
    onClose()
  }
  return (
    <SheetWrap label={prize ? `Edit ${prize.name}` : 'Add a prize'} onClose={onClose}>
      <h2>{prize ? prize.name : 'Add a prize'}</h2>
      {!prize && (<>
        <label className="field"><span>What’s the prize?</span><input value={name} placeholder="e.g. Free waffle cone" onChange={(e) => setName(e.target.value)} /></label>
        <div className="seg" role="radiogroup" aria-label="Where it’s used">
          <button role="radio" aria-checked={use === 'events'} className={use === 'events' ? 'on' : ''} onClick={() => setUse('events')}>For events you sponsor</button>
          <button role="radio" aria-checked={use === 'store'} className={use === 'store' ? 'on' : ''} onClick={() => setUse('store')}>In the Store</button>
        </div>
        {use === 'store' && <label className="field"><span>Points</span><input inputMode="numeric" value={points} onChange={(e) => setPoints(e.target.value.replace(/\D/g, ''))} /></label>}
      </>)}
      {prize && <p className="muted small">{prizeWhere(prize)}</p>}
      <div className="stepper" role="group" aria-label="How many left">
        <span>How many left</span>
        <button className="icon-btn" aria-label="One less" onClick={() => setLeft(Math.max(0, left - 1))}>−</button>
        <strong aria-live="polite">{left}</strong>
        <button className="icon-btn" aria-label="One more" onClick={() => setLeft(left + 1)}>+</button>
      </div>
      <div className="row">{[10, 25, 50].map((n) => <button key={n} className="btn ghost sm" onClick={() => setLeft(left + n)}>+{n}</button>)}</div>
      <button className="btn primary wide" disabled={!ok} onClick={save}>Save</button>
    </SheetWrap>
  )
}
