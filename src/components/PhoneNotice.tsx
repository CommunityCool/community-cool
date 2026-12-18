import { useEffect, useState } from 'react'
import { onNotice, type Notice } from '../notice'
import { Icon } from './Icon'
import { t } from '../i18n'

// A phone-style notification that slides down from the top (sample only).
export function PhoneNotice({ onOpen }: { onOpen: (eventId: string) => void }) {
  const [n, setN] = useState<Notice | null>(null)
  useEffect(() => onNotice(setN), [])
  useEffect(() => {
    if (!n) return
    const t = setTimeout(() => setN(null), 7000)
    return () => clearTimeout(t)
  }, [n])
  if (!n) return null
  return (
    <div className="notice" role="status" key={n.key}>
      <button className="notice-body" onClick={() => { if (n.eventId) onOpen(n.eventId); setN(null) }}>
        <img src="./favicon.svg" alt="" width={38} height={38} />
        <span className="notice-text">
          <span className="notice-top"><b>COMMUNITY COOL</b><small>{t('now · sample')}</small></span>
          <strong>{n.title}</strong>
          <span>{n.body}</span>
          {n.sample && <small className="notice-sample">{n.sample}</small>}
        </span>
      </button>
      <button className="notice-x" onClick={() => setN(null)} aria-label={t('Dismiss')}><Icon name="x" size={16} /></button>
    </div>
  )
}
