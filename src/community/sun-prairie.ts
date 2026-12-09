// Everything specific to one city lives in a file like this.
// To add another city later, copy this file and change the values.

export type ApproverOrg = {
  id: string
  name: string
  // Which kinds of events this organization approves
  approves: string[]
}

export type Community = {
  id: string
  name: string
  state: string
  mapCenter: { lat: number; lng: number }
  mapZoom: number
  approvers: ApproverOrg[]
}

export const sunPrairie: Community = {
  id: 'sun-prairie-wi',
  name: 'Sun Prairie',
  state: 'WI',
  // Middle of the event places (from OpenStreetMap)
  mapCenter: { lat: 43.1785, lng: -89.2330 },
  mapZoom: 13,
  approvers: [
    { id: 'city', name: 'City of Sun Prairie', approves: ['parade', 'festival'] },
    { id: 'district', name: 'Sun Prairie Area School District', approves: ['sports', 'school'] },
    { id: 'commed', name: 'Community Ed', approves: ['workshop', 'class'] },
    { id: 'library', name: 'Public Library', approves: ['library'] },
    { id: 'museum', name: "Children's Museum", approves: ['museum', 'art'] },
    { id: 'parks', name: 'Parks & Rec', approves: ['park', 'open-gym'] },
  ],
}

// The community the demo is showing right now
export const currentCommunity = sunPrairie
