import { useEvents } from '../useEvents'
import { useState } from 'react'
import { categories, categoryById, type CategoryId } from '../data/categories'
import { placeById } from '../data/places'
import { dayLabel, isLive, sameDay, timeRange, type DemoEvent } from '../events'
import { CategoryArt, CategoryIcon } from '../components/CategoryArt'
import { Icon } from '../components/Icon'
import { currentCommunity } from '../community/sun-prairie'
import { goingCount, hereNow } from '../counts'
import { useDemo } from '../demoState'
import { Discover } from './Discover'

type DayPick = 'all' | 'weekend' | number // number = days from today

export function Explore({ onOpen }: { onOpen: (e: DemoEvent) => void }) {
  const now = new Date()
  const events = useEvents()
  const demo = useDemo()
  const [day, setDay] = useState<DayPick>('all')
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [discover, setDiscover] = useState(false)

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    return d
  })

  const live = events.filter((e) => isLive(e, now))
  const shown = events.filter((e) => {
    if (e.end < now) return false
    if (cat !== 'all' && e.category !== cat) return false
    if (day === 'weekend') return e.start.getDay() === 0 || e.start.getDay() === 6
    if (typeof day === 'number') return sameDay(e.start, days[day])
    return true
  })

  // group by day for headings
  const groups: { label: string; items: DemoEvent[] }[] = []
  for (const e of shown) {
    const label = dayLabel(e.start, now)
    const g = groups.at(-1)
    if (g && g.label === label) g.items.push(e)
    else groups.push({ label, items: [e] })
  }

  return (
    <div className="explore">
      <h1 className="page-title">What’s happening in {currentCommunity.name}</h1>

      <button className="discover-btn" onClick={() => setDiscover(true)}>
        <span className="disc-btn-icon"><Icon name="play" size={20} /></span>
        <span><strong>Discover</strong><small>Swipe through what’s coming up</small></span>
        <Icon name="chevron" size={20} />
      </button>
      {discover && <Discover events={shown} onOpen={onOpen} onClose={() => setDiscover(false)} />}

      {live.length > 0 && (
        <section aria-label="Happening now">
          <h2 className="section-label"><span className="live-dot" /> Happening now</h2>
          <div className="stories">
            {live.map((e) => (
              <button key={e.id} className="story" onClick={() => onOpen(e)}>
                <span className="ring"><CategoryArt category={e.category} scene={e.scene} className="story-art" /></span>
                <span className="story-name">{e.title.replace(/^Open Gym: /, '')}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="chips days" role="group" aria-label="Pick a day">
        <button className={'chip' + (day === 'all' ? ' on' : '')} onClick={() => setDay('all')}>All</button>
        <button className={'chip' + (day === 'weekend' ? ' on' : '')} onClick={() => setDay('weekend')}>Weekend</button>
        {days.map((d, i) => (
          <button key={i} className={'chip day' + (day === i ? ' on' : '')} onClick={() => setDay(i)}>
            <small>{i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' })}</small>
            <strong>{d.getDate()}</strong>
          </button>
        ))}
      </div>

      <div className="chips" role="group" aria-label="Pick a category">
        <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>Everything</button>
        {categories.map((c) => (
          <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
            <CategoryIcon category={c.id} /> {c.label}
          </button>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="empty">
          <p><strong>Nothing here yet.</strong></p>
          <p className="muted">Try another day or category.</p>
          <button className="btn ghost" onClick={() => { setDay('all'); setCat('all') }}>Show everything</button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.label} className="day-group">
          <h2 className="day-head">{g.label}</h2>
          {g.items.map((e) => {
            const c = categoryById[e.category]
            const liveNow = isLive(e, now)
            return (
              <button key={e.id} className="ev-card" onClick={() => onOpen(e)}>
                <div className="ev-art">
                  <CategoryArt category={e.category} scene={e.scene} />
                  <span className="pill" style={{ background: c.color }}>{c.label}</span>
                  {liveNow && <span className="pill live">LIVE</span>}
                </div>
                <div className="ev-body">
                  <h3>{e.title}</h3>
                  <p className="ev-meta">{timeRange(e)} · {placeById[e.placeId].name}</p>
                  <p className="ev-count">
                    <Icon name="users" size={16} />
                    {liveNow ? `${hereNow(e, demo)} here now · ` : ''}{goingCount(e, demo)} going
                  </p>
                </div>
              </button>
            )
          })}
        </section>
      ))}
    </div>
  )
}
