// Everything specific to one city lives in a file like this.
// To add another city later, copy this file and change the values.

export type ApproverOrg = {
  id: string
  name: string
  // The kinds of events this organization usually runs (shown on the approver's card). Approval itself goes to
  // the host's own organization, whatever the kind (owner, Dec 17 2026; see hostRules.approverFor).
  approves: string[]
}

export type Community = {
  id: string
  name: string
  state: string
  mapCenter: { lat: number; lng: number }
  mapZoom: number
  timeZone: string // every event time is shown and worked out in this zone (owner, Dec 18 2026)
  approvers: ApproverOrg[]
}

export const sunPrairie: Community = {
  id: 'sun-prairie-wi',
  name: 'Sun Prairie',
  state: 'WI',
  // Middle of the event places (from OpenStreetMap)
  mapCenter: { lat: 43.1785, lng: -89.2330 },
  mapZoom: 13,
  timeZone: 'America/Chicago', // Central time
  approvers: [
    { id: 'city', name: 'City of Sun Prairie', approves: ['parade', 'festival'] },
    { id: 'district', name: 'Sun Prairie Area School District', approves: ['sports', 'school'] },
    { id: 'commed', name: 'Community Schools', approves: ['workshop', 'class'] },
    { id: 'library', name: 'Public Library', approves: ['library'] },
    { id: 'museum', name: "Children's Museum", approves: ['museum', 'art'] },
    { id: 'parks', name: 'Parks & Rec', approves: ['park', 'open-gym'] },
  ],
}

// The community the demo is showing right now
export const currentCommunity = sunPrairie

// School teams, for scoreboard covers on game events. Colors from the district's 2019
// announcement / Wikipedia (checked Dec 2026): East Cardinals red & black, West Wolves navy & sky blue.
export const teams = {
  east: { name: 'Cardinals', short: 'SPE', color: '#c8102e', color2: '#111111' },
  west: { name: 'Wolves', short: 'SPW', color: '#1b2a4a', color2: '#7ec8f0' },
} as const

// Schools in the weekly School Challenge (Phase 2). The district's 3 middle schools and 2 high schools
// (district website / Wikipedia, checked Dec 2026). appUsers and weeklyRate are MADE-UP sample numbers:
// how many students use the app, and roughly what share of them checks in during a normal week.
// Leagues (owner, Dec 2026): schools only compete with schools of their own level. To add a league later
// (e.g. elementary), add it here and give its schools that league id; nothing else needs restructuring.
export type League = { id: string; label: string; name: string } // label: the short toggle text
export const leagues: League[] = [
  { id: 'middle', label: 'Middle', name: 'Middle School' },
  { id: 'high', label: 'High', name: 'High School' },
]
// sampleTrail (optional, sample data only): keep this school about this share behind its league's leader
// (owner, Dec 2026: the demo shows Jordan's school chasing the lead, ~2 points behind).
export type School = { id: string; name: string; short: string; placeId: string; league: string; appUsers: number; weeklyRate: number; sampleTrail?: number }
export const schools: School[] = [
  { id: 'east', name: 'Sun Prairie East High', short: 'East High', placeId: 'east-high', league: 'high', appUsers: 1120, weeklyRate: 0.29 },
  { id: 'west', name: 'Sun Prairie West High', short: 'West High', placeId: 'west-high', league: 'high', appUsers: 980, weeklyRate: 0.31 },
  { id: 'prairie-view', name: 'Prairie View Middle', short: 'Prairie View', placeId: 'prairie-view', league: 'middle', appUsers: 410, weeklyRate: 0.34, sampleTrail: 0.02 },
  { id: 'patrick-marsh', name: 'Patrick Marsh Middle', short: 'Patrick Marsh', placeId: 'patrick-marsh', league: 'middle', appUsers: 455, weeklyRate: 0.32 },
  { id: 'central-heights', name: 'Central Heights Middle', short: 'Central Heights', placeId: 'central-heights', league: 'middle', appUsers: 290, weeklyRate: 0.35 },
]

// Quiet hours for nudges (Phase 2): no nudges during the school day or at night.
// School day: an undated district bell-times comparison lists middle school 7:40 AM–2:56 PM and
// East High 8:00 AM–3:22 PM, so 7:30 AM–3:30 PM on weekdays covers both. Confirm with the district
// before a real launch (and add school holidays, when nudges could be allowed).
export const quietHours = {
  schoolDays: [1, 2, 3, 4, 5], // Monday to Friday
  schoolFrom: 7 * 60 + 30, // minutes after midnight
  schoolUntil: 15 * 60 + 30,
  nightFrom: 21 * 60, // no nudges after 9 PM...
  morningUntil: 7 * 60, // ...until 7 AM
}
