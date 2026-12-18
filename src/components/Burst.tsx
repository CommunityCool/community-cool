import { useEffect, useState, type CSSProperties } from 'react'
import { onCelebrate, type Burst as B } from '../celebrate'
import { t } from '../i18n'

// Big "+50" pop with confetti when points are earned.
export function Burst() {
  // Popups take turns (e.g. "Points locked in!" then "Stay bonus"), so one never hides another.
  const [queue, setQueue] = useState<B[]>([])
  const b = queue[0] ?? null
  useEffect(() => onCelebrate((x) => setQueue((q) => [...q, x])), [])
  useEffect(() => {
    if (!b) return
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), b.label.length > 24 ? 3200 : 1900) // longer text stays up longer
    return () => clearTimeout(timer)
  }, [b])
  if (!b) return null
  const colors = ['var(--lime)', 'var(--pink)', 'var(--violet)', 'var(--sky)', '#ffd23d']
  return (
    <div className="burst" key={b.key} role="status" aria-live="polite">
      <div className="burst-core">
        <strong className={b.big ? (t(b.big).length > 14 ? 'word long' : 'word') : ''}>{b.big ? t(b.big) : (b.amount > 0 ? `+${b.amount}` : '+0')}</strong>
        <span>{t(b.label)}</span>
      </div>
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ '--a': `${i * 20}deg`, '--c': colors[i % 5], '--d': `${90 + (i % 3) * 30}px` } as CSSProperties} />
      ))}
    </div>
  )
}
