import { useEvents } from '../useEvents'
import { useState } from 'react'
import { isLive, timeRange, type DemoEvent } from '../events'
import { currentMinute, hostCodeFor } from '../points'
import { useDemo } from '../demoState'
import { useNow } from '../useNow'
import { rules } from '../rules'
import { PostPhotos } from '../components/PostPhotos'
import { Icon } from '../components/Icon'
import { HOST_ID } from './HostEvents'
import { goingCount, hereNow } from '../counts'
import { t } from '../i18n'

// The host's screen: a 4-digit code that changes every minute. Teens type it for a bonus,
// which proves they're really in the room (a screenshot is stale a minute later).
export function LiveCodeScreen() {
  const demo = useDemo()
  const now = useNow(1000)
  const events = useEvents()
  const live = events.filter((e) => e.hostId === HOST_ID && isLive(e, new Date(now)))
  const [pickId, setPickId] = useState<string | null>(null)
  const [big, setBig] = useState(false)
  const [posting, setPosting] = useState<DemoEvent | null>(null)
  const e = demo.suspended.includes(HOST_ID) ? undefined : live.find((x) => x.id === pickId) ?? live[0]

  if (!e) {
    const next = events.find((x) => x.hostId === HOST_ID && x.start > new Date(now))
    return (
      <div className="empty">
        <p><strong>{t('None of your events are live right now.')}</strong></p>
        <p className="muted">{next ? t('Your next one: {title}. The code appears here when it starts.', { title: next.title }) : t('The code appears here when an event starts.')}</p>
      </div>
    )
  }

  const code = hostCodeFor(e.id, currentMinute(now))
  const secs = 60 - Math.floor((now / 1000) % 60)
  const here = hereNow(e, demo, now)
  const R = 54, C = 2 * Math.PI * R

  return (
    <div className="livecode">
      {live.length > 1 && (
        <div className="chips">{live.map((x) => <button key={x.id} className={'chip' + (x.id === e.id ? ' on' : '')} onClick={() => setPickId(x.id)}>{x.title}</button>)}</div>
      )}
      <p className="live-word">● {t('LIVE')} · {timeRange(e)}</p>
      <h1 className="page-title">{e.title}</h1>

      <div className="code-card">
        <span className="muted">{t('Check-in code')}</span>
        <strong className="the-code" aria-live="polite">{code}</strong>
        <div className="code-timer">
          <svg viewBox="0 0 120 120" width="44" height="44" aria-hidden="true">
            <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="12" />
            <circle cx="60" cy="60" r={R} fill="none" stroke="var(--pink)" strokeWidth="12" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - secs / 60)} transform="rotate(-90 60 60)" />
          </svg>
          <span>{t('New code in')} <strong>{secs}s</strong></span>
        </div>
        <p className="muted small">{t('Teens type this in their app for')} <strong>+{rules.hostCodeBonus} {t('pts')}</strong>. {t('Codes change every minute, so a photo of the code won’t work later.')}</p>
        <button className="btn primary big wide" onClick={() => setBig(true)}>{t('Show it big for the room')}</button>
      </div>

      <div className="host-counts big">
        <span><strong>{here}</strong> {t('checked in')}</span>
        <span><strong>{goingCount(e, demo)}</strong> {t('going')}</span>
      </div>
      <button className="btn ghost wide" onClick={() => setPosting(e)}><Icon name="image" size={18} /> {t('Post a photo')}</button>

      {big && (
        <button className="code-big" onClick={() => setBig(false)} aria-label={t('Close big code')}>
          <span>{t('Check-in code')} · {e.title}</span>
          <strong>{code}</strong>
          <span>{t('New code in {n}s · tap to close', { n: secs })}</span>
        </button>
      )}
      {posting && <PostPhotos e={posting} onClose={() => setPosting(null)} />}
    </div>
  )
}
