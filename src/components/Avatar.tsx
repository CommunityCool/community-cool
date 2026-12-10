// Preset avatars only. Kids never upload photos of themselves.
const designs = [
  { bg: ['#c6ff3d', '#2ee6c5'], d: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z' }, // bolt
  { bg: ['#ff3d8b', '#8b5cff'], d: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1Z' }, // star
  { bg: ['#3dd6ff', '#8b5cff'], d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM2 14c5-3 15-5 20-6' }, // planet
  { bg: ['#ff9f2e', '#ff3d8b'], d: 'M12 22c-4 0-7-3-7-7 0-5 5-7 5-13 3 2 6 5 6 9 1-1 2-2 2-4 2 2 1 6 1 8 0 4-3 7-7 7Z' }, // flame
  { bg: ['#2ee6c5', '#3dd6ff'], d: 'M2 14c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 19c3 0 3-3 6-3s3 3 6 3 3-3 6-3' }, // waves
  { bg: ['#ffd23d', '#ff9f2e'], d: 'M2 20 9 8l4 6 3-4 6 10Z' }, // mountains
  { bg: ['#b07cff', '#ff3d8b'], d: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z' }, // music
  { bg: ['#c6ff3d', '#ffd23d'], d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18' }, // ball
]
export const avatarCount = designs.length

export function Avatar({ n, size = 64 }: { n: number; size?: number }) {
  const a = designs[n % designs.length]
  const id = `av-${n}`
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="avatar">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a.bg[0]} />
          <stop offset="1" stopColor={a.bg[1]} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${id})`} />
      <g transform="translate(14 14) scale(1.5)">
        <path d={a.d} fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
