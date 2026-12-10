import { useEffect, useState, type CSSProperties } from 'react'
import { onCelebrate, type Burst as B } from '../celebrate'

// Big "+50" pop with confetti when points are earned.
export function Burst() {
  const [b, setB] = useState<B | null>(null)
  useEffect(() => onCelebrate(setB), [])
  useEffect(() => {
    if (!b) return
    const t = setTimeout(() => setB(null), 1900)
    return () => clearTimeout(t)
  }, [b])
  if (!b) return null
  const colors = ['var(--lime)', 'var(--pink)', 'var(--violet)', 'var(--sky)', '#ffd23d']
  return (
    <div className="burst" key={b.key} role="status" aria-live="polite">
      <div className="burst-core">
        <strong className={b.big ? 'word' : ''}>{b.big ?? (b.amount > 0 ? `+${b.amount}` : '+0')}</strong>
        <span>{b.label}</span>
      </div>
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ '--a': `${i * 20}deg`, '--c': colors[i % 5], '--d': `${90 + (i % 3) * 30}px` } as CSSProperties} />
      ))}
    </div>
  )
}
