import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { t } from '../i18n'

// Shown only on wide screens (laptop / projector): a QR code so people in the
// room can open the demo on their own phones.
export function DeskNote() {
  const [qr, setQr] = useState('')
  const url = location.origin + location.pathname
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#111111', light: '#ffffff' } }).then(setQr).catch(() => setQr(''))
  }, [url])
  return (
    <aside className="desk-note" aria-label={t('Open on your phone')}>
      <p className="dn-title">Community <span className="accent">Cool</span></p>
      <p>{t('Best on a phone. Scan to try it yourself:')}</p>
      <div className="qr-box" dangerouslySetInnerHTML={{ __html: qr }} />
      <p className="dn-url">{url.replace(/^https?:\/\//, '')}</p>
      <p className="muted small">{t('Sample data only. Nothing you do is sent anywhere; it stays on your phone.')}</p>
    </aside>
  )
}
