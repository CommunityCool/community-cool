import type { BadgeId } from '../progress'
import { Icon } from './Icon'

// Badges: a flat ring with one icon from the app's icon set. Grey when locked.
const looks: Record<BadgeId, { color: string; icon: string }> = {
  first: { color: '#c6ff3d', icon: 'tick' },
  code: { color: '#ff3d8b', icon: 'hash' },
  explorer: { color: '#3dd6ff', icon: 'compass' },
  streak3: { color: '#ff8a3d', icon: 'flame' },
  stayer: { color: '#a98bff', icon: 'clock' },
  prize: { color: '#ffd23d', icon: 'gift' },
  welcome: { color: '#3dffb0', icon: 'wave' },
}

export function BadgeArt({ id, earned, size = 64 }: { id: BadgeId; earned: boolean; size?: number }) {
  const l = looks[id]
  return (
    <span className={'badge-art' + (earned ? ' on' : '')} style={{ width: size, height: size, '--bc': l.color } as React.CSSProperties} aria-hidden="true">
      <Icon name={l.icon} size={Math.round(size * 0.42)} />
    </span>
  )
}
