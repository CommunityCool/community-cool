// "N days from today at HH:MM" as a real date (sample data is written this way).
export function at(day: number, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  d.setDate(d.getDate() + day)
  return d
}

// Sample events never land on these holidays (owner, Dec 2026: real parents and teens see the demo).
// Month-day; add more here if needed.
export const HOLIDAYS = ['12-24', '12-25', '12-31', '01-01']
const mmdd = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const isHoliday = (d: Date) => HOLIDAYS.includes(mmdd(d))

// A sample event's "days from today", moved to the nearest ordinary day if it lands on a holiday
// (a tie goes to the earlier day; never moved to today or before). Dec 24 → Dec 23, Dec 25 → Dec 26,
// Dec 31 → Dec 30, Jan 1 → Jan 2.
export function ordinaryDay(day: number, now: Date | number = new Date()): number {
  const holiday = (n: number) => {
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() + n)
    return isHoliday(d)
  }
  if (day < 1 || !holiday(day)) return day
  for (let k = 1; k < 7; k++) {
    if (day - k >= 1 && !holiday(day - k)) return day - k
    if (!holiday(day + k)) return day + k
  }
  return day
}
