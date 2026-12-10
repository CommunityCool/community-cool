// FAKE sample family for the Parent view. No real children's information.

export type KidId = 'jordan' | 'mia'

export type Kid = {
  id: KidId
  name: string // first name + last initial only
  grade: number
  ownAccount: boolean // teens (grade 6+) get their own account after a parent approves
  avatar: number
  school?: string // school id (community file); used for the School Challenge and "near you"
}

export const kids: Kid[] = [
  { id: 'jordan', name: 'Jordan R.', grade: 8, ownAccount: true, avatar: 0, school: 'prairie-view' },
  { id: 'mia', name: 'Mia R.', grade: 4, ownAccount: false, avatar: 5 },
]

// Youngest grade that can have its own account. Younger kids join through
// "chaperone mode": a parent checks in for them and the points go to the child.
export const OWN_ACCOUNT_FROM_GRADE = 6

export type PhotoSetting = 'group' | 'back' | 'none'

export const photoSettings: { id: PhotoSetting; label: string; detail: string; badge: string }[] = [
  { id: 'group', label: 'Wide group shots are OK', detail: 'Can appear small in a wide shot of the activity. Never named or tagged.', badge: '' },
  { id: 'back', label: 'Only from behind or far away', detail: 'Hosts keep faces out: backs, hands, or far across the room.', badge: 'Photos from behind only' },
  { id: 'none', label: 'No photos', detail: 'Hosts leave this child out of every photo.', badge: 'No photos please' },
]

export const removalReasons = [
  'My child is in this photo',
  'My child’s photo setting wasn’t followed',
  'Someone could be recognized (face, name, jersey number)',
  'Something else',
]
