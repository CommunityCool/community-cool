// Sample phone notifications (the demo never sends real ones). Any screen can show one.
export type Notice = { title: string; body: string; eventId?: string; key: number }
const listeners = new Set<(n: Notice) => void>()
export function showNotice(n: Omit<Notice, 'key'>) {
  const full = { ...n, key: Date.now() + Math.random() }
  listeners.forEach((l) => l(full))
}
export function onNotice(l: (n: Notice) => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
