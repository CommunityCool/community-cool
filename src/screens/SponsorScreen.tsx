import { useState } from 'react'
import { updateDemo, useDemo } from '../demoState'
import { useEvents } from '../useEvents'
import { change, lastsAbout, monthStats, SPONSOR, stockLeft, under5 } from '../sponsor'
import { Icon } from '../components/Icon'

// Sponsor view (owner, Dec 17 2026): the made-up shop "Prairie Scoops", one compact screen.
// Totals only, never kid names or photos; numbers under 5 show as "Under 5".
export function SponsorScreen() {
  const demo = useDemo()
  const events = useEvents()
  const now = new Date()
  const [offset, setOffset] = useState(0)
  const [scanning, setScanning] = useState<null | 'ready' | 'done'>(null)
  const [adding, setAdding] = useState(false)
  const s = monthStats(offset, now, demo.sponsorScans)
  const thisMonth = monthStats(0, now, demo.sponsorScans)
  const pct = change(s, now)
  const upcoming = events.filter((e) => e.prize?.sponsor === SPONSOR && e.start > now).length
  const stock = stockLeft(demo.sponsorStockAdded, demo.sponsorScans)
  const month = s.month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const code = demo.redemptions.find((r) => r.prizeId === 'scoop' && r.status === 'ready')?.code ?? 'SCP-4821'

  return (
    <div className="sponsor-view">
      <section className="sp-head">
        <span className="sp-logo" aria-hidden="true">PS</span>
        <div><strong>{SPONSOR}</strong><span className="muted small">Ice cream shop · sample sponsor</span></div>
      </section>

      <div className="sp-month" role="group" aria-label="Month">
        <button className="icon-btn" aria-label="Earlier month" disabled={offset >= 5} onClick={() => setOffset(offset + 1)}><Icon name="back" size={18} /></button>
        <strong>{month}{s.partial ? ' (so far)' : ''}</strong>
        <button className="icon-btn flip" aria-label="Later month" disabled={offset === 0} onClick={() => setOffset(offset - 1)}><Icon name="back" size={18} /></button>
      </div>

      <div className="sp-grid">
        <div className="sp-stat"><strong>{under5(s.kids)}</strong><span>kids reached</span>
          <small className={pct >= 0 ? 'up' : 'down'}>{pct >= 0 ? '+' : ''}{pct}% vs last month</small></div>
        <div className="sp-stat"><strong>{under5(s.cameIn)}</strong><span>came into your shop</span>
          <small>{under5(s.withParent)} with a parent</small></div>
        <div className="sp-stat"><strong>{under5(s.freeItems)}</strong><span>free items given</span>
          <small>about {under5(Math.round(s.freeItems / Math.max(1, s.events)))} per event</small></div>
        <div className="sp-stat"><strong>{under5(s.events)}</strong><span>events sponsored</span>
          <small>{offset === 0 ? `${under5(upcoming)} upcoming` : '\u00a0'}</small></div>
      </div>

      <p className="sp-line"><Icon name="star" size={16} /> Your logo was seen <strong>{under5(s.logoViews)}</strong> times</p>
      <div className="sp-split" aria-label="Middle and high school">
        <span style={{ width: `${Math.round(s.middle * 100)}%` }}>Middle {Math.round(s.middle * 100)}%</span>
        <span>High {100 - Math.round(s.middle * 100)}%</span>
      </div>

      <section className="sp-stock">
        <div><strong>{under5(stock)}</strong> free single scoops left<small className="muted"> · {lastsAbout(stock, thisMonth.cameIn, now.getDate())}</small></div>
        <div className="row">
          <button className="btn primary" onClick={() => setScanning('ready')}><Icon name="scan" size={18} /> Scan prize code</button>
          <button className="btn ghost" onClick={() => setAdding(true)}><Icon name="add" size={18} /> Add prize stock</button>
        </div>
      </section>

      <p className="sp-foot muted small"><Icon name="lock" size={14} /> Totals only · no kid names or photos</p>

      {scanning && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Scan prize code" onClick={() => setScanning(null)}>
          <div className="sheet sp-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            {scanning === 'ready' ? (<>
              <h2>Scan prize code</h2>
              <div className="sp-viewfinder"><Icon name="qr" size={56} /><span>Point at the kid’s prize code</span></div>
              <p className="muted small">Demo: the real app checks each code with the server, once only.</p>
              <button className="btn primary wide" onClick={() => { updateDemo((d) => ({ ...d, sponsorScans: d.sponsorScans + 1 })); setScanning('done') }}>Demo: scan a sample code</button>
            </>) : (<>
              <span className="ok-badge big"><Icon name="check" size={40} /></span>
              <h2>Valid · Free single scoop</h2>
              <p className="muted">Code <b className="mono">{code}</b> is now used. Hand over one scoop, cup or cone.</p>
              <button className="btn primary wide" onClick={() => setScanning(null)}>Done</button>
            </>)}
          </div>
        </div>
      )}
      {adding && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Add prize stock" onClick={() => setAdding(false)}>
          <div className="sheet sp-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            <h2>Add prize stock</h2>
            <p className="muted small">More free single scoops in the Store. Kids can only get what’s in stock.</p>
            <div className="row">
              {[10, 25, 50].map((n) => <button key={n} className="btn ghost" onClick={() => { updateDemo((d) => ({ ...d, sponsorStockAdded: d.sponsorStockAdded + n })); setAdding(false) }}>+{n}</button>)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
