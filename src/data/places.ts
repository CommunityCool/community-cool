// Real public places in Sun Prairie. Addresses checked against public
// listings, and map positions taken from OpenStreetMap (Dec 2026).
// Parks use the park's center point (Wetmore: its east shelter).

export type Place = { id: string; name: string; address: string; lat: number; lng: number }

export const places: Place[] = [
  { id: 'library', name: 'Sun Prairie Public Library', address: '1350 Linnerud Dr', lat: 43.17577, lng: -89.23545 },
  { id: 'sheehan', name: 'Sheehan Park', address: '1351 Linnerud Dr', lat: 43.17016, lng: -89.23304 },
  { id: 'wetmore', name: 'Wetmore Park', address: '555 North St', lat: 43.19102, lng: -89.21351 },
  { id: 'angell', name: 'Angell Park', address: 'Park St', lat: 43.17756, lng: -89.2111 },
  { id: 'east-high', name: 'Sun Prairie East High', address: '888 Grove St', lat: 43.17229, lng: -89.21203 },
  { id: 'west-high', name: 'Sun Prairie West High', address: '2850 Ironwood Dr', lat: 43.18242, lng: -89.27215 },
  { id: 'museum', name: "Explore Children's Museum", address: '1433 W Main St', lat: 43.17875, lng: -89.23747 },
  { id: 'downtown', name: 'Downtown Main St', address: 'Main St & Bristol St', lat: 43.18404, lng: -89.21339 },
]

export const placeById = Object.fromEntries(places.map((p) => [p.id, p])) as Record<string, Place>
