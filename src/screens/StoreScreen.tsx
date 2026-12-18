import { useState } from 'react'
import { prizes, prizeById, providerById, type Prize, type Provider } from '../data/prizes'
import { blocker, left, makeCode, redeem, type Redemption } from '../store'
import { levelFor } from '../points'
import { updateDemo, useDemo, type DemoState } from '../demoState'
import { celebrate } from '../celebrate'
import { PrizeArt } from '../components/PrizeArt'
import { Ticket } from '../components/Ticket'
import { Icon } from '../components/Icon'

const groups: { id: Provider['group'] | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sponsor', label: 'Local sponsors' },
  { id: 'school', label: 'School' },
  { id: 'library', label: 'Library' },
  { id: 'commed', label: 'Community Schools' },
  { id: 'parks', label: 'Parks & Rec' },
]

function PrizeSheet({ prize, onClose, onDone }: { prize: Prize; onClose: () => void; onDone: (r: Redemption) => void }) {
  const demo = useDemo()
  const [confirm, setConfirm] = useState(false)
  const prov = providerById[prize.providerId]
  const why = blocker(demo, prize)
  const n = left(demo, prize)

  function doRedeem() {
    let res: ReturnType<typeof redeem<DemoState>> | null = null
    updateDemo((s) => {
      const r = redeem(s, prize, Date.now(), makeCode())
      res = r
      return r.ok ? r.state : s
    })
    const r = res as ReturnType<typeof redeem<DemoState>> | null
    if (r?.ok) {
      celebrate(0, prize.title, 'Redeemed!')
      onDone(r.redemption)
    }
  }

  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={prize.title} onClick={onClose}>
      <div className="sheet prize-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <PrizeArt id={prize.art} color={prov.color} className="ps-art" />
        <p className="ps-prov">{prov.name}{prov.sponsor && <span className="sample">sample sponsor</span>}</p>
        <h2>{prize.title}</h2>
        <p className="muted">{prize.blurb}</p>
        <ul className="tk-facts">
          <li><Icon name={prize.kind === 'coupon' ? 'hash' : 'gift'} size={18} />
            {prize.kind === 'coupon' ? 'On-phone QR coupon, scanned at the business' : 'Pickup prize'}</li>
          <li><Icon name="pin" size={18} /> {prize.where}</li>
          {prize.providerId === 'scoop' && <li><Icon name="clock" size={18} /> {demo.sponsorShop.name} · {demo.sponsorShop.address} · {demo.sponsorShop.hours}</li>}
          <li><Icon name="inbox" size={18} /> {n === 0 ? 'Sold out' : `${n} left`}{prize.limit ? ` · limit ${prize.limit} per teen` : ''}</li>
        </ul>
        {!confirm ? (
          <button className="btn primary big wide" disabled={!!why} onClick={() => setConfirm(true)}>
            {why ?? <><Icon name="bolt" size={18} /> Redeem for {prize.cost} pts</>}
          </button>
        ) : (
          <div className="confirm">
            <p><strong>Spend {prize.cost} pts?</strong> Your wallet goes from {demo.walletPoints} to {demo.walletPoints - prize.cost}. Your level stays the same.</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button>
              <button className="btn primary" onClick={doRedeem}>Redeem</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function StoreScreen() {
  const demo = useDemo()
  const [view, setView] = useState<'prizes' | 'mine'>('prizes')
  const [group, setGroup] = useState<(typeof groups)[number]['id']>('all')
  const [open, setOpen] = useState<Prize | null>(null)
  const [ticket, setTicket] = useState<Redemption | null>(null)
  const lvl = levelFor(demo.lifetimePoints)
  // Prairie Scoops' Store prize: its stock is what the shop set in My shop (sponsor view).
  const shopStock = demo.shopPrizes.find((x) => x.id === 'scoop')?.left
  const shown = prizes.map((p) => (p.id === 'scoop' && shopStock !== undefined ? { ...p, stock: shopStock } : p)).filter((p) => group === 'all' || providerById[p.providerId].group === group)
  const mineList = [...demo.redemptions].reverse()
  const ready = demo.redemptions.filter((r) => r.status === 'ready').length
  const liveTicket = ticket ? demo.redemptions.find((r) => r.id === ticket.id) ?? ticket : null

  return (
    <div className="store">
      <div className="store-head">
        <div>
          <span className="muted small">Your points</span>
          <strong><Icon name="bolt" size={26} /> {demo.walletPoints.toLocaleString()} pts</strong>
        </div>
        <span className="muted small lvl-note">Level {lvl.number} · {lvl.name}<br />Spending never lowers your level</span>
      </div>

      <div className="seg">
        <button className={view === 'prizes' ? 'on' : ''} onClick={() => setView('prizes')}>Prizes</button>
        <button className={view === 'mine' ? 'on' : ''} onClick={() => setView('mine')}>
          My prizes{ready > 0 ? ` (${ready})` : ''}
        </button>
      </div>

      {view === 'prizes' && (
        <>
          <div className="chips" role="group" aria-label="Who offers it">
            {groups.map((g) => (
              <button key={g.id} className={'chip' + (group === g.id ? ' on' : '')} onClick={() => setGroup(g.id)}>{g.label}</button>
            ))}
          </div>
          <div className="prize-grid">
            {shown.map((p) => {
              const prov = providerById[p.providerId]
              const why = blocker(demo, p)
              return (
                <button key={p.id} className={'prize' + (why ? ' dim' : '')} onClick={() => setOpen(p)}>
                  <span className="prize-art-wrap">
                    <PrizeArt id={p.art} color={prov.color} className="prize-art" />
                    <span className="kind">{p.kind === 'coupon' ? 'QR coupon' : 'Pickup'}</span>
                  </span>
                  <span className="prize-body">
                    <small>{prov.name}</small>
                    <strong>{p.title}</strong>
                    <span className="cost"><Icon name="bolt" size={14} /> {p.cost}</span>
                    {why && <em>{why}</em>}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="muted small">Sponsors shown are made-up sample businesses for this demo.</p>
        </>
      )}

      {view === 'mine' && (
        <div className="mine">
          {mineList.length === 0 && (
            <div className="empty"><p><strong>No prizes yet.</strong></p><p className="muted">Earn points at events, then come back.</p></div>
          )}
          {mineList.map((r) => {
            const p = prizeById[r.prizeId]
            const prov = providerById[p.providerId]
            return (
              <button key={r.id} className="mini-card" onClick={() => setTicket(r)}>
                <PrizeArt id={p.art} color={prov.color} className="mini-art" />
                <span className="mini-text">
                  <strong>{p.title}</strong>
                  <small>{prov.name} · {p.kind === 'coupon' ? 'QR coupon' : 'Pickup'}</small>
                  <small className={r.status === 'used' ? 'muted' : 'mini-count'}>{r.status === 'used' ? (p.kind === 'coupon' ? 'Used' : 'Picked up') : 'Ready'}</small>
                </span>
              </button>
            )
          })}
        </div>
      )}

      {open && <PrizeSheet prize={open} onClose={() => setOpen(null)} onDone={(r) => { setOpen(null); setTicket(r); setView('mine') }} />}
      {liveTicket && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="Your prize" onClick={() => setTicket(null)}>
          <div className="sheet ticket-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            <Ticket r={liveTicket} />
            <button className="btn ghost wide" onClick={() => setTicket(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
