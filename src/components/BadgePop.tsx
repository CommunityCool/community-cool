import { useEffect } from 'react'
import type { BadgeId } from '../progress'
import { useProgress } from '../useProgress'
import { BadgeArt } from './BadgeArt'
import { t } from '../i18n'

// "Badge unlocked!" card that drops in for a few seconds.
export function BadgePop({ id, onClose, onSee }: { id: string; onClose: () => void; onSee: () => void }) {
  const b = useProgress().badges.find((x) => x.id === id)
  useEffect(() => {
    const t = setTimeout(onClose, 4500)
    return () => clearTimeout(t)
  }, [onClose])
  if (!b) return null
  return (
    <div className="badge-pop" role="status">
      <BadgeArt id={id as BadgeId} earned size={64} />
      <div>
        <small>{t('Badge unlocked!')}</small>
        <strong>{t(b.name)}</strong>
        <span>{t(b.how)}</span>
      </div>
      <button className="btn sm primary" onClick={onSee}>{t('See')}</button>
    </div>
  )
}
