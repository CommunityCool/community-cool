import type { Tab, TabId } from '../roles'
import { Icon } from './Icon'

export function TabBar({ tabs, active, onPick }: { tabs: Tab[]; active: TabId; onPick: (t: TabId) => void }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map((t) => (
        <button key={t.id} className={'tab' + (t.id === active ? ' on' : '')}
          aria-current={t.id === active ? 'page' : undefined} onClick={() => onPick(t.id)}>
          <Icon name={t.icon} />
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
