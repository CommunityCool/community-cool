import type { Tab, TabId } from '../roles'
import { Icon } from './Icon'
import { t as tr } from '../i18n'

// Tab labels are data (src/roles.ts): translated here. "Check in" is also a button ("Hacer check-in"), so the tab
// has its own key for its short Spanish ("Check-in"); in English it stays "Check in".
export function tabLabel(tab: Tab) {
  if (tab.id === 'checkin') { const s = tr('Check in (tab)'); if (s !== 'Check in (tab)') return s }
  return tr(tab.label)
}

export function TabBar({ tabs, active, onPick }: { tabs: Tab[]; active: TabId; onPick: (t: TabId) => void }) {
  return (
    <nav className="tabbar" aria-label={tr('Main')}>
      {tabs.map((t) => (
        <button key={t.id} className={'tab' + (t.id === active ? ' on' : '')}
          aria-current={t.id === active ? 'page' : undefined} onClick={() => onPick(t.id)}>
          <Icon name={t.icon} />
          <span>{tabLabel(t)}</span>
        </button>
      ))}
    </nav>
  )
}
