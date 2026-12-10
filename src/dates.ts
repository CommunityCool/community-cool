// "N days from today at HH:MM" as a real date (sample data is written this way).
export function at(day: number, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  d.setDate(d.getDate() + day)
  return d
}
