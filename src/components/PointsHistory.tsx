import { useState } from 'react'
import { useEvents } from '../useEvents'
import { updateDemo, useDemo } from '../demoState'
import { placeById } from '../data/places'
import { prizeById } from '../data/prizes'
import type { LedgerEntry } from '../points'
import { Icon } from './Icon'
import { useBackStep } from '../useBackStep'
import { fmtDay, fmtTime } from '../tz'
import { t } from '../i18n'

export const kindLabel = { base: 'Checked in', stay: 'Stay bonus', code: 'Host code', follow: 'Follow-through bonus', demo: 'Demo boost' } as const
const reasons = ['Points are missing', 'Wrong event or place', 'My stay bonus stopped early', 'Host code didn’t count', 'Something else']

export const entryKey = (l: LedgerEntry) => `${l.at}-${l.kind}-${l.eventId}`

type Row = { key: string; at: number; pts: number; label: string; what: string; where: string; capped?: boolean; spend?: boolean; entry?: LedgerEntry }

// Every point earned (and spent): what for, when and where, with a "something's wrong?" button on each.
export function PointsHistory({ onClose }: { onClose: () => void }) {
  const demo = useDemo()
  const events = useEvents()
  const back = useBackStep(onClose) // ← and the phone's swipe-back both close it
  const [asking, setAsking] = useState<string | null>(null) // row key, or 'general'
  const [reason, setReason] = useState<string | null>(null)

  const rows: Row[] = [
    ...demo.ledger.map((l) => {
      const ev = events.find((e) => e.id === l.eventId)
      const placeId = l.placeId ?? ev?.placeId
      return {
        key: entryKey(l), at: l.at, pts: l.got, label: t(kindLabel[l.kind]) + (l.past ? t(' (sample)') : ''),
        what: l.kind === 'demo' ? t('Demo helper') : (l.title ?? ev?.title ?? t('Event')),
        where: placeId ? placeById[placeId].name : '', capped: l.got < l.asked, entry: l,
      }
    }),
    ...demo.redemptions.map((r) => ({ key: 'r-' + r.id, at: r.at, pts: -r.cost, label: t('Store'), what: prizeById[r.prizeId] ? t(prizeById[r.prizeId].title) : t('Prize'), where: t('Spent in the Store'), spend: true })),
  ].sort((a, b) => b.at - a.at)

  const groups: { day: string; rows: Row[] }[] = []
  for (const r of rows) {
    const day = fmtDay(r.at, { weekday: 'long', month: 'short', day: 'numeric' })
    const g = groups.at(-1)
    if (g && g.day === day) g.rows.push(r)
    else groups.push({ day, rows: [r] })
  }
  const earned = demo.ledger.reduce((t, l) => t + l.got, 0)
  const reported = (k: string) => demo.pointReports.find((p) => p.key === k)

  function send() {
    if (!asking || !reason) return
    updateDemo((s) => ({ ...s, pointReports: [...s.pointReports, { key: asking, reason, at: Date.now() }] }))
    setAsking(null)
    setReason(null)
  }

  return (
    <div className="event-page history" role="dialog" aria-modal="true" aria-label={t('Points history')}>
      <div className="hist-top">
        <button className="back static" onClick={back} aria-label={t('Back')}><Icon name="back" /></button>
        <h1>{t('Points history')}</h1>
      </div>
      <div className="hist-sum">
        <div><strong>{earned.toLocaleString()}</strong><span>{t('earned')}</span></div>
        <div><strong>{demo.walletPoints.toLocaleString()}</strong><span>{t('in wallet')}</span></div>
        <div><strong>{demo.ledger.length + demo.redemptions.length}</strong><span>{t('entries')}</span></div>
      </div>
      <button className="btn ghost hist-general" onClick={() => setAsking('general')}>
        <Icon name="flag" size={18} /> {reported('general') ? t('Sent: we’ll check your points') : t('Points missing from an event?')}
      </button>

      {rows.length === 0 && <p className="muted hist-empty">{t('Nothing yet. Check in at an event to earn your first points.')}</p>}

      {groups.map((g) => (
        <section key={g.day}>
          <h2 className="day-head">{g.day}</h2>
          <ul className="hist-list">
            {g.rows.map((r) => {
              const rep = reported(r.key)
              return (
                <li key={r.key}>
                  <div className="hist-row">
                    <span className="hist-text">
                      <strong>{r.label}</strong>
                      <span>{r.what}</span>
                      <small>{fmtTime(r.at)}{r.where ? ' · ' + r.where : ''}</small>
                    </span>
                    <b className={r.spend ? 'spend' : r.capped ? 'capped' : ''}>{r.pts > 0 ? '+' : ''}{r.pts}{r.capped ? t(' (daily max)') : ''}</b>
                  </div>
                  {!r.spend && (rep
                    ? <p className="hist-sent"><Icon name="check" size={14} /> {t('Sent: “{reason}”. A grown-up on the Community Cool team will check.', { reason: t(rep.reason) })}</p>
                    : <button className="hist-wrong" onClick={() => setAsking(r.key)}>{t('Something’s wrong?')}</button>)}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {asking && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Something’s wrong')} onClick={() => setAsking(null)}>
          <div className="sheet" onClick={(ev) => ev.stopPropagation()}>
            <div className="grabber" />
            <h2>{t('What’s wrong?')}</h2>
            <p className="muted">{t('Pick one. The Community Cool team checks it. Your parent can see it too.')}</p>
            <div className="reason-chips">
              {reasons.map((x) => (
                <button key={x} className={'chip' + (reason === x ? ' on' : '')} aria-pressed={reason === x} onClick={() => setReason(x)}>{t(x)}</button>
              ))}
            </div>
            <div className="row">
              <button className="btn ghost" onClick={() => setAsking(null)}>{t('Cancel')}</button>
              <button className="btn primary" disabled={!reason} onClick={send}>{t('Send')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
