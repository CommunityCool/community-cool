import { useEvents } from './useEvents'
import { useEffect, useRef, useState } from 'react'
import { currentCommunity } from './community/sun-prairie'
import { updateDemo, useDemo } from './demoState'
import { roles, tabsByRole, type Role, type TabId } from './roles'
import { Icon } from './components/Icon'
import { RoleSheet } from './components/RoleSheet'
import { TabBar } from './components/TabBar'
import { Placeholder } from './screens/Placeholder'
import { Explore } from './screens/Explore'
import { EventPage } from './screens/EventPage'
import { autoEnd, endCheckIn } from './checkout'
import { PhotoCredits } from './components/PhotoCredits'
import { MapScreen } from './screens/MapScreen'
import { CheckInScreen } from './screens/CheckInScreen'
import { CheckInSheet } from './components/CheckInSheet'
import { Burst } from './components/Burst'
import { celebrate } from './celebrate'
import { isActive, levelFor, settleStay } from './points'
import { MeScreen } from './screens/MeScreen'
import { StoreScreen } from './screens/StoreScreen'
import { KidsScreen } from './screens/KidsScreen'
import { PhotosScreen } from './screens/PhotosScreen'
import { HostEvents } from './screens/HostEvents'
import { SubmitScreen } from './screens/SubmitScreen'
import { LiveCodeScreen } from './screens/LiveCodeScreen'
import { QueueScreen } from './screens/QueueScreen'
import { SafetyScreen } from './screens/SafetyScreen'
import { LevelUp } from './components/LevelUp'
import { DeskNote } from './components/DeskNote'
import { distanceMeters } from './geo'
import { placeById } from './data/places'
import { rules } from './rules'
import { onGoing } from './going'
import { GoingSheet, reminderText } from './components/GoingSheet'
import { PhoneNotice } from './components/PhoneNotice'
import { showNotice } from './notice'
import { BadgePop } from './components/BadgePop'
import { useProgress } from './useProgress'

export default function App() {
  const demo = useDemo()
  const tabs = tabsByRole[demo.role]
  const [tabId, setTabId] = useState<TabId>(tabs[0].id)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  // The open event lives in the address (#event-<id>), so the phone's
  // back gesture closes it, and a link can open an event directly.
  const events = useEvents()
  const readHash = () => (location.hash.startsWith('#event-') ? location.hash.slice(7) : null)
  const [openId, setOpenId] = useState<string | null>(readHash)
  useEffect(() => {
    const onHash = () => setOpenId(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const openEvent = events.find((e) => e.id === openId)
  const [openedHere, setOpenedHere] = useState(false)
  function open(id: string) {
    setOpenedHere(true)
    location.hash = 'event-' + id
  }
  function close() {
    if (openedHere) history.back()
    else history.replaceState(null, '', location.pathname + location.search)
    setOpenId(null)
  }
  const [creditsOpen, setCreditsOpen] = useState(false)
  useEffect(() => {
    const show = () => { setSheetOpen(false); setCreditsOpen(true) }
    window.addEventListener('cc:credits', show)
    return () => window.removeEventListener('cc:credits', show)
  }, [])
  useEffect(() => {
    document.body.style.overflow = openEvent || creditsOpen ? 'hidden' : ''
  }, [openEvent, creditsOpen])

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
  useEffect(() => onGoing(setGoingId), [])
  const goingEvent = events.find((e) => e.id === goingId)

  // Sample reminder: 1 hour before an event the teen is going to, a phone-style notification pops up once.
  useEffect(() => {
    if (demo.role !== 'teen') return
    const check = () => {
      const now = Date.now()
      const due = events.find((e) => demo.going.includes(e.id) && !demo.remindersShown.includes(e.id) &&
        now >= e.start.getTime() - 60 * 60000 && now < e.start.getTime())
      if (due) {
        updateDemo((s) => ({ ...s, remindersShown: [...s.remindersShown, due.id] }))
        showNotice(reminderText(due))
      }
    }
    check()
    const t = setInterval(check, 20000)
    return () => clearInterval(t)
  }, [events, demo.role, demo.going, demo.remindersShown])

  // Badge unlock pop-up: only for badges earned while the app is open (not on reload)
  const { badges } = useProgress()
  const earnedIds = badges.filter((b) => b.earned).map((b) => b.id).join(',')
  const seenBadges = useRef<string | null>(null)
  const [newBadge, setNewBadge] = useState<string | null>(null)
  useEffect(() => {
    const prev = seenBadges.current
    seenBadges.current = earnedIds
    if (prev === null) return
    const fresh = earnedIds.split(',').filter((id) => id && !prev.split(',').includes(id))
    if (fresh.length) {
      const t = setTimeout(() => setNewBadge(fresh[0]), 2400)
      return () => clearTimeout(t)
    }
  }, [earnedIds])

  // Check-in panel
  const [checkInId, setCheckInId] = useState<string | null>(null)
  const checkInEvent = events.find((e) => e.id === checkInId)
  function tryCheckIn(id: string) {
    if (demo.suspended.includes('jordan') && !demo.checkins[id]) setToast('Your account is paused, so check-ins are off.')
    else setCheckInId(id)
  }

  // Every few seconds, count any stay bonus earned (works even with the panel closed).
  useEffect(() => {
    const t = setInterval(() => {
      let gained = 0
      let miaGained = 0
      updateDemo((s) => {
        let next = s
        for (const e of events) {
          const c = next.checkins[e.id]
          if (c && c.endedAt === null) {
            const [n, got] = settleStay(next, e, Date.now())
            next = n
            gained += got
          }
          const m = next.mia.checkins[e.id]
          if (m && m.endedAt === null) {
            const [mn, got] = settleStay(next.mia, e, Date.now())
            next = { ...next, mia: mn }
            miaGained += got
          }
        }
        return next
      })
      if (gained > 0) celebrate(gained, 'Stay bonus')
      if (miaGained > 0) celebrate(miaGained, 'Mia’s stay bonus')
      autoEnd(events) // automatic check-out when an event ends
    }, 5000)
    return () => clearInterval(t)
  }, [events])

  // Real-GPS check-ins: if the phone moves well away from the event, the stay bonus stops.
  const watchingGps = events.some((e) => {
    const c = demo.checkins[e.id]
    return c?.gps && isActive(c, e, Date.now())
  })
  useEffect(() => {
    if (!watchingGps || !('geolocation' in navigator)) return
    const id = navigator.geolocation.watchPosition((p) => {
      const here = { lat: p.coords.latitude, lng: p.coords.longitude }
      for (const e of events) {
        const c = demo.checkins[e.id]
        if (!c?.gps || !isActive(c, e, Date.now())) continue
        if (distanceMeters(here, placeById[e.placeId]) > rules.checkInRadiusMeters * 2) {
          endCheckIn(e, 'left', events)
          setToast(`You left ${placeById[e.placeId].name}, so you were checked out.`)
        }
      }
    }, undefined, { enableHighAccuracy: true, maximumAge: 30000 })
    return () => navigator.geolocation.clearWatch(id)
  }, [watchingGps, events, demo.checkins])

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
    <div className={'app' + (tab.id === 'map' ? ' full' : '')}>
      <header className="topbar-wrap">
      <div className="topbar">
        <div className="brand">
          <span className="logo">Community <span className="accent">Cool</span></span>
          <span className="city">{currentCommunity.name}, {currentCommunity.state}</span>
        </div>
        {demo.role === 'teen' && (
          <button className="pts-chip" onClick={() => setTabId('me')} aria-label={`${demo.walletPoints} points. Open your profile`}>
            <Icon name="bolt" size={16} /> {demo.walletPoints.toLocaleString()}
          </button>
        )}
        <button className={'viewing ' + demo.role} onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          <small>Viewing as</small>
          <span>{role.label} <Icon name="chevron" size={16} /></span>
        </button>
      </div>
      <div className="demo-tag">SAMPLE DATA — DEMO ONLY</div>
      </header>

      <main className="screen" key={demo.role + tab.id}>
        {((demo.role === 'teen' && demo.suspended.includes('jordan')) || (demo.role === 'host' && demo.suspended.includes('dana'))) && tab.id !== 'map' && (
          <div className="wait-banner paused">
            <p><strong>{demo.role === 'teen' ? 'Your account is paused by the Safety team.' : 'Your hosting is paused by the Safety team.'}</strong>
              <span> {demo.role === 'teen' ? 'Check-ins are off for now. Your parent was told.' : 'Your events are hidden and you can’t post photos.'}</span></p>
          </div>
        )}
        {demo.role === 'teen' && demo.teenStatus !== 'approved' && tab.id !== 'map' && (
          <div className="wait-banner">
            <p><strong>{demo.teenStatus === 'pending' ? 'Waiting for your parent to approve your account.' : 'Your parent said “not now.”'}</strong>
              <span> Demo: you can still try everything.</span></p>
            <button className="btn sm" onClick={() => pickRole('parent')}>Switch to Parent</button>
          </div>
        )}
        {tab.id === 'explore' || tab.id === 'events' ? (
          <Explore onOpen={(e) => open(e.id)} />
        ) : tab.id === 'map' ? (
          <MapScreen onOpen={(e) => open(e.id)} />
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
        ) : tab.id === 'photos' ? (
          <PhotosScreen onSettings={() => setTabId('kids')} />
        ) : tab.id === 'store' ? (
          <StoreScreen />
        ) : tab.id === 'me' ? (
          <MeScreen onStore={() => setTabId('store')} />
        ) : tab.id === 'checkin' ? (
          <CheckInScreen onOpen={(e) => open(e.id)} onCheckIn={(e) => tryCheckIn(e.id)} />
        ) : (
          <Placeholder tab={tab} />
        )}
      </main>

      <TabBar tabs={tabs} active={tab.id} onPick={setTabId} />

      {openEvent && (
        <EventPage event={openEvent} onBack={close} onCheckIn={() => tryCheckIn(openEvent.id)} />
      )}

      {creditsOpen && <PhotoCredits onClose={() => setCreditsOpen(false)} />}

      {checkInEvent && <CheckInSheet key={checkInEvent.id} event={checkInEvent} onClose={() => setCheckInId(null)} />}
      {goingEvent && demo.role === 'teen' && <GoingSheet event={goingEvent} onClose={() => setGoingId(null)} />}
      <PhoneNotice onOpen={open} />
      {newBadge && <BadgePop id={newBadge} onClose={() => setNewBadge(null)} onSee={() => { setNewBadge(null); setTabId('me') }} />}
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
