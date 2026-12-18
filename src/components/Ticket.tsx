import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { prizeById, providerById } from '../data/prizes'
import { COUPON_DAYS, markUsed, type Redemption } from '../store'
import { updateDemo } from '../demoState'
import { useNow } from '../useNow'
import { PrizeArt } from './PrizeArt'
import { Icon } from './Icon'
import { fmt, fmtDay } from '../tz'
import { t } from '../i18n'

const when = (ms: number) => fmt(ms, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// What the teen shows: a pickup ticket, or a QR coupon the business scans.
export function Ticket({ r }: { r: Redemption }) {
  const prize = prizeById[r.prizeId]
  const prov = providerById[prize.providerId]
  const now = useNow(1000)
  const [qr, setQr] = useState('')
  const used = r.status === 'used'
  const expires = r.at + COUPON_DAYS * 86400000

  useEffect(() => {
    if (prize.kind !== 'coupon') return
    // Demo payload only; a real app would use a signed, single-use token from a server.
    QRCode.toString(`COMMUNITYCOOL-DEMO:${r.code}:${prize.id}`, { type: 'svg', margin: 1, color: { dark: '#111111', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''))
  }, [r.code, prize.id, prize.kind])

  return (
    <div className={'ticket' + (used ? ' used' : '')} style={{ ['--pc' as string]: prov.color }}>
      <div className="tk-top">
        <PrizeArt id={prize.art} color={prov.color} className="tk-art" />
        <div>
          <strong>{t(prize.title)}</strong>
          <span>{t(prov.name)}{prov.sponsor ? t(' · sample sponsor') : ''}</span>
        </div>
      </div>

      {prize.kind === 'coupon' ? (
        <div className="tk-qr">
          <div className="qr-box" aria-label={t('QR code {code}', { code: r.code })} dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="tk-code">{r.code}</p>
          {!used && <p className="live-clock"><span className="live-dot" /> {t('Live {time}', { time: fmt(now, { hour: 'numeric', minute: '2-digit', second: '2-digit' }) })}</p>}
        </div>
      ) : (
        <div className="tk-pickup">
          <span className="muted small">{t('Pickup code')}</span>
          <p className="tk-code big">{r.code}</p>
        </div>
      )}

      <ul className="tk-facts">
        <li><Icon name="pin" size={18} /> {t(prize.where)}</li>
        {prize.kind === 'coupon'
          ? <li><Icon name="calendar" size={18} /> {t('Good until {date} · one use', { date: fmtDay(expires, { month: 'short', day: 'numeric' }) })}</li>
          : <li><Icon name="calendar" size={18} /> {t('Redeemed {when}', { when: when(r.at) })}</li>}
      </ul>

      {used ? (
        <p className="tk-status done"><Icon name="check" size={18} /> {prize.kind === 'coupon' ? t('Used') : t('Picked up')} · {when(r.usedAt!)}</p>
      ) : (
        <>
          <p className="tk-status ready">{prize.kind === 'coupon' ? t('Ready to use. Show this screen at the counter.') : t('Ready for pickup. Show this screen to staff.')}</p>
          <button className="btn demo-btn" onClick={() => updateDemo((s) => markUsed(s, r.id, Date.now()))}>
            {prize.kind === 'coupon' ? t('Demo: the business scans it') : t('Demo: staff marks it picked up')}
          </button>
        </>
      )}
    </div>
  )
}
