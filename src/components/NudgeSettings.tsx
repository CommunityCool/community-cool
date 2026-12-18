import { updateDemo, useDemo } from '../demoState'
import { quietHours } from '../community/sun-prairie'
import { nudgeKinds } from '../nudges'
import { Icon } from './Icon'
import { fmtTime, zoned } from '../tz'
import { t } from '../i18n'

// Quiet hours in Sun Prairie time, in the app's language (a function, so it follows English / Español)
const clock = (m: number) => fmtTime(zoned(2026, 0, 1, Math.floor(m / 60), m % 60))
export const quietText = () => t('Never during school ({from}–{until} on weekdays) or after {night}. At most 1 “new one posted” alert a week.',
  { from: clock(quietHours.schoolFrom), until: clock(quietHours.schoolUntil), night: clock(quietHours.nightFrom) })

// Parent's switches for each kind of nudge Jordan can get.
export function NudgeSettings({ name }: { name: string }) {
  const demo = useDemo()
  const first = name.split(' ')[0]
  return (
    <div className="nudge-settings">
      <h3><Icon name="bell" size={16} /> {t('Notifications {name} can get', { name: first })}</h3>
      <p className="muted small">{quietText()}</p>
      {nudgeKinds.map((k) => {
        const on = demo.nudgePrefs[k.id]
        return (
          <label key={k.id} className={'ps-opt toggle' + (on ? ' on' : '')}>
            <input type="checkbox" checked={on} onChange={() => updateDemo((s) => ({ ...s, nudgePrefs: { ...s.nudgePrefs, [k.id]: !on } }))} />
            <span><strong>{t(k.label)}</strong><small>{t(k.example)}</small></span>
          </label>
        )
      })}
    </div>
  )
}
