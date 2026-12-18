import { updateDemo, useDemo } from '../demoState'
import { quietHours } from '../community/sun-prairie'
import { canSend, whyText } from '../nudges'
import { checkOpens, notifKinds, reminderNotice, reminderTimes, type NotifKind } from '../plans'
import { categories } from '../data/categories'
import { placeById } from '../data/places'
import { categoryIcon } from '../scenes'
import { useEvents } from '../useEvents'
import { showNotice } from '../notice'
import { quietText } from './NudgeSettings'
import { newPostedNotice, sampleLine, stillGoingNotice, triedCats } from '../useNudges'
import { Icon } from './Icon'
import { t } from '../i18n'

// Me → Settings → Notifications (owner, Dec 2026): one on/off switch and the three kinds.
// In the demo they show as banners styled like a phone notification (real push: pre-launch list).
export function NudgeCard() {
  const demo = useDemo()
  const events = useEvents()
  const now = Date.now()
  const n = demo.notif
  const upcoming = events.filter((e) => e.start.getTime() > now)
  const set = (f: (p: typeof n) => typeof n) => updateDemo((s) => ({ ...s, notif: f(s.notif), notifAsked: true }))
  const preview = (k: NotifKind) => {
    const e = upcoming.find((x) => demo.going.includes(x.id)) ?? upcoming[0]
    // Previews are labeled "Sample · this would arrive at …" (owner, Dec 18 2026), in Sun Prairie time.
    if (k === 'reminders') {
      const at = reminderTimes(e).hour
      return { ...reminderNotice(e, 'hour', at, placeById[e.placeId].name), sample: sampleLine(at, now) }
    }
    if (k === 'stillGoing') {
      const l = upcoming.find((x) => x.capacity) ?? e
      return stillGoingNotice(l, l.start.getTime() - 2 * 3600000, sampleLine(checkOpens(l, 0), now))
    }
    const tried = triedCats(demo, events)
    return { ...newPostedNotice(upcoming.find((x) => tried.includes(x.category)) ?? e), sample: t('Sample · this would arrive when a new one is posted') }
  }
  const status = canSend('reminders', now, demo.nudgesSent, demo.nudgePrefs, quietHours)
  const tried = triedCats(demo, events)
  return (
    <section className="nudge-card" id="notif-settings">
      <h2 className="me-h2">{t('Notifications')}</h2>
      <label className={'ps-opt toggle nc-main' + (n.on ? ' on' : '')}>
        <input type="checkbox" checked={n.on} onChange={() => set((p) => ({ ...p, on: !p.on }))} />
        <span><strong>{n.on ? t('On') : t('Off')}</strong><small>{n.on ? quietText() : t('Turn on to get reminders for every event automatically.')}</small></span>
      </label>
      {n.on && <p className="nc-status"><Icon name={status.ok ? 'bell' : 'bell-off'} size={16} /> {t('Right now: {status}', { status: whyText(status) })}</p>}
      <ul className="nc-list">
        {notifKinds.map((k) => {
          const parentOff = !demo.nudgePrefs[k.id]
          const on = n.on && n.kinds[k.id] && !parentOff
          return (
            <li key={k.id} className={on ? '' : 'off'}>
              <label className="nc-kind">
                <input type="checkbox" checked={n.kinds[k.id] && !parentOff} disabled={!n.on || parentOff}
                  onChange={() => set((p) => ({ ...p, kinds: { ...p.kinds, [k.id]: !p.kinds[k.id] } }))} />
                <span><strong>{t(k.label)}</strong><small>{parentOff ? t('Turned off by your parent') : t(k.example)}</small></span>
              </label>
              <button className="btn sm demo-btn" disabled={!on} onClick={() => { window.scrollTo(0, 0); showNotice(preview(k.id)) }}>{t('Demo: show')}</button>
            </li>
          )
        })}
      </ul>
      {n.on && n.kinds.newPosted && (
        <div className="nc-cats" role="group" aria-label={t('New events: pick kinds')}>
          <small className="muted">{t('New ones posted, for kinds you’ve been to:')}</small>
          {tried.length === 0 && <small className="muted"> {t('none yet (check in somewhere first)')}</small>}
          {categories.filter((c) => tried.includes(c.id)).map((c) => {
            const on = !n.offCats.includes(c.id)
            return (
              <button key={c.id} className={'chip sm' + (on ? ' on' : '')} aria-pressed={on}
                onClick={() => set((p) => ({ ...p, offCats: on ? [...p.offCats, c.id] : p.offCats.filter((x) => x !== c.id) }))}>
                <Icon name={categoryIcon[c.id]} size={14} /> {t(c.label)}
              </button>
            )
          })}
        </div>
      )}
      <p className="muted small">{t('Your parent can also switch kinds off. On iPhone, real notifications need the app added to the Home Screen.')}</p>
    </section>
  )
}
