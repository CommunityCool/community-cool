import { useState } from 'react'
import { roles, type Role } from '../roles'
import { resetDemo } from '../demoState'
import { Icon } from './Icon'
import { LanguagePicker } from './LanguagePicker'
import { t } from '../i18n'

// The "Viewing as" menu: switch person, or reset the whole demo.
export function RoleSheet({ current, onPick, onClose }: { current: Role; onPick: (r: Role) => void; onClose: () => void }) {
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('Viewing as')} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        {!confirmReset ? (
          <>
            <h2>{t('Viewing as')}</h2>
            <div className="role-list">
              {roles.map((r) => (
                <button key={r.id} className={'role' + (r.id === current ? ' on' : '')} onClick={() => onPick(r.id)}>
                  <span className={'role-dot ' + r.id}>{t(r.label)[0]}</span>
                  <span className="role-text">
                    <strong>{t(r.label)}</strong>
                    <small>{t(r.who)}</small>
                  </span>
                </button>
              ))}
            </div>
            <LanguagePicker />
            <button className="btn ghost wide" onClick={() => setConfirmReset(true)}>
              <Icon name="reset" size={18} /> {t('Reset demo')}
            </button>
          </>
        ) : (
          <>
            <h2>{t('Reset the demo?')}</h2>
            <p className="muted">{t('All points, check-ins and prizes go back to the start. Use this before each meeting.')}</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirmReset(false)}>{t('Cancel')}</button>
              <button className="btn danger" onClick={() => { resetDemo(); onClose() }}>{t('Reset')}</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
