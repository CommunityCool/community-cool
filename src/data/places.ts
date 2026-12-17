// Real public places in Sun Prairie. Addresses checked against public
// listings, and map positions taken from OpenStreetMap (Dec 2026).
// Parks use the park's center point (Wetmore: its east shelter).

// approved: false = a new place a host typed in, waiting for an approver to add it to the approved list
export type Place = { id: string; name: string; address: string; lat: number; lng: number; approved?: boolean }

export const places: Place[] = [
  { id: 'library', name: 'Sun Prairie Public Library', address: '1350 Linnerud Dr', lat: 43.17577, lng: -89.23545 },
  { id: 'sheehan', name: 'Sheehan Park', address: '1351 Linnerud Dr', lat: 43.17016, lng: -89.23304 },
  { id: 'wetmore', name: 'Wetmore Park', address: '555 North St', lat: 43.19102, lng: -89.21351 },
  { id: 'angell', name: 'Angell Park', address: 'Park St', lat: 43.17756, lng: -89.2111 },
  { id: 'east-high', name: 'Sun Prairie East High', address: '888 Grove St', lat: 43.17229, lng: -89.21203 },
  { id: 'west-high', name: 'Sun Prairie West High', address: '2850 Ironwood Dr', lat: 43.18242, lng: -89.27215 },
  { id: 'museum', name: "Explore Children's Museum", address: '1433 W Main St', lat: 43.17875, lng: -89.23747 },
  // Schools and community buildings (added Dec 2026; addresses from school directories,
  // positions from OpenStreetMap's school/building points)
  { id: 'prairie-view', name: 'Prairie View Middle School', address: '400 N Thompson Rd', lat: 43.18461, lng: -89.25603 },
  { id: 'central-heights', name: 'Central Heights Middle School', address: '220 Kroncke Dr', lat: 43.17954, lng: -89.21969 },
  { id: 'patrick-marsh', name: 'Patrick Marsh Middle School', address: '1351 Columbus St', lat: 43.19942, lng: -89.19414 },
  { id: 'royal-oaks', name: 'Royal Oaks Elementary', address: '2215 Pennsylvania Ave', lat: 43.18464, lng: -89.25263 },
  { id: 'creekside', name: 'Creekside Elementary', address: '1251 O’Keeffe Ave', lat: 43.16519, lng: -89.25406 },
  { id: 'northside', name: 'Northside Elementary', address: '230 W Klubertanz Dr', lat: 43.19353, lng: -89.21665 },
  { id: 'westside-csb', name: 'Westside Community Services Building', address: '2598 W Main St', lat: 43.1767, lng: -89.26442 },
  { id: 'downtown', name: 'Downtown Main St', address: 'Main St & Bristol St', lat: 43.18404, lng: -89.21339 },
]

export const placeById = Object.fromEntries(places.map((p) => [p.id, p])) as Record<string, Place>

// The approved list hosts can pick from. Grows when an approver adds a host's new place (owner, Dec 17 2026).
export const approvedPlaces = () => places.filter((p) => p.approved !== false)

// New places hosts typed in during the demo (kept in demo state) join the lists here.
export function registerPlaces(extra: Place[]) {
  for (const p of extra) {
    const i = places.findIndex((x) => x.id === p.id)
    if (i >= 0) places[i] = p
    else places.push(p)
    placeById[p.id] = p
  }
}

// Search the approved list by name or address.
export const searchPlaces = (q: string) => {
  const t = q.trim().toLowerCase()
  return approvedPlaces().filter((p) => !t || p.name.toLowerCase().includes(t) || p.address.toLowerCase().includes(t))
}
