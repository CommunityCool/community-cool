import { StreakCard } from '../components/StreakCard'
import { useEvents } from '../useEvents'

import { rules } from '../rules'
import { placeById } from '../data/places'
import { isLive, sameDay, timeRange, type DemoEvent } from '../events'
import { earnedToday, isActive } from '../points'
import { updateDemo, useDemo } from '../demoState'
import { useNow } from '../useNow'
import { EventImage } from '../components/EventCover'
import { ActiveStay } from '../components/CheckInSheet'
import { Icon } from '../components/Icon'
import { fmtTime } from '../tz'
import { t } from '../i18n'

export function CheckInScreen({ onCheckIn, onOpen }: { onCheckIn: (e: DemoEvent) => void; onOpen: (e: DemoEvent) => void }) {
  const demo = useDemo()
  const now = useNow(5000)
  const events = useEvents()
  const today = earnedToday(demo, now)
  const live = events.filter((e) => isLive(e, new Date(now)))
  const later = events.filter((e) => sameDay(e.start, new Date(now)) && e.start.getTime() > now)
  const activeHere = events.filter((e) => demo.checkins[e.id] && isActive(demo.checkins[e.id], e, now))

  return (
    <div className="checkin">
      <h1 className="page-title">{t('Check in')}</h1>
      {demo.role === 'teen' && <StreakCard compact />}

      <div className="today-card">
        <div className="today-top">
          <span>{t('Today')}</span>
          <strong>{today} <small>{t('/ {n} pts', { n: rules.dailyMax })}</small></strong>
        </div>
        <div className="bar"><span style={{ width: `${Math.min(100, (today / rules.dailyMax) * 100)}%` }} /></div>
        <p className="muted small">{t('Wallet: {n} pts to spend in the Store', { n: demo.walletPoints })}</p>
      </div>

      <div className="seg" role="radiogroup" aria-label={t('How to confirm you’re there')}>
        <button role="radio" aria-checked={demo.locationMode === 'pretend'} className={demo.locationMode === 'pretend' ? 'on' : ''}
          onClick={() => updateDemo((s) => ({ ...s, locationMode: 'pretend' }))}>{t('Pretend I’m there')}</button>
        <button role="radio" aria-checked={demo.locationMode === 'gps'} className={demo.locationMode === 'gps' ? 'on' : ''}
          onClick={() => updateDemo((s) => ({ ...s, locationMode: 'gps' }))}>{t('Real GPS')}</button>
      </div>
      <p className="muted small mode-note">
        {demo.locationMode === 'pretend'
          ? t('Demo mode: check-in works from anywhere, so you can show it in a meeting.')
          : t('Uses your phone’s location. Check-in only works within about {ft} ft of the event, during event hours.', { ft: Math.round(rules.checkInRadiusMeters * 3.281) })}
      </p>

      {activeHere.map((e) => (
        <div key={e.id} className="card-pad"><ActiveStay e={e} /></div>
      ))}

      <h2 className="section-label"><span className="live-dot" /> {t('Happening now')}</h2>
      {live.length === 0 && <p className="muted">{t('Nothing is happening right now. Sample events run between 8 AM and 9 PM.')}</p>}
      {live.map((e) => {
        const done = !!demo.checkins[e.id]
        return (
          <div key={e.id} className="ci-row">
            <button className="ci-info" onClick={() => onOpen(e)}>
              <div className="mini-art"><EventImage event={e} /></div>
              <span className="mini-text">
                <strong>{e.title}</strong>
                <small>{placeById[e.placeId].name} · {t('until {time}', { time: fmtTime(e.end) })}</small>
              </span>
            </button>
            {done ? (
              <span className="done-chip"><Icon name="check" size={16} /> {t('Done')}</span>
            ) : (
              <button className="btn primary small-btn" onClick={() => onCheckIn(e)}>{t('Check in')}</button>
            )}
          </div>
        )
      })}

      {later.length > 0 && <h2 className="section-label">{t('Later today')}</h2>}
      {later.map((e) => (
        <div key={e.id} className="ci-row">
          <button className="ci-info" onClick={() => onOpen(e)}>
            <div className="mini-art"><EventImage event={e} /></div>
            <span className="mini-text">
              <strong>{e.title}</strong>
              <small>{placeById[e.placeId].name} · {timeRange(e)}</small>
            </span>
          </button>
          <span className="opens">{t('Opens {time}', { time: fmtTime(e.start) })}</span>
        </div>
      ))}

      <div className="rules-card">
        <h2>{t('How points work')}</h2>
        <ul>
          <li><strong>+{rules.basePoints}</strong> {t('for checking in (same for every event)')}</li>
          <li><strong>+{rules.bonusPer15Min}</strong> {t('for every 15 minutes you stay, up to +{n}', { n: rules.maxStayBonus })}</li>
          <li><strong>+{rules.hostCodeBonus}</strong> {t('if you enter the host’s code (optional)')}</li>
          <li>{t('One check-in per event · up to {n} points a day', { n: rules.dailyMax })}</li>
        </ul>
        <p className="muted small rules-note">{t('Anything handed out at an event (stickers, drinks…) is for every kid there, app or not. Only for app users: points, badges, School Challenge credit and Store prizes.')}</p>
      </div>
    </div>
  )
}
