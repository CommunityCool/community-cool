import { levels } from '../rules'
import { LevelBadge } from './LevelBadge'
import { unlocksAtLevel } from '../avatars'
import { Icon } from './Icon'
import { t } from '../i18n'

export function LevelUp({ index, onClose }: { index: number; onClose: () => void }) {
  const next = levels[index + 1]
  return (
    <div className="overlay levelup" role="dialog" aria-modal="true" aria-label={t('Level up')} onClick={onClose}>
      <div className="lu-card" onClick={(e) => e.stopPropagation()}>
        <div className="lu-rays" />
        <p className="lu-kicker">{t('Level up!')}</p>
        <div className="lu-badge"><LevelBadge index={index} size={132} /></div>
        <h2>{/^[AEIOU]/.test(levels[index].name) ? t('You’re now an {level}', { level: t(levels[index].name) }) : t('You’re now a {level}', { level: t(levels[index].name) })}</h2>
        <p className="muted">
          {next ? t('Next up: {level} at {n} pts', { level: t(next.name), n: next.minPoints.toLocaleString() }) : t('You reached the top level. Legendary!')}
        </p>
        {unlocksAtLevel(index).length > 0 && (
          <p className="lu-unlocks"><Icon name="sparkles" size={16} /> {t('New for your avatar: {list}', { list: unlocksAtLevel(index).join(' · ') })}</p>
        )}
        <button className="btn primary big wide" onClick={onClose}>{t('Let’s go')}</button>
      </div>
    </div>
  )
}
