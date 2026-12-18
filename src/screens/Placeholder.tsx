import type { Tab } from '../roles'
import { Icon } from '../components/Icon'
import { tabLabel } from '../components/TabBar'
import { t } from '../i18n'

// Stand-in screen until the real one is built.
export function Placeholder({ tab }: { tab: Tab }) {
  return (
    <div className="placeholder">
      <div className="ph-icon"><Icon name={tab.icon} size={40} /></div>
      <h1>{tabLabel(tab)}</h1>
      <p className="muted">{t('This screen gets built in {step}.', { step: t(tab.comingIn) })}</p>
    </div>
  )
}
