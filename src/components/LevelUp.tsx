import { levels } from '../rules'
import { LevelBadge } from './LevelBadge'
import { unlocksAtLevel } from '../avatars'
import { Icon } from './Icon'

export function LevelUp({ index, onClose }: { index: number; onClose: () => void }) {
  const next = levels[index + 1]
  return (
    <div className="overlay levelup" role="dialog" aria-modal="true" aria-label="Level up" onClick={onClose}>
      <div className="lu-card" onClick={(e) => e.stopPropagation()}>
        <div className="lu-rays" />
        <p className="lu-kicker">Level up!</p>
        <div className="lu-badge"><LevelBadge index={index} size={132} /></div>
        <h2>You’re now {/^[AEIOU]/.test(levels[index].name) ? 'an' : 'a'} {levels[index].name}</h2>
        <p className="muted">
          {next ? `Next up: ${next.name} at ${next.minPoints.toLocaleString()} pts` : 'You reached the top level. Legendary!'}
        </p>
        {unlocksAtLevel(index).length > 0 && (
          <p className="lu-unlocks"><Icon name="sparkles" size={16} /> New for your avatar: {unlocksAtLevel(index).join(' · ')}</p>
        )}
        <button className="btn primary big wide" onClick={onClose}>Let’s go</button>
      </div>
    </div>
  )
}
