// A hexagon badge for each level. Colors climb from cool to hot to gold.
export const levelColors = ['#8a93b8', '#3dd6ff', '#2ee6c5', '#c6ff3d', '#ffd23d', '#ff9f2e', '#ff3d8b', '#b07cff']

export function LevelBadge({ index, size = 48, locked = false }: { index: number; size?: number; locked?: boolean }) {
  const c = levelColors[index] ?? '#fff'
  const id = `lb-${index}-${locked ? 'l' : 'u'}`
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="level-badge">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={locked ? '#3a3a50' : c} />
          <stop offset="1" stopColor={locked ? '#22223a' : index === 7 ? '#ffd23d' : '#1a1a2e'} />
        </linearGradient>
      </defs>
      <path d="M24 2 43 13v22L24 46 5 35V13Z" fill={`url(#${id})`} stroke={locked ? '#4a4a64' : '#fff8'} strokeWidth="2" />
      <text x="24" y="31" textAnchor="middle" fontFamily="Archivo Variable, sans-serif" fontWeight="800" fontSize="20"
        fill={locked ? '#6a6a84' : '#111'}>{index + 1}</text>
    </svg>
  )
}
