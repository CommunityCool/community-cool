import { useEffect, useRef, useState } from 'react'
import { categoryById } from '../data/categories'
import { placeById } from '../data/places'
import { baseCount } from '../data/photos'
import { dayLabel, isLive, timeRange, type DemoEvent } from '../events'
import { EventImage } from '../components/EventCover'
import { Icon } from '../components/Icon'
import { updateDemo, useDemo } from '../demoState'
import { goingCount, hereNow } from '../counts'
import { toggleGoing } from '../going'
import { spotsLeft } from '../eventExtras'
import { EventExtras } from '../components/EventExtras'
import { useBackStep } from '../useBackStep'
import { t } from '../i18n'

// Full-screen, swipe-up feed of upcoming events (like short-video apps), one event per screen.
// Same safety rules as everywhere: counts only, positive reactions only, no comments.
export function Discover({ events, onOpen, onClose }: { events: DemoEvent[]; onOpen: (e: DemoEvent) => void; onClose: () => void }) {
  const demo = useDemo()
  const isTeen = demo.role === 'teen'
  const feed = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const now = new Date()
  const back = useBackStep(onClose) // Discover is its own page: the phone's swipe-back returns Home

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (k: KeyboardEvent) => k.key === 'Escape' && back()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = feed.current
    if (el) setIndex(Math.round(el.scrollTop / el.clientHeight))
  }

  const fire = (id: string) =>
    updateDemo((s) => {
      const cur = s.reactions[id] ?? []
      return { ...s, reactions: { ...s.reactions, [id]: cur.includes('fire') ? cur.filter((k) => k !== 'fire') : [...cur, 'fire'] } }
    })

  return (
    <div className="discover" role="dialog" aria-modal="true" aria-label={t('Discover events')}>
      <div className="disc-top">
        <button className="disc-close" onClick={back} aria-label={t('Close Discover')}><Icon name="back" /></button>
        <strong>{t('Discover')}</strong>
        <span className="disc-count">{events.length ? `${Math.min(index + 1, events.length)} / ${events.length}` : ''}</span>
      </div>

      <div className="disc-feed" ref={feed} onScroll={onScroll}>
        {events.length === 0 && (
          <section className="disc-card empty-card"><p>{t('Nothing coming up with these filters.')}</p></section>
        )}
        {events.map((e, i) => {
          const c = categoryById[e.category]
          const live = isLive(e, now)
          const going = demo.going.includes(e.id)
          const fired = (demo.reactions[e.id] ?? []).includes('fire')
          const full = spotsLeft(e.capacity, goingCount(e, demo)) === 0
          return (
            <section key={e.id} className="disc-card" aria-label={e.title}>
              {Math.abs(i - index) <= 2 && <div className="disc-art"><EventImage event={e} /></div>}
              <div className="disc-shade" />

              <div className="disc-rail">
                {isTeen && (
                  <button className={'rail-btn' + (going ? ' on' : '')} aria-pressed={going} onClick={() => toggleGoing(e.id, full)} disabled={full && !going}>
                    <span className="rail-icon"><Icon name={going ? 'check' : full ? 'lock' : 'add'} size={28} /></span>
                    <small>{going ? t('Going') : full ? t('Full') : t('I’m going')}</small>
                  </button>
                )}
                <button className={'rail-btn' + (fired ? ' on fire' : '')} aria-pressed={fired} onClick={() => fire(e.id)}>
                  <span className="rail-icon emoji">🔥</span>
                  <small>{baseCount(e.id, 'fire') + (fired ? 1 : 0)}</small>
                </button>
                <button className="rail-btn" onClick={() => onOpen(e)}>
                  <span className="rail-icon"><Icon name="info" size={28} /></span>
                  <small>{t('Details')}</small>
                </button>
              </div>

              <div className="disc-info">
                <div className="disc-pills">
                  <span className="pill-inline" style={{ background: c.color }}>{t(c.label)}</span>
                  {live && <span className="pill-inline live">{t('LIVE')}</span>}
                  <span className="pill-inline ghost">{t(e.grades)}</span>
                </div>
                <h2>{e.title}</h2>
                <p className="disc-when"><Icon name="calendar" size={18} /> {dayLabel(e.start, now)} · {timeRange(e)}</p>
                <p className="disc-where"><Icon name="pin" size={18} /> {placeById[e.placeId].name}</p>
                <EventExtras e={e} compact />
                <p className="disc-num"><Icon name="users" size={18} /> {live ? `${t('{n} here now', { n: hereNow(e, demo) })} · ` : ''}{t('{n} going', { n: goingCount(e, demo) })} · {t('Free')}</p>
              </div>

              {i === 0 && events.length > 1 && index === 0 && (
                <div className="disc-hint" aria-hidden="true"><Icon name="chevron" size={22} /> {t('Swipe up for more')}</div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
