// The four kinds of people in the demo, and the tabs each one sees.

export type Role = 'teen' | 'parent' | 'host' | 'approver'

export type TabId =
  | 'explore' | 'map' | 'checkin' | 'store' | 'me'
  | 'kids' | 'events' | 'photos'
  | 'my-events' | 'submit' | 'code'
  | 'queue' | 'reports'

export type Tab = { id: TabId; label: string; icon: string; comingIn: string }

export const roles: { id: Role; label: string; who: string }[] = [
  { id: 'teen', label: 'Teen', who: 'Jordan R. · 8th grade (sample)' },
  { id: 'parent', label: 'Parent', who: 'Parent of Jordan + Mia (sample)' },
  { id: 'host', label: 'Host', who: 'Coach Dana · Open Gym (sample)' },
  { id: 'approver', label: 'Approver', who: 'Staff at an approving org + Safety (sample)' },
]

export const tabsByRole: Record<Role, Tab[]> = {
  teen: [
    { id: 'explore', label: 'Explore', icon: 'compass', comingIn: 'Step 2' },
    { id: 'map', label: 'Map', icon: 'pin', comingIn: 'Step 4' },
    { id: 'checkin', label: 'Check in', icon: 'check', comingIn: 'Step 5' },
    { id: 'store', label: 'Store', icon: 'gift', comingIn: 'Step 7' },
    { id: 'me', label: 'Me', icon: 'user', comingIn: 'Step 6' },
  ],
  parent: [
    { id: 'kids', label: 'My kids', icon: 'users', comingIn: 'Step 8' },
    { id: 'events', label: 'Events', icon: 'compass', comingIn: 'Step 8' },
    { id: 'photos', label: 'Photos', icon: 'image', comingIn: 'Step 8' },
  ],
  host: [
    { id: 'my-events', label: 'My events', icon: 'calendar', comingIn: 'Step 9' },
    { id: 'submit', label: 'Submit', icon: 'plus', comingIn: 'Step 9' },
    { id: 'code', label: 'Live code', icon: 'hash', comingIn: 'Step 9' },
  ],
  approver: [
    { id: 'queue', label: 'To approve', icon: 'inbox', comingIn: 'Step 10' },
    { id: 'reports', label: 'Safety', icon: 'shield', comingIn: 'Step 10' },
  ],
}
