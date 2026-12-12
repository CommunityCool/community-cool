// School vs school weekly challenge (Phase 2). Plain functions, tested in tests/phase2.test.ts.
// Fair to small schools: ranked by the SHARE of each school's app users who checked in at least
// once this week, not by raw totals. Weeks run Monday to Sunday and reset every Monday.
// Counts only: no names of students anywhere.
// Leagues: each school only competes within its league (middle / high; more can be added in the community file).
// Every table here is for ONE league: pass schoolsIn(schools, league).

import type { League, School } from './community/sun-prairie.ts'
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

// The league a school plays in (the user's own league is the default everywhere).
export function leagueOf(schools: School[], schoolId: string | undefined): string | undefined {
  return schools.find((s) => s.id === schoolId)?.league
}
export const schoolsIn = (schools: School[], league: string | undefined) => schools.filter((s) => s.league === league)
// Leagues that have at least one school (so the toggle never offers an empty table).
export const activeLeagues = (leagues: League[], schools: School[]) => leagues.filter((l) => schools.some((s) => s.league === l.id))

// How far through this week we are (0 on Monday 12:00 AM, 1 at the end of Sunday).
export function weekFraction(now: number) {
  return Math.min(1, Math.max(0, (now - mondayOf(now).getTime()) / WEEK))
}

// Sample numbers that change from week to week (so different schools can win), the same for everyone
// in a given week. Real numbers would come from the server.
// (Seeded by the school's id, so a school's numbers don't depend on which table it's in.)
function rateFor(s: School, monday: number) {
  const w = Math.round(monday / WEEK)
  const seed = [...s.id].reduce((n, c) => n + c.charCodeAt(0), 0)
  return s.weeklyRate * (1 + 0.12 * Math.sin(w * 1.7 + seed * 2.3))
}

export function challengeTable(
  schools: School[],
  now: number,
  me: { school?: string; checkedInThisWeek: boolean } = { checkedInThisWeek: false },
  fraction = weekFraction(now),
): SchoolRow[] {
  const monday = mondayOf(now).getTime()
  const base = (s: School) => Math.floor(s.appUsers * rateFor(s, monday) * fraction) / s.appUsers
  // Sample numbers: a "trailing" school sits about sampleTrail behind the leader, in 2nd place (the rest stay below it).
  const free = schools.filter((s) => s.sampleTrail === undefined)
  const top = free.reduce<School | undefined>((t, s) => (!t || base(s) > base(t) ? s : t), undefined)
  const leader = top ? base(top) : 0
  const trail = schools.find((s) => s.sampleTrail !== undefined)?.sampleTrail
  const chaser = trail === undefined ? 1 : Math.max(0, leader - trail)
  const rows = schools.map((s) => {
    const mine = s.id === me.school
    const share = s.sampleTrail !== undefined ? chaser : s === top ? base(s) : Math.max(0, Math.min(base(s), chaser - 0.01))
    // the demo teen is one of the school's users: count them only when they really checked in
    const others = Math.floor(s.appUsers * share + 1e-9)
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
