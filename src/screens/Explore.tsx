import { useEvents } from '../useEvents'
import { Fragment, useState } from 'react'
import { categories, type CategoryId } from '../data/categories'
import { placeById } from '../data/places'
import { dayLabel, isLive, sameDay, timeRange, type DemoEvent } from '../events'
import { EventImage } from '../components/EventCover'
import { spotsLabel, spotsLeft } from '../eventExtras'
import { categoryIcon } from '../scenes'
import { Icon } from '../components/Icon'
import { currentCommunity } from '../community/sun-prairie'
import { goingCount, hereNow } from '../counts'
import { useDemo } from '../demoState'
import { Discover } from './Discover'
import { ChallengeMini } from '../components/SchoolChallenge'
import { BoredSheet } from '../components/BoredSheet'
import { SeasonMini } from '../components/SeasonCard'
import { defaultLevels, levels, matchesLevels, type Level } from '../ages'
import { kids } from '../data/family'
import { addDays, fmt, fmtTime, wall } from '../tz'
import { getLang, t, tn } from '../i18n'

type DayPick = 'all' | 'weekend' | number // number = days from today

// The list card's gray row is already full: Español uses the short "quedan 2" (English unchanged).
const spotsShort = (left: number | null) =>
  getLang() === 'es' && left ? tn(left, 'One left', '{n} left') : spotsLabel(left)

export function Explore({ onOpen, onSeason }: { onOpen: (e: DemoEvent) => void; onSeason?: () => void }) {
  const now = new Date()
  const events = useEvents()
  const demo = useDemo()
  const [day, setDay] = useState<DayPick>('all')
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [discover, setDiscover] = useState(false)
  const [bored, setBored] = useState(false)
  const [filtering, setFiltering] = useState(false)
  const teen = demo.role === 'teen'
  // Who it's for (owner, Dec 2026): teens start on their own level + all ages; a parent chaperoning
  // a younger kid (Mia, 4th grade) starts on elementary + all ages. Anyone can change it.
  const startLevels = defaultLevels(demo.role === 'parent' ? kids[1].grade : kids[0].grade)
  const [lv, setLv] = useState<Level[]>(startLevels)
  const lvChanged = lv.length !== startLevels.length || lv.some((l) => !startLevels.includes(l))

  const days = Array.from({ length: 14 }, (_, i) => addDays(now, i))

  const live = events.filter((e) => isLive(e, now) && matchesLevels(e.grades, lv))
  const shown = events.filter((e) => {
    if (e.end < now) return false
    if (!matchesLevels(e.grades, lv)) return false
    if (cat !== 'all' && e.category !== cat) return false
    if (day === 'weekend') return [0, 6].includes(wall(e.start).dow)
    if (typeof day === 'number') return sameDay(e.start, days[day])
    return true
  })

  // Live events are already in the Happening now carousel, so the day list leaves them out (owner: no duplicates).
  const listed = shown.filter((e) => !isLive(e, now))

  // group by day for headings
  const groups: { label: string; items: DemoEvent[] }[] = []
  for (const e of listed) {
    const label = dayLabel(e.start, now)
    const g = groups.at(-1)
    if (g && g.label === label) g.items.push(e)
    else groups.push({ label, items: [e] })
  }

  // Season + School Challenge share one compact row, below the first day's events.
  const extras = teen ? (
    <div className="explore-extras">
      {onSeason && <SeasonMini onOpen={onSeason} />}
      <ChallengeMini />
    </div>
  ) : null

  return (
    <div className="explore">
      <h1 className="sr-only">{t('What’s happening in {city}', { city: currentCommunity.name })}</h1>

      <div className={'explore-actions' + (teen ? ' two' : '')}>
        <button className="discover-btn" onClick={() => setDiscover(true)}>
          <span className="disc-btn-icon"><Icon name="play" size={20} /></span>
          <span><strong>{t('Discover')}</strong><small>{t('Swipe events')}</small></span>
          {!teen && <Icon name="chevron" size={20} />}
        </button>
        {teen && (
          <button className="bored-btn" onClick={() => setBored(true)}>
            <span className="disc-btn-icon"><Icon name="shuffle" size={20} /></span>
            <span><strong>{t('I’m bored')}</strong><small>{t('Next 2 hours')}</small></span>
          </button>
        )}
      </div>
      {discover && <Discover events={shown} onOpen={onOpen} onClose={() => setDiscover(false)} />}
      {bored && <BoredSheet onOpen={onOpen} onClose={() => setBored(false)} />}

      {live.length > 0 && (
        <section aria-label={t('Happening now')}>
          <h2 className="section-label"><span className="live-dot" /> {t('Happening now')}</h2>
          <div className="now-rail">
            {live.map((e) => (
              <button key={e.id} className="now-card" onClick={() => onOpen(e)}>
                <div className="now-img">
                  <EventImage event={e} />
                  <span className="live-tag">{t('LIVE')}</span>
                </div>
                <span className="now-title">{e.title}</span>
                <span className="now-meta">{t('{n} here now · ends {time}', { n: hereNow(e, demo), time: fmtTime(e.end) })}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* One row: Filter (categories) + days. Compact mode, owner's standing design rule. */}
      <div className="chips days" role="group" aria-label={t('Pick a day')}>
        <button className={'chip filter-chip' + (cat !== 'all' || lvChanged ? ' on' : '')} onClick={() => setFiltering(true)} aria-label={cat === 'all' ? t('Filter by category') : t('Category: {cat}. Change filter', { cat: t(categories.find((c) => c.id === cat)?.label ?? '') })}>
          <Icon name={cat === 'all' ? 'filter' : categoryIcon[cat]} size={16} /> {cat === 'all' ? t('Filter') : t(categories.find((c) => c.id === cat)?.label ?? '')}
        </button>
        <button className={'chip' + (day === 'all' ? ' on' : '')} onClick={() => setDay('all')}>{t('All')}</button>
        <button className={'chip' + (day === 'weekend' ? ' on' : '')} onClick={() => setDay('weekend')}>{t('Weekend')}</button>
        {days.map((d, i) => (
          <button key={i} className={'chip day' + (day === i ? ' on' : '')} onClick={() => setDay(i)}>
            <small>{i === 0 ? t('Today') : fmt(d, { weekday: 'short' })}</small>
            <strong>{wall(d).d}</strong>
          </button>
        ))}
      </div>

      {filtering && (
        <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Filter by category')} onClick={() => setFiltering(false)}>
          <div className="sheet filter-sheet" onClick={(e) => e.stopPropagation()}>
            <h2>{t('Filter')}</h2>
            <div className="chips wrap who-row" role="group" aria-label={t('Who it’s for')}>
              <small className="muted">{t('Who it’s for')}</small>
              {levels.map((l) => {
                const on = lv.includes(l.id)
                return <button key={l.id} className={'chip sm' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setLv((v) => (on ? v.filter((x) => x !== l.id) : [...v, l.id]))}>{t(l.label)}</button>
              })}
            </div>
            <div className="chips wrap" role="group" aria-label={t('Pick a category')}>
              <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => { setCat('all'); setFiltering(false) }}>{t('Everything')}</button>
              {categories.map((c) => (
                <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => { setCat(c.id); setFiltering(false) }}>
                  <Icon name={categoryIcon[c.id]} size={16} /> {t(c.label)}
                </button>
              ))}
            </div>
            <button className="btn ghost" onClick={() => setFiltering(false)}>{t('Done')}</button>
          </div>
        </div>
      )}

      {groups.length === 0 && (
        <div className="empty">
          <p><strong>{t('Nothing here yet.')}</strong></p>
          <p className="muted">{t('Try another day or category.')}</p>
          <button className="btn ghost" onClick={() => { setDay('all'); setCat('all'); setLv([]) }}>{t('Show everything')}</button>
        </div>
      )}

      {groups.map((g, gi) => (
        <Fragment key={g.label}>
        <section className="day-group">
          <h2 className="day-head">{g.label}</h2>
          <ul className="ev-list">
            {g.items.map((e) => {
              const liveNow = isLive(e, now)
              const mine = demo.going.includes(e.id)
              return (
                <li key={e.id}>
                  <button className="ev-row" onClick={() => onOpen(e)}>
                    <div className="ev-thumb"><EventImage event={e} /></div>
                    <span className="ev-text">
                      <small className={liveNow ? 'ev-when live' : 'ev-when'}>{e.canceled ? <span className="ev-canceled">{t('CANCELED')} · </span> : null}{liveNow ? t('LIVE NOW') : timeRange(e)}</small>
                      <strong>{e.title}</strong>
                      <span className="ev-place">{placeById[e.placeId].name}</span>
                      <span className="ev-foot">
                        <span className="ev-age">{t(e.grades)}</span>
                        <span>{liveNow ? `${t('{n} here', { n: hereNow(e, demo) })} · ` : ''}{t('{n} going', { n: goingCount(e, demo) })}</span>
                        {mine && <span className="ev-mine"><Icon name="tick" size={13} /> {t('You’re going')}</span>}
                        {spotsShort(spotsLeft(e.capacity, goingCount(e, demo))) && <span className={'ev-spots' + (spotsLeft(e.capacity, goingCount(e, demo)) === 0 ? ' full' : '')}>{spotsShort(spotsLeft(e.capacity, goingCount(e, demo)))}</span>}
                        {e.prize && <span className="ev-prize"><Icon name="gift" size={13} /> {t('Prize')}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
        {gi === 0 && extras}
        </Fragment>
      ))}
      {groups.length === 0 && extras}
    </div>
  )
}
