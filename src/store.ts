// Store rules as plain functions (tested in tests/store.test.ts).
// Redeeming spends WALLET points only. Lifetime points (the level) never change.

export type Redemption = {
  id: string
  prizeId: string
  at: number
  cost: number
  code: string // pickup code or coupon code
  status: 'ready' | 'used'
  usedAt?: number
}

type StoreState = { walletPoints: number; lifetimePoints: number; redemptions: Redemption[] }
type PrizeLike = { id: string; cost: number; stock: number; limit?: number }

import { t } from './i18n.ts'

export const COUPON_DAYS = 30

export function mine(s: StoreState, prizeId: string) {
  return s.redemptions.filter((r) => r.prizeId === prizeId).length
}
export function left(s: StoreState, p: PrizeLike) {
  return Math.max(0, p.stock - mine(s, p.id))
}

// Why the teen can't redeem this right now (null = they can).
export function blocker(s: StoreState, p: PrizeLike): string | null {
  if (left(s, p) === 0) return t('Sold out')
  if (p.limit !== undefined && mine(s, p.id) >= p.limit) return t('Limit {n} per teen', { n: p.limit })
  if (s.walletPoints < p.cost) return t('Need {n} more pts', { n: p.cost - s.walletPoints })
  return null
}

export function redeem<S extends StoreState>(s: S, p: PrizeLike, now: number, code: string):
  { ok: true; state: S; redemption: Redemption } | { ok: false; reason: string } {
  const why = blocker(s, p)
  if (why) return { ok: false, reason: why }
  const r: Redemption = { id: `${p.id}-${now}`, prizeId: p.id, at: now, cost: p.cost, code, status: 'ready' }
  return { ok: true, state: { ...s, walletPoints: s.walletPoints - p.cost, redemptions: [...s.redemptions, r] }, redemption: r }
}

export function markUsed<S extends StoreState>(s: S, redemptionId: string, now: number): S {
  return { ...s, redemptions: s.redemptions.map((r) => (r.id === redemptionId && r.status === 'ready' ? { ...r, status: 'used', usedAt: now } : r)) }
}

// Short codes without look-alike characters (no 0/O, 1/I/L).
export function makeCode(rand: () => number = Math.random) {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let c = ''
  for (let i = 0; i < 4; i++) c += abc[Math.floor(rand() * abc.length)]
  return `CC-${c}`
}
