import { updateDemo, useDemo } from '../demoState'
import { quietHours } from '../community/sun-prairie'
import { nudgeKinds } from '../nudges'
import { Icon } from './Icon'

const clock = (m: number) => new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
export const quietText = `Never during school (${clock(quietHours.schoolFrom)}–${clock(quietHours.schoolUntil)} on weekdays) or after ${clock(quietHours.nightFrom)}. At most 1 “new one posted” alert a week.`

// Parent's switches for each kind of nudge Jordan can get.
export function NudgeSettings({ name }: { name: string }) {
  const demo = useDemo()
  const first = name.split(' ')[0]
  return (
    <div className="nudge-settings">
      <h3><Icon name="bell" size={16} /> Notifications {first} can get</h3>
      <p className="muted small">{quietText}</p>
      {nudgeKinds.map((k) => {
        const on = demo.nudgePrefs[k.id]
        return (
          <label key={k.id} className={'ps-opt toggle' + (on ? ' on' : '')}>
            <input type="checkbox" checked={on} onChange={() => updateDemo((s) => ({ ...s, nudgePrefs: { ...s.nudgePrefs, [k.id]: !on } }))} />
            <span><strong>{k.label}</strong><small>{k.example}</small></span>
          </label>
        )
      })}
    </div>
  )
}
