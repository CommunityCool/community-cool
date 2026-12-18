import { useEvents } from './useEvents'
import { useEffect, useRef, useState } from 'react'
import { installSheetDrag } from './sheetDrag'
import { currentCommunity } from './community/sun-prairie'
import { updateDemo, useDemo } from './demoState'
import { showNotice } from './notice'
import { roles, tabsByRole, type Role, type TabId } from './roles'
import { Icon } from './components/Icon'
import { RoleSheet } from './components/RoleSheet'
import { TabBar } from './components/TabBar'
import { Placeholder } from './screens/Placeholder'
import { Explore } from './screens/Explore'
import { EventPage } from './screens/EventPage'
import { tick } from './checkout'
import { MapScreen } from './screens/MapScreen'
import { CheckInScreen } from './screens/CheckInScreen'
import { CheckInSheet } from './components/CheckInSheet'
import { Burst } from './components/Burst'
import { levelFor } from './points'
import { MeScreen, type MeTab } from './screens/MeScreen'
import { StoreScreen } from './screens/StoreScreen'
import { KidsScreen } from './screens/KidsScreen'
import { HostEvents } from './screens/HostEvents'
import { SubmitScreen } from './screens/SubmitScreen'
import { MyShop, SponsorStats } from './screens/SponsorScreen'
import { LiveCodeScreen } from './screens/LiveCodeScreen'
import { QueueScreen } from './screens/QueueScreen'
import { SafetyScreen } from './screens/SafetyScreen'
import { LevelUp } from './components/LevelUp'
import { DeskNote } from './components/DeskNote'
import { onGoing, type Who } from './going'
import { pushStep } from './useBackStep'
import { GoingSheet } from './components/GoingSheet'
import { useNudges } from './useNudges'
import { PhoneNotice } from './components/PhoneNotice'
import { BadgePop } from './components/BadgePop'
import { useProgress } from './useProgress'
import { setFormal, t, useLang } from './i18n'

export default function App() {
  const demo = useDemo()
  const lang = useLang() // English / Español: the whole app re-renders in the new language right away
  setFormal(demo.role !== 'teen') // Spanish: tú for teens, usted for parents, hosts, approvers and sponsors
  const tabs = tabsByRole[demo.role]
  const [tabId, setTabId] = useState<TabId>(tabs[0].id)
  const [meTab, setMeTab] = useState<MeTab>('progress')
  const openMe = (t: MeTab, focus?: string) => {
    setMeTab(t); setTabId('me')
    // e.g. the season tile on Explore jumps straight to the season card
    if (focus) setTimeout(() => document.querySelector(focus)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 150)
  }
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  // The open event lives in the address (#event-<id>), so the phone's
  // back gesture closes it, and a link can open an event directly.
  // It is one step in the history, like every full page (src/useBackStep.ts): ← steps back, never adds a step.
  const events = useEvents()
  const readHash = () => (location.hash.startsWith('#event-') ? location.hash.slice(7) : null)
  const [openId, setOpenId] = useState<string | null>(readHash)
  useEffect(() => installSheetDrag(), []) // swipe down to close any bottom sheet
  useEffect(() => {
    // Opened straight from a link (#event-…): put Home underneath, so ← and the swipe go back Home.
    const id = readHash()
    if (id && !history.state?.ccEvent) {
      history.replaceState(null, '', location.pathname + location.search)
      pushStep({ ccEvent: id }, '#event-' + id)
    }
    // Swipe right from the left edge = the phone's own "back" (iPhone Safari, Home Screen app, Android),
    // which steps back through this history, so the event page closes. Listen to both events: on some iPhones
    // only one of them fires after a swipe.
    const onHash = () => setOpenId(readHash())
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('popstate', onHash) }
  }, [])
  const openEvent = events.find((e) => e.id === openId)
  function open(id: string) {
    // Another event opened from on top of one (e.g. a notification) takes its place: still one step.
    if (history.state?.ccEvent) history.replaceState({ ...history.state, ccEvent: id }, '', '#event-' + id)
    else pushStep({ ccEvent: id }, '#event-' + id)
    setOpenId(id)
  }
  function close() {
    if (history.state?.ccEvent) history.back()
    else history.replaceState(history.state, '', location.pathname + location.search)
    setOpenId(null)
  }
  useEffect(() => {
    document.body.style.overflow = openEvent ? 'hidden' : ''
  }, [openEvent])

  // Each tab starts at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tabId, demo.role])

  // Level-up celebration (shown just after the points pop)
  const level = levelFor(demo.lifetimePoints).index
  const prevLevel = useRef(level)
  const [levelUp, setLevelUp] = useState<number | null>(null)
  useEffect(() => {
    if (level > prevLevel.current) {
      const t = setTimeout(() => setLevelUp(level), 1500)
      prevLevel.current = level
      return () => clearTimeout(t)
    }
    prevLevel.current = level
  }, [level])

  // "I'm going" → reminder + Add to calendar sheet (teens)
  const [goingId, setGoingId] = useState<string | null>(null)
  const [goingWho, setGoingWho] = useState<Who>('teen') // 'mia': a parent's "Going with Mia"
  useEffect(() => onGoing((id, who) => { setGoingWho(who); setGoingId(id) }), [])
  const goingEvent = events.find((e) => e.id === goingId)

  // Sample notifications: "I'm going" reminders + nudges, following the nudge rules (src/nudges.ts)
  useNudges(events)
  // Notifications from hosts' edits and cancels wait in the inbox until that person's view is open (demo).
  useEffect(() => {
    const to = demo.role === 'teen' ? 'teen' : demo.role === 'parent' ? 'parent' : null
    const n = to && demo.inbox.find((x) => x.to === to && !x.shown)
    if (!n) return
    const t = setTimeout(() => {
      showNotice({ title: n.title, body: n.body, eventId: n.eventId })
      updateDemo((s) => ({ ...s, inbox: s.inbox.map((x) => (x.id === n.id ? { ...x, shown: true } : x)) }))
    }, 700)
    return () => clearTimeout(t)
  }, [demo.role, demo.inbox])

  // Badge unlock pop-up: only for badges earned while the app is open (not on reload)
  const { badges } = useProgress()
  const earnedIds = badges.filter((b) => b.earned).map((b) => (b.id === 'welcome' ? `welcome:${b.have}` : b.id)).join(',')
  const seenBadges = useRef<string | null>(null)
  const [newBadge, setNewBadge] = useState<string | null>(null)
  useEffect(() => {
    const prev = seenBadges.current
    seenBadges.current = earnedIds
    if (prev === null) return
    const fresh = earnedIds.split(',').filter((id) => id && !prev.split(',').includes(id))
    if (fresh.length) {
      const t = setTimeout(() => setNewBadge(fresh[0].split(':')[0]), 2400)
      return () => clearTimeout(t)
    }
  }, [earnedIds])

  // Check-in panel
  const [checkInId, setCheckInId] = useState<string | null>(null)
  const checkInEvent = events.find((e) => e.id === checkInId)
  const [checkInAgain, setCheckInAgain] = useState(false) // checking back in after a check-out
  function tryCheckIn(id: string, again = false) {
    if (demo.suspended.includes('jordan') && (again || !demo.checkins[id])) setToast(t('Your account is paused, so check-ins are off.'))
    else { setCheckInAgain(again); setCheckInId(id) }
  }

  // Every few seconds: lock in check-in points after 10 min, count stay bonus,
  // check out of events that have ended (works even with the panel closed).
  useEffect(() => {
    tick(events) // right away too: close any check-in whose saved end time passed while the app was closed
    const t = setInterval(() => tick(events), 5000)
    return () => clearInterval(t)
  }, [events])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0]
  const role = roles.find((r) => r.id === demo.role)!
  const codeLine = t('We texted your parent a link to approve. Together? Show them code {code}.').split('{code}')

  function pickRole(r: Role) {
    updateDemo((s) => ({ ...s, role: r }))
    setTabId(tabsByRole[r][0].id)
    setSheetOpen(false)
  }

  return (
    <div className={'app' + (tab.id === 'map' ? ' full' : '')}>
      <header className="topbar-wrap">
      <div className="topbar">
        <div className="brand">
          <span className="logo">Community <span className="accent">Cool</span></span>
          <span className="city">{currentCommunity.name}, {currentCommunity.state}</span>
        </div>
        {demo.role === 'teen' && (
          <button className="pts-chip" onClick={() => openMe('rewards')} aria-label={t('{n} points. Open your points', { n: demo.walletPoints })}>
            <Icon name="bolt" size={16} /> {demo.walletPoints.toLocaleString()}
          </button>
        )}
        <button className={'viewing ' + demo.role} onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          <small>{t('Viewing as')}</small>
          <span>{t(role.label)} <Icon name="chevron" size={16} /></span>
        </button>
      </div>
      <div className="demo-tag">{t('SAMPLE DATA — DEMO ONLY')}</div>
      </header>

      <main className="screen" key={demo.role + tab.id + lang}>
        {((demo.role === 'teen' && demo.suspended.includes('jordan')) || (demo.role === 'host' && demo.suspended.includes('dana'))) && tab.id !== 'map' && (
          <div className="wait-banner paused">
            <p><strong>{demo.role === 'teen' ? t('Your account is paused by the Safety team.') : t('Your hosting is paused by the Safety team.')}</strong>
              <span> {demo.role === 'teen' ? t('Check-ins are off for now. Your parent was told.') : t('Your events are hidden and you can’t post photos.')}</span></p>
          </div>
        )}
        {demo.role === 'teen' && demo.teenStatus !== 'approved' && !demo.approvalBannerHidden && tab.id !== 'map' && (
          <div className="wait-banner">
            <p><strong>{demo.teenStatus === 'pending' ? t('Waiting for parent approval') : t('Your parent said “not now.”')}</strong>
              <span> · {t('In the demo, you can still try everything.')}</span>
              {demo.teenStatus === 'pending' && <small className="wait-how">{codeLine[0]}<b className="mono">482 913</b>{codeLine[1]}</small>}</p>
            <button className="btn sm" onClick={() => pickRole('parent')}>{t('Parent view')}</button>
            <button className="banner-x" aria-label={t('Hide this message (demo)')} onClick={() => updateDemo((d) => ({ ...d, approvalBannerHidden: true }))}><Icon name="x" size={16} /></button>
          </div>
        )}
        {tab.id === 'explore' || tab.id === 'events' ? (
          <Explore onOpen={(e) => open(e.id)} onSeason={() => openMe('progress', '.me .season-card')} />
        ) : tab.id === 'map' ? (
          <MapScreen onOpen={(e) => open(e.id)} />
        ) : tab.id === 'stats' ? (
          <SponsorStats />
        ) : tab.id === 'shop' ? (
          <MyShop />
        ) : tab.id === 'queue' ? (
          <QueueScreen />
        ) : tab.id === 'reports' ? (
          <SafetyScreen />
        ) : tab.id === 'my-events' ? (
          <HostEvents onCode={() => setTabId('code')} onOpen={(e) => open(e.id)} onSubmit={() => setTabId('submit')} />
        ) : tab.id === 'submit' ? (
          <SubmitScreen onDone={() => setTabId('my-events')} />
        ) : tab.id === 'code' ? (
          <LiveCodeScreen />
        ) : tab.id === 'kids' ? (
          <KidsScreen />
        ) : tab.id === 'store' ? (
          <StoreScreen />
        ) : tab.id === 'me' ? (
          <MeScreen onStore={() => setTabId('store')} tab={meTab} onTab={setMeTab} />
        ) : tab.id === 'checkin' ? (
          <CheckInScreen onOpen={(e) => open(e.id)} onCheckIn={(e) => tryCheckIn(e.id)} />
        ) : (
          <Placeholder tab={tab} />
        )}
      </main>

      <TabBar tabs={tabs} active={tab.id} onPick={setTabId} />

      {openEvent && (
        <EventPage event={openEvent} onBack={close} onCheckIn={(again) => tryCheckIn(openEvent.id, again)} />
      )}


      {checkInEvent && <CheckInSheet key={checkInEvent.id} event={checkInEvent} again={checkInAgain} onClose={() => setCheckInId(null)} />}
      {goingEvent && demo.role === (goingWho === 'mia' ? 'parent' : 'teen') && <GoingSheet event={goingEvent} who={goingWho} onClose={() => setGoingId(null)} onSettings={() => { if (openId) close(); openMe('settings', '#notif-settings') }} />}
      <PhoneNotice onOpen={open} />
      {newBadge && <BadgePop id={newBadge} onClose={() => setNewBadge(null)} onSee={() => { setNewBadge(null); openMe('rewards') }} />}
      <Burst />
      {levelUp !== null && <LevelUp index={levelUp} onClose={() => setLevelUp(null)} />}

      {toast && <div className="toast" role="status">{toast}</div>}
      <DeskNote />

      {sheetOpen && (
        <RoleSheet current={demo.role} onPick={pickRole} onClose={() => setSheetOpen(false)} />
      )}
    </div>
  )
}
