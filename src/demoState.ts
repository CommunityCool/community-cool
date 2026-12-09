// The demo's "memory". Everything that changes while you click around
// (points, check-ins, redemptions...) is kept here, on this one device
// only. Nothing is sent anywhere. "Reset demo" puts it back to the start.

import { useSyncExternalStore } from 'react'
import type { Role } from './roles'

export type DemoState = {
  version: number
  lifetimePoints: number // counts toward level, never goes down
  walletPoints: number // spendable in the store
  role: Role // who the demo is "viewing as"
  going: string[] // event ids the teen tapped "I'm going" on
  reactions: Record<string, string[]> // event/photo id -> reactions the teen gave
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
