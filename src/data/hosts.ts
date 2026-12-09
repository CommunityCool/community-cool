// Approved hosts (adults 18+ and organizations). Adult names are made up.

export type Host = { id: string; name: string; kind: 'adult' | 'org' }

export const hosts: Host[] = [
  { id: 'dana', name: 'Coach Dana M.', kind: 'adult' },
  { id: 'priya', name: 'Priya S. (teen librarian)', kind: 'adult' },
  { id: 'marcus', name: 'Marcus T. (art teacher)', kind: 'adult' },
  { id: 'lee', name: 'Ms. Lee (Community Ed)', kind: 'adult' },
  { id: 'spasd-athletics', name: 'SPASD Athletics', kind: 'org' },
  { id: 'parks', name: 'Parks & Rec', kind: 'org' },
  { id: 'city', name: 'City of Sun Prairie', kind: 'org' },
  { id: 'museum', name: "Explore Children's Museum", kind: 'org' },
]

export const hostById = Object.fromEntries(hosts.map((h) => [h.id, h])) as Record<string, Host>
