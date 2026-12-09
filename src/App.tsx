import { useEffect, useState } from 'react'
import { currentCommunity } from './community/sun-prairie'
import { updateDemo, useDemo } from './demoState'
import { roles, tabsByRole, type Role, type TabId } from './roles'
import { Icon } from './components/Icon'
import { RoleSheet } from './components/RoleSheet'
import { TabBar } from './components/TabBar'
import { Placeholder } from './screens/Placeholder'
import { Explore } from './screens/Explore'

export default function App() {
  const demo = useDemo()
  const tabs = tabsByRole[demo.role]
  const [tabId, setTabId] = useState<TabId>(tabs[0].id)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0]
  const role = roles.find((r) => r.id === demo.role)!

  function pickRole(r: Role) {
    updateDemo((s) => ({ ...s, role: r }))
    setTabId(tabsByRole[r][0].id)
    setSheetOpen(false)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">Community <span className="accent">Cool</span></span>
          <span className="city">{currentCommunity.name}, {currentCommunity.state}</span>
        </div>
        <button className={'viewing ' + demo.role} onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          <small>Viewing as</small>
          <span>{role.label} <Icon name="chevron" size={16} /></span>
        </button>
      </header>
      <div className="demo-tag">SAMPLE DATA — DEMO ONLY</div>

      <main className="screen" key={demo.role + tab.id}>
        {tab.id === 'explore' ? (
          <Explore onOpen={(e) => setToast(`“${e.title}” page comes in Step 3`)} />
        ) : (
          <Placeholder tab={tab} />
        )}
      </main>

      <TabBar tabs={tabs} active={tab.id} onPick={setTabId} />

      {toast && <div className="toast" role="status">{toast}</div>}

      {sheetOpen && (
        <RoleSheet current={demo.role} onPick={pickRole} onClose={() => setSheetOpen(false)} />
      )}
    </div>
  )
}
