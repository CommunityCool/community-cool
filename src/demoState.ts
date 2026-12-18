// The demo's "memory". Everything that changes while you click around
// (points, check-ins, redemptions...) is kept here, on this one device
// only. Nothing is sent anywhere. "Reset demo" puts it back to the start.

import { useSyncExternalStore } from 'react'
import type { Role } from './roles'
import type { CheckIn, LedgerEntry } from './points'
import type { Redemption } from './store'
import type { PointsState } from './points'
import type { Removal } from './family'
import type { HostPhoto, Submission } from './hostRules'
import type { AuditEntry } from './admin'
import { samplePending, sampleRemovals } from './data/samplePending'
import type { KidId } from './data/family'
import type { ParentAlert } from './family'
import { defaultLook, type AvatarLook } from './avatars'
import { allOn, type NudgePrefs, type SentNudge } from './nudges'
import { notifOff, type ManualReminder, type NotifPrefs, type PlanState } from './plans'
import type { Cancel, ChangeAlert, EventEdit, InboxNote } from './hostChanges'
import { registerPlaces, type Place } from './data/places'
import { startingShop, startingShopPrizes, type ShopInfo, type ShopPrize } from './sponsor'

export type DemoState = {
  version: number
  lifetimePoints: number // counts toward level, never goes down
  walletPoints: number // spendable in the store
  role: Role // who the demo is "viewing as"
  going: string[] // event ids the teen tapped "I'm going" on
  reactions: Record<string, string[]> // event/photo id -> reactions the teen gave
  locationMode: 'pretend' | 'gps' // how check-in confirms you're at the event
  checkins: Record<string, CheckIn> // event id -> the teen's one check-in there
  ledger: LedgerEntry[] // every point award (for the daily max and history)
  avatar: number // which preset avatar the teen picked (no photos of kids)
  redemptions: Redemption[] // prizes redeemed in the Store
  teenStatus: 'pending' | 'approved' | 'not-now' // the parent's answer to Jordan's account request
  approvalBannerHidden: boolean // demo: the teen closed the "waiting for approval" banner (Reset shows it again)
  mia: PointsState // the younger child's points (earned through chaperone mode)
  removals: Removal[] // parents' photo removal requests
  submissions: Submission[] // events hosts sent for approval
  hostPhotos: HostPhoto[] // photos hosts posted during the demo (drawn sample shots)
  approverOrg: string // which organization the approver works for (demo can switch)
  removedEvents: string[] // events the Safety team took down
  suspended: string[] // account ids paused by the Safety team
  audit: AuditEntry[] // every approver/Safety action, newest last
  pointReports: PointReport[] // "something's wrong" reports from the teen's points history
  remindersShown: string[] // reminders already sent, as "eventId:eve" / "eventId:hour" / "eventId:still"
  // Kid & parent batch (owner, Dec 2026)
  notif: NotifPrefs // the teen's own notification switch + kinds (Me → Settings)
  notifAsked: boolean // the friendly "turn on notifications?" prompt was shown (after the first "I'm going")
  remindMe: Record<string, ManualReminder[]> // one-off reminders picked with the reminder button (notifications off)
  waitlist: string[] // full events the teen joined the waitlist for
  stillGoing: string[] // limited events the teen answered "Yes, still going" for
  released: string[] // spots given back (Can't make it, or no answer in time)
  freedFor: string[] // waitlist spots that opened up for the teen (someone else gave theirs back)
  sampleNoShows: number // demo helper: earlier no-shows at limited events
  reported: string[] // photos the teen/parent reported (hidden while the team reviews)
  parentReminders: string[] // reminders already shown to the parent ("p:eventId:hour")
  locationPrimed: boolean // the teen has seen "We only check your location when you tap Check in"
  leftAlerts: Record<KidId, boolean> // parent's choice: alert me when my kid checks out / leaves
  parentAlerts: ParentAlert[] // "left at" alerts sent to the parent
  // Phase 2
  avatarLook: AvatarLook // style + color + frame (some unlock with levels / the season track)
  nudgePrefs: NudgePrefs // which kinds of nudges the parent allows
  nudgesSent: SentNudge[] // sample nudges already shown (max 1 a day)
  seasonClaims: SeasonClaim[] // season reward-track prizes claimed (pickup codes)
  // Host, approver & sponsor batch (owner, Dec 17 2026)
  eventEdits: Record<string, EventEdit> // live edits hosts made to approved events
  canceled: Record<string, Cancel> // events a host canceled (shown as "Canceled" for the rest of that day)
  changeAlerts: ChangeAlert[] // heads-ups for the approver about edits to approved events (with undo)
  inbox: InboxNote[] // notifications waiting for the teen or the parent (shown when that role is open)
  addedPlaces: Place[] // new places hosts typed in (approved: true once an approver adds it to the list)
  sponsorScans: number // prize codes scanned at Prairie Scoops' counter during the demo
  sponsorShop: ShopInfo // My shop: name, address and hours (kids see them on the shop's prizes)
  shopPrizes: ShopPrize[] // My shop: prizes for sponsored events and in the Store, with how many are left
  // Polish & My Shop batch (owner, Dec 18 2026)
  miaPlans: MiaPlans // "Going with Mia": the parent's plans for the younger child (works like the teen's "I'm going")
  parentNotif: { on: boolean } // the parent's own notifications (reminders for events they're going to with Mia)
  parentNotifAsked: boolean // the friendly "turn on notifications?" prompt was shown to the parent
}

export type MiaPlans = PlanState & { freedFor: string[] }
export const noPlans: MiaPlans = { going: [], waitlist: [], stillGoing: [], released: [], remindersShown: [], remindMe: {}, freedFor: [] }

export type SeasonClaim = { season: string; step: number; code: string; at: number }

export type PointReport = { key: string; reason: string; at: number }

const STORAGE_KEY = 'community-cool-demo'
// 2: check-ins save their end time (Phase 2 fixes). 3: kid & parent batch (waitlist, notifications, photo reports). 4: host, approver & sponsor batch.
// 5: polish & My Shop batch (Going with Mia, no photo settings, sponsor shop). Older saves start fresh.
const VERSION = 5

const startingState: DemoState = {
  version: VERSION,
  lifetimePoints: 0,
  walletPoints: 0,
  role: 'teen',
  going: [],
  reactions: {},
  locationMode: 'pretend',
  checkins: {},
  ledger: [],
  avatar: 0,
  redemptions: [],
  teenStatus: 'pending',
  approvalBannerHidden: false,
  mia: { lifetimePoints: 0, walletPoints: 0, checkins: {}, ledger: [] },
  removals: sampleRemovals(Date.now()),
  submissions: samplePending(Date.now()),
  hostPhotos: [],
  approverOrg: 'parks',
  removedEvents: [],
  suspended: [],
  audit: [],
  pointReports: [],
  remindersShown: [],
  notif: notifOff,
  notifAsked: false,
  remindMe: {},
  waitlist: [],
  stillGoing: [],
  released: [],
  freedFor: [],
  sampleNoShows: 0,
  reported: [],
  parentReminders: [],
  locationPrimed: false,
  leftAlerts: { jordan: false, mia: false },
  parentAlerts: [],
  avatarLook: defaultLook,
  nudgePrefs: allOn,
  nudgesSent: [],
  seasonClaims: [],
  eventEdits: {},
  canceled: {},
  changeAlerts: [],
  inbox: [],
  addedPlaces: [],
  sponsorScans: 0,
  sponsorShop: startingShop,
  shopPrizes: startingShopPrizes,
  miaPlans: noPlans,
  parentNotif: { on: false },
  parentNotifAsked: false,
}

function withPlaces(s: DemoState) { registerPlaces(s.addedPlaces); return s }

function load(): DemoState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed.version === VERSION) return withPlaces({ ...startingState, ...parsed })
    }
  } catch {
    // storage unavailable: just use the starting state
  }
  return startingState
}

let state = load()
const listeners = new Set<() => void>()

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore: the demo still works, it just won't remember
  }
  listeners.forEach((l) => l())
}

export function updateDemo(change: (s: DemoState) => DemoState) {
  state = withPlaces(change(state))
  save()
}

export function resetDemo() {
  state = startingState
  save()
}

export function useDemo(): DemoState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
