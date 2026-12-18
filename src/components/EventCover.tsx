import type { CSSProperties, ReactNode } from 'react'
import { categoryById, type CategoryId } from '../data/categories'
import { placeById } from '../data/places'
import { teams } from '../community/sun-prairie'
import { clock, coverStyleFor, fitSize, shortTitle, tileWord, variant, type CoverStyle, type Game } from '../covers'
import { categoryIcon } from '../scenes'
import { Icon } from './Icon'
import { daysBetween, fmtDay, wall } from '../tz'
import type { SceneId } from '../scenes'
import { t } from '../i18n'

// What a cover needs to know about an event (sample events, submissions and previews all fit).
export type CoverEvent = {
  id: string
  title: string
  category: CategoryId
  scene?: SceneId
  placeId: string
  start: Date
  end: Date
  game?: Game
  cover?: CoverStyle
  coverVariant?: number // 0–2: which of the category's color/pattern variants (hosts pick one); otherwise from the id
  kindName?: string // "Other" kinds: the short name the host typed
}

// The picture for an event: always a designed cover (no stock photos; owner, Dec 2026).
// Size comes from the parent box; the cover adapts (thumbnail, wide card, full screen).
export function EventImage({ event, className }: { event: CoverEvent; className?: string }) {
  return <EventCover event={event} className={className} />
}

const upper = (s: string) => s.toUpperCase()

function dayWord(d: Date, now = new Date()) {
  const days = daysBetween(now, d)
  if (days === 0) return upper(wall(d).h >= 17 ? t('Tonight') : t('Today'))
  if (days === 1) return upper(t('Tomorrow'))
  return fmtDay(d).toUpperCase()
}

// AM/PM in Español: "p. m." (t)
const clockT = (d: Date) => { const c = clock(d); return { time: c.time, ampm: t(c.ampm) } }

function timeSpan(e: CoverEvent) {
  const a = clockT(e.start)
  const b = clockT(e.end)
  return a.ampm === b.ampm ? `${a.time}–${b.time} ${b.ampm}` : `${a.time} ${a.ampm}–${b.time} ${b.ampm}`
}

// Wobbly contour lines for the trail-map cover
function contours(seed: number) {
  const paths: string[] = []
  const centers = [[70 + (seed % 3) * 20, 40], [250 - (seed % 2) * 30, 150]]
  centers.forEach(([cx, cy], ci) => {
    for (let k = 1; k <= 9; k++) {
      const r = k * 16
      let d = ''
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2
        const rr = r * (1 + 0.13 * Math.sin(3 * a + seed + ci) + 0.07 * Math.sin(5 * a + k * 0.4))
        d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * 0.72 * Math.sin(a)).toFixed(1)}`
      }
      paths.push(d + 'Z')
    }
  })
  return paths
}

export function EventCover({ event: e, className }: { event: CoverEvent; className?: string }) {
  const style = coverStyleFor(e)
  const v = e.coverVariant ?? variant(e.id, 3)
  const short = shortTitle(e.title)
  const place = placeById[e.placeId]
  const { time, ampm } = clockT(e.start)
  const minutes = Math.round((e.end.getTime() - e.start.getTime()) / 60000)
  const fit = (text: string, opts: Parameters<typeof fitSize>[1]) => ({ '--fit': fitSize(text, opts) }) as CSSProperties

  // Small square tile: the CATEGORY's icon (with its color and pattern, so kinds are easy to tell apart)
  // + a word saying what the event is (no single letters). Owner, Dec 2026.
  const word = tileWord(e)
  const catIcon = categoryIcon[e.category]
  // Room for the word: the library spine and the sports stripes take part of the tile
  const wordRoom = style === 'editorial' ? 66 : style === 'league' ? 64 : 84
  const wordFit = fit(word, { width: wordRoom, charWidth: style === 'editorial' ? 0.66 : 0.6, maxHeight: 26, lineHeight: 0.9, max: 22 })
  const activityTile = (
    <div className="cv-mini act"><span className="act-icon"><Icon name={catIcon} size={64} /></span><b className="act-word" style={wordFit}>{word}</b></div>
  )
  // The category icon in the corner of the big posters (and of tiles that have no icon of their own)
  const badge = <span className="cv-badge"><Icon name={catIcon} size={24} /></span>

  let frame: ReactNode
  let mini: ReactNode = activityTile
  let decor: ReactNode = null

  switch (style) {
    case 'scoreboard': {
      const g = e.game!
      const tm = teams[g.team]
      const sport = t(g.sport) // "Boys basketball" → "Básquetbol varonil"
      const sbVars = { '--team': tm.color, '--team2': tm.color2 } as CSSProperties
      decor = <><i className="sb-band" style={sbVars} /><i className="sb-dots" /></>
      frame = (
        <div className="cv-frame" style={sbVars}>
          <div className="sb-top"><span>{upper(sport)}</span><span className="sb-home">{g.home ? t('HOME') : t('AWAY')}</span></div>
          <div className="sb-row">
            <span className="sb-team us" style={fit(tm.name, { width: 36, charWidth: 0.62, maxHeight: 12, max: 10 })}>{upper(tm.name)}</span>
            <span className="sb-vs">VS</span>
            <span className="sb-team" style={fit(g.vs, { width: 36, charWidth: 0.62, maxHeight: 12, max: 10 })}>{upper(g.vs)}</span>
          </div>
          <div className="sb-clock"><b>{time}</b><small>{ampm}</small></div>
          <div className="sb-bottom">{dayWord(e.start)} · {upper(place.name.replace(/^Sun Prairie /, ''))}</div>
        </div>
      )
      // Tile says the sport (not a team code like "SPE"), the start time and the opponent
      mini = (
        <div className="cv-mini" style={sbVars}>
          <span className="sb-mini-team" style={fit(sport, { width: 70, charWidth: 0.62, maxHeight: 13, max: 13 })}><Icon name={catIcon} size={12} />{upper(sport)}</span>
          <b className="sb-mini-clock">{time}</b>
          <span className="sb-mini-vs">vs {upper(g.vs.split(' ').pop()!.slice(0, 3))}</span>
        </div>
      )
      break
    }
    case 'dropin': {
      // Generic cover words are translated (Español: "TODO NIVEL", "VEN / YA"); title words stay as written
      const allLevels = upper(t('All levels'))
      const [drop, dropIn] = upper(t('Drop in')).split(' ')
      decor = (
        <svg className="cv-svg court" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="110" y="-2" width="100" height="120" /><circle cx="160" cy="118" r="50" />
            <path d="M20 -2 V60 A140 140 0 0 0 300 60 V-2" /><circle cx="160" cy="270" r="60" />
          </g>
        </svg>
      )
      frame = (
        <div className="cv-frame">
          <span className="di-tape" style={fit(word + ' · ' + allLevels, { width: 56, charWidth: 0.62, maxHeight: 4.2, max: 4.2 })}>{word} · {allLevels}</span>
          <b className="di-big">{drop}<br />{dropIn}</b>
          <div className="di-foot"><span>{upper(short)}</span><span>{timeSpan(e)}</span></div>
        </div>
      )
      mini = <div className="cv-mini"><b className="di-big">{drop}<br />{dropIn}</b><span className="di-strip" style={fit(word, { width: 72, charWidth: 0.62, maxHeight: 12, max: 13 })}><Icon name={catIcon} size={14} />{word}</span></div>
      break
    }
    case 'league': {
      // Big number only when it means something: a race distance (5K) or a format (3-on-3). Owner, Dec 17 2026.
      const num = (e.title.match(/\b(\d+K|\d+-on-\d+)\b/i)?.[1] ?? '').toUpperCase()
      decor = <i className="lg-stripes" />
      frame = (
        <div className="cv-frame">
          {num ? <span className="lg-num">{num}</span> : <span />}
          <div className="lg-text">
            <small>{upper(dayWord(e.start))} · {time} {ampm}</small>
            <b style={fit(short, { charWidth: 0.8, maxHeight: 22 })}>{upper(short)}</b>
          </div>
        </div>
      )
      break
    }
    case 'blueprint': {
      decor = <i className="bp-grid" />
      frame = (
        <div className="cv-frame">
          <span className="bp-label">{upper(t('Workshop'))}</span>
          <b className="bp-title" style={fit(short, { width: 74, charWidth: 0.84, maxHeight: 24 })}>{upper(short)}</b>
          <div className="bp-dim"><i /><span>{t('{n} MIN', { n: minutes })}</span><i /></div>
          <span className="bp-meta">{dayWord(e.start)} / {time} {ampm} / {upper(place.name)}</span>
        </div>
      )
      break
    }
    case 'riso':
      decor = <><i className="rs-blob a" /><i className="rs-blob b" /><i className="rs-dots" /></>
      frame = (
        <div className="cv-frame">
          <span className="rs-label">{upper(dayWord(e.start))} · {time} {ampm}</span>
          <b className="rs-title" data-text={upper(short)} style={fit(short, { charWidth: 0.9, maxHeight: 30 })}>{upper(short)}</b>
          <span className="rs-place">{place.name}</span>
        </div>
      )
      break
    case 'editorial':
      decor = <><i className="ed-cloth" /><i className="ed-spine" /></>
      frame = (
        <div className="cv-frame">
          <span className="ed-top">{upper(place.name)}</span>
          <i className="ed-rule" />
          <b className="ed-title" style={fit(short, { width: 72, charWidth: 0.62, maxHeight: 32, lineHeight: 1 })}>{short}</b>
          <span className="ed-foot"><span>{dayWord(e.start)} · {time} {ampm}</span></span>
        </div>
      )
      break
    case 'topo':
      decor = (
        <svg className="cv-svg topo" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">{contours(variant(e.id, 7)).map((d, i) => <path key={i} d={d} />)}</g>
        </svg>
      )
      frame = (
        <div className="cv-frame">
          <span className="tp-coords">{place.lat.toFixed(4)}° N · {Math.abs(place.lng).toFixed(4)}° W</span>
          <b className="tp-title" style={fit(short, { charWidth: 0.84, maxHeight: 28 })}>{upper(short)}</b>
          <span className="tp-foot"><i className="tp-blaze" />{dayWord(e.start)} · {time} {ampm}</span>
        </div>
      )
      break
    case 'gig':
      decor = <i className="gg-rays" />
      frame = (
        <div className="cv-frame">
          <b className="gg-title" style={fit(short, { width: 62, charWidth: 0.5, maxHeight: 36, lineHeight: 0.85 })}>{upper(short)}</b>
          <span className="gg-strip">{dayWord(e.start)} · {time} {ampm} · {upper(place.name)}</span>
        </div>
      )
      break
    case 'plain':
      // A kind + activity that don't fit, or an "Other" kind: no art, just the category color, title and time
      frame = (
        <div className="cv-frame">
          <span className="pl-top">{upper(e.kindName ?? t(categoryById[e.category].label))}</span>
          <b className="pl-title" style={fit(short, { width: 80, charWidth: 0.62, maxHeight: 30 })}>{short}</b>
          <span className="pl-foot">{dayWord(e.start)} · {time} {ampm}</span>
        </div>
      )
      break
    case 'modern':
      decor = <><i className="md-shape c" /><i className="md-shape s" /><i className="md-shape q" /></>
      frame = (
        <div className="cv-frame">
          <span className="md-top">{upper(place.name)}</span>
          <b className="md-title" style={fit(short, { width: 56, charWidth: 0.62, maxHeight: 28 })}>{short}</b>
          <span className="md-foot">{dayWord(e.start)} {time} {ampm}</span>
        </div>
      )
      break
  }

  return (
    <div className={`cover cv-${style} v${v} ${className ?? ''}`} aria-hidden="true">
      {decor}
      {frame}
      {style !== 'scoreboard' && <span className="cv-badge-wrap">{badge}</span>}
      {mini}
    </div>
  )
}
