// School vs school weekly challenge (Phase 2). Plain functions, tested in tests/phase2.test.ts.
// Fair to small schools: ranked by the SHARE of each school's app users who checked in at least
// once this week, not by raw totals. Weeks run Monday to Sunday and reset every Monday.
// Counts only: no names of students anywhere.

import type { School } from './community/sun-prairie.ts'
import { mondayOf } from './progress.ts'

const WEEK = 7 * 24 * 3600 * 1000

export type SchoolRow = {
  id: string
  name: string
  short: string
  users: number // students using the app (sample)
  checkedIn: number // of those, how many checked in at least once this week
  share: number // checkedIn / users, 0..1
  rank: number // 1 = first
  mine: boolean
}

// How far through this week we are (0 on Monday 12:00 AM, 1 at the end of Sunday).
export function weekFraction(now: number) {
  return Math.min(1, Math.max(0, (now - mondayOf(now).getTime()) / WEEK))
}

// Sample numbers that change from week to week (so different schools can win), the same for everyone
// in a given week. Real numbers would come from the server.
function rateFor(s: School, i: number, monday: number) {
  const w = Math.round(monday / WEEK)
  return s.weeklyRate * (1 + 0.12 * Math.sin(w * 1.7 + i * 2.3))
}

export function challengeTable(
  schools: School[],
  now: number,
  me: { school?: string; checkedInThisWeek: boolean } = { checkedInThisWeek: false },
  fraction = weekFraction(now),
): SchoolRow[] {
  const monday = mondayOf(now).getTime()
  const rows = schools.map((s, i) => {
    const mine = s.id === me.school
    // the demo teen is one of the school's users: count them only when they really checked in
    const others = Math.floor(s.appUsers * rateFor(s, i, monday) * fraction)
    const checkedIn = Math.min(s.appUsers, others + (mine && me.checkedInThisWeek ? 1 : 0))
    return { id: s.id, name: s.name, short: s.short, users: s.appUsers, checkedIn, share: checkedIn / s.appUsers, rank: 0, mine }
  })
  rows.sort((a, b) => b.share - a.share || a.users - b.users || a.name.localeCompare(b.name))
  rows.forEach((r, i) => (r.rank = i > 0 && r.share === rows[i - 1].share ? rows[i - 1].rank : i + 1))
  return rows
}

// Last week's final table (for "Last week's winner").
export function lastWeekTable(schools: School[], now: number): SchoolRow[] {
  const lastWeek = mondayOf(now).getTime() - WEEK / 2
  return challengeTable(schools, lastWeek, { checkedInThisWeek: false }, 1)
}

export const pct = (share: number) => `${Math.round(share * 100)}%`

// When the challenge resets (next Monday 12:00 AM)
export function resetsAt(now: number) {
  const m = mondayOf(now)
  return new Date(m.getFullYear(), m.getMonth(), m.getDate() + 7).getTime()
}
