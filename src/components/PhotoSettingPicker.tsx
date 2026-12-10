import { photoSettings } from '../data/family'
import type { KidId } from '../data/family'
import { updateDemo, useDemo } from '../demoState'

export function PhotoSettingPicker({ kid, name }: { kid: KidId; name: string }) {
  const demo = useDemo()
  const cur = demo.photoSettings[kid]
  return (
    <fieldset className="photo-set">
      <legend>Photos of {name.split(' ')[0]} at events</legend>
      {photoSettings.map((o) => (
        <label key={o.id} className={'ps-opt' + (cur === o.id ? ' on' : '')}>
          <input type="radio" name={`photo-${kid}`} checked={cur === o.id}
            onChange={() => updateDemo((s) => ({ ...s, photoSettings: { ...s.photoSettings, [kid]: o.id } }))} />
          <span><strong>{o.label}</strong><small>{o.detail}</small></span>
        </label>
      ))}
    </fieldset>
  )
}
