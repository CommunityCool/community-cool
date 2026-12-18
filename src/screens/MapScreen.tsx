import { useEvents } from '../useEvents'
import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { categories, categoryById, type CategoryId } from '../data/categories'
import { placeById, type Place } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { dayLabel, isLive, sameDay, timeRange, type DemoEvent } from '../events'
import { EventImage } from '../components/EventCover'
import { categoryIcon } from '../scenes'
import { Icon } from '../components/Icon'
import { goingCount } from '../counts'
import { useDemo } from '../demoState'
import { addDays } from '../tz'
import { t, tn } from '../i18n'

type When = 'now' | 'today' | 'tomorrow' | 'week' | 'all'
// English labels; shown with t(label)
const whenOptions: { id: When; label: string }[] = [
  { id: 'all', label: 'Next 2 weeks' },
  { id: 'now', label: 'Happening now' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'week', label: 'Next 7 days' },
]

function matchesWhen(e: DemoEvent, w: When, now: Date) {
  if (e.end < now) return false
  if (w === 'now') return isLive(e, now)
  if (w === 'today') return sameDay(e.start, now)
  if (w === 'tomorrow') {
    return sameDay(e.start, addDays(now, 1))
  }
  if (w === 'week') return e.start.getTime() < now.getTime() + 7 * 86400000
  return true
}

// A pin: colored by the first event's category, with a count if several.
function pinIcon(evs: DemoEvent[], now: Date) {
  const color = categoryById[evs[0].category].color
  const live = evs.some((e) => isLive(e, now))
  const count = evs.length > 1 ? `<b>${evs.length}</b>` : ''
  return L.divIcon({
    className: 'pin-wrap',
    html: `<div class="pin${live ? ' pin-live' : ''}" style="--c:${color}"><i></i>${count}</div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
  })
}

export function MapScreen({ onOpen }: { onOpen: (e: DemoEvent) => void }) {
  const now = useMemo(() => new Date(), [])
  const events = useEvents()
  const demo = useDemo()
  const [when, setWhen] = useState<When>('all')
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [placeId, setPlaceId] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)

  const shown = events.filter((e) => matchesWhen(e, when, now) && (cat === 'all' || e.category === cat))
  const byPlace = new Map<string, DemoEvent[]>()
  for (const e of shown) byPlace.set(e.placeId, [...(byPlace.get(e.placeId) ?? []), e])

  // Create the map once.
  useEffect(() => {
    if (!box.current || map.current) return
    const c = currentCommunity
    const m = L.map(box.current, { zoomControl: false, attributionControl: true, zoomSnap: 0.25 })
      .setView([c.mapCenter.lat, c.mapCenter.lng], c.mapZoom)
    m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      referrerPolicy: 'strict-origin-when-cross-origin',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> ' + t('contributors'),
    }).addTo(m)
    L.control.zoom({ position: 'bottomright' }).addTo(m)
    m.on('click', () => setPlaceId(null))
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    if (import.meta.env.DEV) (window as unknown as { __map: L.Map }).__map = m // for testing only
    // the map box may change size after first paint
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(box.current)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
    }
  }, [])

  // Redraw pins whenever the filters change.
  const key = shown.map((e) => e.id).join(',')
  useEffect(() => {
    const g = layer.current
    if (!g) return
    g.clearLayers()
    byPlace.forEach((evs, pid) => {
      const p: Place = placeById[pid]
      L.marker([p.lat, p.lng], { icon: pinIcon(evs, now), title: p.name, keyboard: true })
        .on('click', (ev) => {
          L.DomEvent.stopPropagation(ev)
          setPlaceId(pid)
          map.current?.panTo([p.lat, p.lng], { animate: true })
        })
        .addTo(g)
    })
    if (placeId && !byPlace.has(placeId)) setPlaceId(null)
    // zoom to fit all shown pins (leave room for the filter chips on top)
    const pts = [...byPlace.keys()].map((id) => [placeById[id].lat, placeById[id].lng] as [number, number])
    if (pts.length > 0 && map.current) {
      map.current.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [24, 130], paddingBottomRight: [24, 24], maxZoom: 16 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const selected = placeId ? placeById[placeId] : null
  // swipe the place card down to close it (sheetDrag.ts)
  const placeSheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = placeSheet.current
    if (!el) return
    const close = () => setPlaceId(null)
    el.addEventListener('sheetclose', close)
    return () => el.removeEventListener('sheetclose', close)
  }, [selected])
  const selectedEvents = placeId ? byPlace.get(placeId) ?? [] : []

  return (
    <div className="map-screen">
      <div ref={box} className="map-box" aria-label={t('Map of events in {city}', { city: currentCommunity.name })} />

      <div className="map-filters">
        <div className="chips" role="group" aria-label={t('When')}>
          {whenOptions.map((w) => (
            <button key={w.id} className={'chip' + (when === w.id ? ' on' : '')} onClick={() => setWhen(w.id)}>{t(w.label)}</button>
          ))}
        </div>
        <div className="chips" role="group" aria-label={t('Category')}>
          <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>{t('Everything')}</button>
          {categories.map((c) => (
            <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
              <Icon name={categoryIcon[c.id]} size={16} /> {t(c.label)}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <div className="map-empty">{t('No events match. Try another filter.')}</div>}

      {selected && (
        <div className="place-sheet" role="dialog" aria-label={selected.name} ref={placeSheet}>
          <div className="grabber" />
          <h2>{selected.name}</h2>
          <p className="muted">{selected.address} · {tn(selectedEvents.length, '{n} event', '{n} events')}</p>
          <div className="place-list">
            {selectedEvents.map((e) => (
              <button key={e.id} className="mini-card" onClick={() => onOpen(e)}>
                <div className="mini-art"><EventImage event={e} /></div>
                <span className="mini-text">
                  <strong>{e.title}</strong>
                  <small>{isLive(e, now) ? t('Happening now') : dayLabel(e.start, now)} · {timeRange(e)}</small>
                  <small className="mini-count">{t('{n} going', { n: goingCount(e, demo) })}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
