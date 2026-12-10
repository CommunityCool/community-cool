// The demo's "memory". Everything that changes while you click around
// (points, check-ins, redemptions...) is kept here, on this one device
// only. Nothing is sent anywhere. "Reset demo" puts it back to the start.

import { useSyncExternalStore } from 'react'
import type { Role } from './roles'
import type { CheckIn, LedgerEntry } from './points'
import type { Redemption } from './store'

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
}

const STORAGE_KEY = 'community-cool-demo'
const VERSION = 1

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
}

function load(): DemoState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed.version === VERSION) return { ...startingState, ...parsed }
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
  state = change(state)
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
