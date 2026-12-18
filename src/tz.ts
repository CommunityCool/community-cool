// Sun Prairie time (owner, Dec 18 2026): every event time is fixed to Central time (America/Chicago),
// whatever time zone the phone or browser is set to. All calendar math (days, hours, weeks, months) and
// every date or time shown on screen goes through here. Tested in tests/tz.test.ts.
import { sunPrairie } from './community/sun-prairie.ts'
import { fixEs, locale } from './i18n.ts'

// Click-through checks (tests/e2e) give the browser a time zone where it's mid-afternoon, so the sample "live"
// events are live whenever the checks run. In a test browser the app follows that zone, unless the check sets
// localStorage `cc-tz` = `central` (tests/e2e/polish.cjs checks the real Central behavior). Real phones: always Central.
function testZone(): string | null {
  try {
    if (typeof navigator !== 'undefined' && navigator.webdriver && localStorage.getItem('cc-tz') !== 'central')
      return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch { /* no storage: use Central */ }
  return null
}
export const TZ = testZone() ?? sunPrairie.timeZone

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric',
})
// Always the real Sun Prairie zone, even in test browsers (calendar links name it with ctz=America/Chicago)
const centralFmt = new Intl.DateTimeFormat('en-US', { timeZone: sunPrairie.timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
export function centralStamp(t: Date | number) { // "20261210T170000"
  const p: Record<string, string> = {}
  for (const x of centralFmt.formatToParts(new Date(t))) p[x.type] = x.value
  return `${p.year}${p.month}${p.day}T${String(+p.hour % 24).padStart(2, '0')}${p.minute}00`
}
const DOW: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

export type Wall = { y: number; mo: number; d: number; h: number; mi: number; s: number; dow: number } // mo: 0–11
// The wall-clock date and time in Sun Prairie for a moment.
export function wall(t: Date | number): Wall {
  const p: Record<string, string> = {}
  for (const x of partsFmt.formatToParts(new Date(t))) p[x.type] = x.value
  return { y: +p.year, mo: +p.month - 1, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second, dow: DOW[p.weekday] }
}
const offset = (t: number) => {
  const w = wall(t)
  return Date.UTC(w.y, w.mo, w.d, w.h, w.mi, w.s) - Math.floor(t / 1000) * 1000
}
// The moment when Sun Prairie's clock shows this date and time (day and month may overflow, like Date.UTC).
export function zoned(y: number, mo: number, d: number, h = 0, mi = 0): Date {
  const guess = Date.UTC(y, mo, d, h, mi)
  const t = guess - offset(guess)
  return new Date(guess - offset(t)) // second pass: right across daylight-saving changes
}

export const atTime = (t: Date | number, h: number, mi = 0, dayShift = 0) => { const w = wall(t); return zoned(w.y, w.mo, w.d + dayShift, h, mi) }
export const addDays = (t: Date | number, n: number) => { const w = wall(t); return zoned(w.y, w.mo, w.d + n, w.h, w.mi) }
export const startOfDay = (t: Date | number) => atTime(t, 0, 0)
// A whole-day number (same for every moment of one Sun Prairie day)
export const dayNo = (t: Date | number) => { const w = wall(t); return Math.floor(Date.UTC(w.y, w.mo, w.d) / 86400000) }
export const sameDay = (a: Date | number, b: Date | number) => dayNo(a) === dayNo(b)
export const daysBetween = (a: Date | number, b: Date | number) => dayNo(b) - dayNo(a)
export const hm = (t: Date | number) => { const w = wall(t); return `${String(w.h).padStart(2, '0')}:${String(w.mi).padStart(2, '0')}` }
export const minutesOfDay = (t: Date | number) => { const w = wall(t); return w.h * 60 + w.mi }

// Text in Sun Prairie time
// English, or Spanish when the app is in Español ("jueves 17 de diciembre, 7:15 p. m.")
export const fmt = (t: Date | number, o: Intl.DateTimeFormatOptions) => fixEs(new Date(t).toLocaleString(locale(), { ...o, timeZone: TZ }))
export const fmtTime = (t: Date | number) => fmt(t, { hour: 'numeric', minute: '2-digit' }) // "6:30 PM"
export const fmtDay = (t: Date | number, o: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) => fmt(t, o) // "Mon, Dec 21"
