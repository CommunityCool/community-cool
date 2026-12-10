// A tiny "shout" channel: any screen can trigger the points celebration.
export type Burst = { amount: number; label: string; key: number; big?: string }
const listeners = new Set<(b: Burst) => void>()
export function celebrate(amount: number, label: string, big?: string) {
  const b = { amount, label, big, key: Date.now() + Math.random() }
  listeners.forEach((l) => l(b))
}
export function onCelebrate(l: (b: Burst) => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
