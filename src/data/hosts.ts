// Approved hosts (adults 18+ and organizations). Adult names are made up.

// orgId: the approving organization the host belongs to (owner, Dec 17 2026): every event a host sends goes to
// that organization's approvers, whatever kind of event it is. The same organization handles reports about
// the host's photos first (the Community Cool team is the backstop).
export type Host = { id: string; name: string; kind: 'adult' | 'org'; orgId: string }

export const hosts: Host[] = [
  { id: 'dana', name: 'Coach Dana M.', kind: 'adult', orgId: 'parks' },
  { id: 'priya', name: 'Priya S. (teen librarian)', kind: 'adult', orgId: 'library' },
  { id: 'marcus', name: 'Marcus T. (art teacher, Children’s Museum)', kind: 'adult', orgId: 'museum' },
  { id: 'lee', name: 'Ms. Lee (Community Schools)', kind: 'adult', orgId: 'commed' },
  { id: 'spasd-athletics', name: 'SPASD Athletics', kind: 'org', orgId: 'district' },
  { id: 'parks', name: 'Parks & Rec', kind: 'org', orgId: 'parks' },
  { id: 'city', name: 'City of Sun Prairie', kind: 'org', orgId: 'city' },
  { id: 'museum', name: "Explore Children's Museum", kind: 'org', orgId: 'museum' },
]

export const hostById = Object.fromEntries(hosts.map((h) => [h.id, h])) as Record<string, Host>
