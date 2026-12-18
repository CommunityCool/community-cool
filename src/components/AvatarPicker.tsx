import { useState } from 'react'
import { colors, frames, isUnlocked, styles, unlockLabel, type AvatarLook, type Unlock } from '../avatars'
import { currentSeason } from '../season'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { t } from '../i18n'

type Tab = 'style' | 'color' | 'frame'

// Build your avatar: style, color, frame. Locked items are shown (dimmed, with a lock) so kids see
// what's coming; tapping one says how to unlock it.
export function AvatarPicker({ look, levelIndex, seasonSteps, initial, onPick, onClose }: {
  look: AvatarLook; levelIndex: number; seasonSteps: string[]; initial: string
  onPick: (l: AvatarLook) => void; onClose: () => void
}) {
  const [tab, setTab] = useState<Tab>('style')
  const [hint, setHint] = useState<string | null>(null)
  const list = tab === 'style' ? styles : tab === 'color' ? colors : frames
  const open = (u: Unlock) => isUnlocked(u, levelIndex, seasonSteps)
  const howTo = (u: Unlock) => {
    if ('level' in u) return t('Unlocks at {what}', { what: unlockLabel(u) })
    const r = currentSeason.track.find((x) => x.step === u.step)
    return t('{season} reward: reach {n} points this season', { season: t(currentSeason.name), n: r?.points ?? '?' })
  }
  const total = styles.length + colors.length + frames.length
  const have = [...styles, ...colors, ...frames].filter((x) => open(x.unlock)).length
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Your avatar')} onClick={onClose}>
      <div className="sheet av-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <div className="av-preview">
          <Avatar look={look} size={104} initial={initial} />
          <div>
            <h2>{t('Your avatar')}</h2>
            <p className="muted small">{t('{n} of {total} unlocked. Level up to unlock more. No photos of you, ever.', { n: have, total })}</p>
          </div>
        </div>
        <div className="seg av-tabs" role="tablist">
          {(['style', 'color', 'frame'] as Tab[]).map((x) => (
            <button key={x} role="tab" aria-selected={tab === x} className={tab === x ? 'on' : ''} onClick={() => { setTab(x); setHint(null) }}>
              {x === 'style' ? t('Style') : x === 'color' ? t('Color') : t('Frame')}
            </button>
          ))}
        </div>
        <div className="av-grid">
          {list.map((item) => {
            const ok = open(item.unlock)
            const next = { ...look, [tab]: item.id } as AvatarLook
            const on = look[tab] === item.id
            return (
              <button key={item.id} className={'av-item' + (on ? ' on' : '') + (ok ? '' : ' locked')} aria-pressed={on}
                aria-label={ok ? t(item.name) : t('{name}, locked. {how}', { name: t(item.name), how: howTo(item.unlock) })}
                onClick={() => (ok ? (onPick(next), setHint(null)) : setHint(t('{name}: {how}', { name: t(item.name), how: howTo(item.unlock) })))}>
                <Avatar look={next} size={56} initial={initial} />
                <span>{t(item.name)}</span>
                {!ok && <small className="av-lock"><Icon name="lock" size={11} /> {'level' in item.unlock ? t('Lv {n}', { n: item.unlock.level + 1 }) : t('Season')}</small>}
              </button>
            )
          })}
        </div>
        <p className="av-hint muted small" role="status">{hint ?? t('Tap a locked one to see how to unlock it.')}</p>
        <button className="btn primary wide" onClick={onClose}>{t('Done')}</button>
      </div>
    </div>
  )
}
