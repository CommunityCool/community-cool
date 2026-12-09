// Real public places in Sun Prairie (addresses checked against public
// listings, Dec 2026). The map positions (lat/lng) are ESTIMATES until they
// are checked against the real map in Step 4.

export type Place = { id: string; name: string; address: string; lat: number; lng: number }

export const places: Place[] = [
  { id: 'library', name: 'Sun Prairie Public Library', address: '1350 Linnerud Dr', lat: 43.1935, lng: -89.2245 },
  { id: 'sheehan', name: 'Sheehan Park', address: '1351 Linnerud Dr', lat: 43.1955, lng: -89.2215 },
  { id: 'wetmore', name: 'Wetmore Park', address: '555 North St', lat: 43.1895, lng: -89.2095 },
  { id: 'angell', name: 'Angell Park', address: 'Park St', lat: 43.1775, lng: -89.2205 },
  { id: 'east-high', name: 'Sun Prairie East High', address: '888 Grove St', lat: 43.1885, lng: -89.2330 },
  { id: 'west-high', name: 'Sun Prairie West High', address: '2850 Ironwood Dr', lat: 43.1950, lng: -89.2780 },
  { id: 'museum', name: "Explore Children's Museum", address: '1433 W Main St', lat: 43.1810, lng: -89.2400 },
  { id: 'downtown', name: 'Downtown Main St', address: 'Main St & Bristol St', lat: 43.1836, lng: -89.2140 },
]

export const placeById = Object.fromEntries(places.map((p) => [p.id, p])) as Record<string, Place>
