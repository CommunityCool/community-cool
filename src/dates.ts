import { atTime, wall } from './tz.ts'

// "N days from today at HH:MM" in Sun Prairie (Central) time, as a real date (sample data is written this way).
export function at(day: number, hhmm: string, now: Date | number = Date.now()) {
  const [h, m] = hhmm.split(':').map(Number)
  return atTime(now, h, m, day)
}

// Sample events never land on these holidays (owner, Dec 2026: real parents and teens see the demo).
// Month-day; add more here if needed.
export const HOLIDAYS = ['12-24', '12-25', '12-31', '01-01']
const mmdd = (d: Date) => { const w = wall(d); return `${String(w.mo + 1).padStart(2, '0')}-${String(w.d).padStart(2, '0')}` }
export const isHoliday = (d: Date) => HOLIDAYS.includes(mmdd(d))

// A sample event's "days from today", moved to the nearest ordinary day if it lands on a holiday
// (a tie goes to the earlier day; never moved to today or before). Dec 24 → Dec 23, Dec 25 → Dec 26,
// Dec 31 → Dec 30, Jan 1 → Jan 2.
export function ordinaryDay(day: number, now: Date | number = new Date()): number {
  const holiday = (n: number) => {
    return isHoliday(atTime(now, 12, 0, n))
  }
  if (day < 1 || !holiday(day)) return day
  for (let k = 1; k < 7; k++) {
    if (day - k >= 1 && !holiday(day - k)) return day - k
    if (!holiday(day + k)) return day + k
  }
  return day
}
