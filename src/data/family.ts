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

// Photo settings were removed (owner, Dec 18 2026): every face is blurred automatically, and anyone can report a photo.

export const removalReasons = [
  'My child is in this photo',
  'Someone could be recognized (face, name, jersey number)',
  'Something else',
]
