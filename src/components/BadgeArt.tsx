import { useId } from 'react'
import type { BadgeId } from '../progress'

// Glossy round badges, same lighting as the event pictures. Locked ones are grey.
const looks: Record<BadgeId, { a: string; b: string; icon: string }> = {
  first: { a: '#d8ff7a', b: '#5fae00', icon: 'M8 12.5l3 3 5.5-7' }, // check mark
  code: { a: '#ff9ac6', b: '#c8135f', icon: 'M7 9.5h10M7 14.5h10M10.5 6l-1.5 12M15 6l-1.5 12' }, // #
  explorer: { a: '#8ff0ff', b: '#1279b8', icon: 'M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm2.6 3.9-1.5 3.7-3.7 1.5 1.5-3.7 3.7-1.5Z' }, // compass
  streak3: { a: '#ffd27a', b: '#e2551b', icon: 'M12 19c2.8 0 5-1.9 5-5 0-3.2-2.8-5-2.8-7.8-1.8 1-2.8 2.8-2.8 4.6-.7-.6-1-1.7-1-2.7C8.6 9.5 7 11.6 7 14c0 3.1 2.2 5 5 5Z' }, // flame
  stayer: { a: '#c9b5ff', b: '#5b3ff0', icon: 'M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM12 8.5V12l2.5 1.6' }, // clock
  prize: { a: '#fff09a', b: '#d18f00', icon: 'M6 11h12v7H6zM5 8h14v3H5zM12 8v10M12 8s-1.5-3-3.5-2.2S9.5 8 12 8Zm0 0s1.5-3 3.5-2.2S14.5 8 12 8Z' }, // gift
}

export function BadgeArt({ id, earned, size = 64 }: { id: BadgeId; earned: boolean; size?: number }) {
  const p = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const l = looks[id]
  const [a, b] = earned ? [l.a, l.b] : ['#5a5a6e', '#2a2a38']
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <radialGradient id={p} cx=".35" cy=".3" r=".85"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>
      </defs>
      <circle cx="12" cy="12.6" r="10.6" fill="#0006" />
      <circle cx="12" cy="12" r="10.6" fill={`url(#${p})`} />
      <circle cx="12" cy="12" r="8.6" fill="none" stroke="#fff" strokeOpacity={earned ? 0.55 : 0.18} strokeWidth="0.9" strokeDasharray="1.2 1.1" />
      <path d={l.icon} fill="none" stroke={earned ? '#fff' : '#ffffff55'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="8.4" cy="6.6" rx="3.6" ry="1.8" fill="#fff" opacity={earned ? 0.45 : 0.12} transform="rotate(-30 8.4 6.6)" />
    </svg>
  )
}
