// FAKE sample events waiting for approval, so every organization's queue has
// something to show at a meeting. Hosts are the made-up ones in hosts.ts.
import type { Submission } from '../hostRules'
import type { Removal } from '../family'
import { ordinaryDay } from '../dates.ts'

export function samplePending(now: number): Submission[] {
  const s = (id: string, x: Omit<Submission, 'id' | 'status' | 'at'>, minsAgo: number): Submission =>
    ({ id: `sample-${id}`, status: 'pending', at: now - minsAgo * 60000, ...x, day: ordinaryDay(x.day, now - minsAgo * 60000) })
  return [
    s('chalk', { hostId: 'marcus', title: 'Sidewalk Chalk Art Day', category: 'park', scene: 'paint', placeId: 'sheehan', day: 4, start: '13:00', end: '15:00',
      grades: 'Grades 6–12', blurb: 'Huge chalk murals on the park paths. Chalk provided; wear clothes that can get dusty.', approverId: 'museum' }, 40),
    s('anime', { hostId: 'priya', title: 'Teen Anime & Manga Club', category: 'library', scene: 'comics', placeId: 'library', day: 5, start: '16:00', end: '17:30',
      grades: 'Grades 6–12', blurb: 'Watch a short episode, draw your favorite characters, trade manga picks.', approverId: 'library' }, 95),
    s('babysit', { hostId: 'lee', title: 'Babysitting & First Aid Basics', category: 'workshop', scene: 'first-aid', placeId: 'west-high', day: 6, start: '09:00', end: '12:00',
      grades: 'Grades 6–12', blurb: 'Learn safe babysitting basics and simple first aid. Bring a snack.', approverId: 'commed' }, 180),
    s('volley', { hostId: 'spasd-athletics', title: 'Wolves Volleyball: Home Game', category: 'sports', scene: 'volleyball', placeId: 'west-high', day: 2, start: '18:30', end: '20:30',
      grades: 'All ages', blurb: 'Cheer on the Wolves. Students free with school ID.', approverId: 'district',
      game: { team: 'west', vs: 'Verona', home: true, sport: 'Volleyball' } }, 25),
    s('clay', { hostId: 'marcus', title: 'Teen Clay Night', category: 'art', scene: 'clay', placeId: 'museum', day: 7, start: '18:00', end: '19:30',
      grades: 'Grades 6–12', blurb: 'Hand-build a small bowl or creature. Pieces get fired and ready for pickup in two weeks.', approverId: 'museum' }, 300),
    s('lights', { hostId: 'city', title: 'Holiday Lights Walk', category: 'parade', scene: 'parade', placeId: 'downtown', day: 8, start: '17:30', end: '19:00',
      grades: 'All ages', blurb: 'Walk Main Street to see the window displays and lights. Cocoa stand at the end.', approverId: 'city' }, 60),
  ]
}

// One sample parent request, so the Safety queue isn't empty at the start.
export const sampleRemovals = (now: number): Removal[] => [
  { photoId: 'sticker-lab-photo-1', eventId: 'sticker-lab', at: now - 20 * 60000, reason: 'Someone could be recognized (face, name, jersey number)', status: 'pending' },
  // posted by an organization itself (the museum), so it goes to the Community Cool team, not the museum's approver
  { photoId: 'family-build-photo-1', eventId: 'family-build', at: now - 35 * 60000, reason: 'Reported from the app (no reason given)', status: 'pending' },
]

// Sample accounts the Safety team can pause. Teens show first name, last initial and grade only.
export const accounts = [
  { id: 'jordan', name: 'Jordan R.', kind: 'Teen', detail: '8th grade · approved by parent' },
  { id: 'teen-sam', name: 'Sam K.', kind: 'Teen', detail: '7th grade · approved by parent' },
  { id: 'teen-ava', name: 'Ava P.', kind: 'Teen', detail: '10th grade · approved by parent' },
  { id: 'dana', name: 'Coach Dana M.', kind: 'Host', detail: 'Adult host · Open Gym' },
  { id: 'priya', name: 'Priya S.', kind: 'Host', detail: 'Adult host · teen librarian' },
  { id: 'marcus', name: 'Marcus T.', kind: 'Host', detail: 'Adult host · art teacher' },
  { id: 'lee', name: 'Ms. Lee', kind: 'Host', detail: 'Adult host · Community Schools' },
]
