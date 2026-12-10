// Preset avatars only. Kids never upload photos of themselves.
// Phase 2: an avatar is a style + a color + a frame (src/avatars.ts says which unlock when).
// Drawn in code (SVG), so every combination works at any size.
import { useId } from 'react'
import { colors, lookFromNumber, type AvatarLook } from '../avatars'

const light = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150
}

// A 5×5 mirrored pattern from the teen's initial + color (same every time, like an identicon),
// filled about half way so it always looks like a bold little emblem.
function pixels(seed: string) {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rand = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 }
  const cells: [number, number][] = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
    if (rand() < (x === 2 ? 0.7 : 0.55)) { cells.push([x, y]); if (x < 2) cells.push([4 - x, y]) }
  }
  return cells
}

export function Avatar({ look, n = 0, size = 64, initial = 'J' }: { look?: AvatarLook; n?: number; size?: number; initial?: string }) {
  const l = look ?? lookFromNumber(n)
  const c = colors.find((x) => x.id === l.color) ?? colors[0]
  const id = useId().replace(/:/g, '')
  const g = `url(#g${id})`
  const framed = l.frame !== 'none'
  const R = framed ? 41 : 50 // the picture's radius inside the frame
  const ink = light(c.a) ? '#0b0b12' : '#ffffff'
  const letter = (fill: string, sizePct = 0.95) => (
    <text x="50" y="50" dy=".35em" textAnchor="middle" fontSize={R * sizePct} fontWeight="800" fill={fill}
      style={{ fontStretch: '115%' }}>{initial}</text>
  )

  const art = {
    initial: <><rect width="100" height="100" fill={g} />{letter(ink)}</>,
    mono: <><rect width="100" height="100" fill="#121217" /><circle cx="50" cy="50" r={R - 6} fill="none" stroke={g} strokeWidth="2" opacity=".5" />{letter(g)}</>,
    orbit: (
      <><rect width="100" height="100" fill="#0e0e16" />
        <ellipse cx="50" cy="50" rx="38" ry="14" fill="none" stroke={g} strokeWidth="3" transform="rotate(-25 50 50)" />
        <ellipse cx="50" cy="50" rx="38" ry="14" fill="none" stroke={g} strokeWidth="2" opacity=".55" transform="rotate(40 50 50)" />
        <circle cx="50" cy="50" r="14" fill={g} /><circle cx="80" cy="34" r="4" fill={c.a} /></>
    ),
    pixel: (
      <><rect width="100" height="100" fill="#111116" />
        {pixels(initial + l.color).map(([x, y]) => <rect key={`${x}-${y}`} x={22 + x * 11.5} y={22 + y * 11.5} width="10.5" height="10.5" rx="2" fill={g} />)}</>
    ),
    wave: (
      <><rect width="100" height="100" fill={g} />
        {[38, 54, 70].map((y, i) => <path key={y} d={`M0 ${y} Q 25 ${y - 12} 50 ${y} T 100 ${y} V100 H0Z`} fill="#000" opacity={0.12 + i * 0.08} />)}
        {letter('#fff', 0.7)}</>
    ),
    prism: (
      <><rect width="100" height="100" fill={c.b} />
        <polygon points="0,0 100,0 50,55" fill={c.a} /><polygon points="0,0 50,55 0,100" fill="#fff" opacity=".18" />
        <polygon points="100,0 100,100 50,55" fill="#000" opacity=".2" /><polygon points="0,100 100,100 50,55" fill={c.a} opacity=".55" /></>
    ),
    spark: (
      <><rect width="100" height="100" fill={g} />
        <path d="M56 14 L30 56 H48 L42 86 L70 42 H52 Z" fill={ink} opacity=".9" /></>
    ),
  }[l.style]

  const ring = (stroke: string, extra: object = {}) => <circle cx="50" cy="50" r="46" fill="none" stroke={stroke} strokeWidth="5" {...extra} />
  const frame = {
    none: null,
    ring: ring(g),
    dash: ring(g, { strokeDasharray: '7 5', strokeLinecap: 'round' }),
    neon: <>{ring(c.a, { filter: `url(#n${id})`, opacity: 0.9 })}{ring('#fff', { strokeWidth: 1.5 })}</>,
    stars: <>{ring(g, { strokeWidth: 3 })}{[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M50 0 L52.2 4.8 L57 7 L52.2 9.2 L50 14 L47.8 9.2 L43 7 L47.8 4.8Z" fill={c.a} transform={`rotate(${a} 50 50)`} />))}</>,
    hex: <polygon points="50,2 92,26 92,74 50,98 8,74 8,26" fill="none" stroke={g} strokeWidth="5" strokeLinejoin="round" />,
    crown: <>{ring('#ffd76a', { strokeWidth: 4 })}<circle cx="50" cy="50" r="49" fill="none" stroke="#c48a12" strokeWidth="1.5" />
      <path d="M38 9 L42 1 L50 7 L58 1 L62 9 Z" fill="#ffd76a" stroke="#c48a12" strokeWidth="1" /></>,
    frost: <>{ring('#9be7ff', { strokeWidth: 3 })}{Array.from({ length: 12 }, (_, i) => (
      <g key={i} transform={`rotate(${i * 30} 50 50)`} stroke="#e6f9ff" strokeWidth="2" strokeLinecap="round">
        <line x1="50" y1="1" x2="50" y2="8" /><line x1="47" y1="3" x2="50" y2="5.5" /><line x1="53" y1="3" x2="50" y2="5.5" /></g>))}</>,
  }[l.frame]

  return (
    <svg className="avatar-svg" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" data-look={`${l.style}/${l.color}/${l.frame}`}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.a} /><stop offset="1" stopColor={c.b} /></linearGradient>
        <clipPath id={`c${id}`}>{l.frame === 'hex' ? <polygon points="50,9 85,29 85,71 50,91 15,71 15,29" /> : <circle cx="50" cy="50" r={R} />}</clipPath>
        <filter id={`n${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      <g clipPath={`url(#c${id})`}>{art}</g>
      {frame}
    </svg>
  )
}
