import { setLang, t, useLang } from '../i18n'

// Language: English / Español (owner, Dec 18 2026). Saved on this device, applies right away (no reload).
// Each choice is written in its own language, so anyone can find theirs.
export function LanguagePicker() {
  const lang = useLang()
  return (
    <section className="lang-pick" id="language">
      <h2 className="me-h2">{t('Language')}</h2>
      <div className="seg" role="radiogroup" aria-label={t('Language')}>
        <button role="radio" aria-checked={lang === 'en'} lang="en" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
        <button role="radio" aria-checked={lang === 'es'} lang="es" className={lang === 'es' ? 'on' : ''} onClick={() => setLang('es')}>Español</button>
      </div>
      {lang === 'es' && <p className="muted small lang-note">Vista previa en español: aún no revisada por un hablante nativo.</p>}
    </section>
  )
}
