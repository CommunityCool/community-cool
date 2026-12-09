import type { Tab } from '../roles'
import { Icon } from '../components/Icon'

// Stand-in screen until the real one is built.
export function Placeholder({ tab }: { tab: Tab }) {
  return (
    <div className="placeholder">
      <div className="ph-icon"><Icon name={tab.icon} size={40} /></div>
      <h1>{tab.label}</h1>
      <p className="muted">This screen gets built in {tab.comingIn}.</p>
    </div>
  )
}
